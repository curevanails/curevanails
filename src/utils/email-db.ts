/**
 * Schema + helpers for the email infrastructure (templates, send logs,
 * suppression) plus the email-subscription columns added to `waitlist`.
 *
 * Follows the project's lazy `ensure…Schema` convention (no migration step):
 * `ensureEmailSchema` is idempotent — it creates the email tables, back-fills
 * the new `waitlist` columns, generates unsubscribe tokens for existing rows,
 * and seeds the default templates on first run.
 *
 * The existing `waitlist` table IS the subscriber list (the public getready
 * form already feeds it). We extend it with:
 *   - `unsubscribe_token`  unique, unguessable token for the public opt-out link
 *   - `email_status`       active | unsubscribed | bounced | complained
 * `email_status` is independent of the pipeline `status`
 * (waiting/invited/redeemed) — one tracks deliverability, the other the funnel.
 *
 * Timestamps in the email tables are Unix milliseconds (INTEGER), per the
 * email-infra spec. (The older recruit/waitlist columns use ISO strings; we
 * keep each domain internally consistent rather than rewrite history.)
 */

import { OPENING } from "../data/opening";
import { SERVICES } from "../data/menu";
import { ensureWaitlistSchema } from "./waitlist-db";

// ---- Email-subscription status (on `waitlist`) ----
export const EMAIL_STATUSES = [
	"active",
	"unsubscribed",
	"bounced",
	"complained",
] as const;
export type EmailStatus = (typeof EMAIL_STATUSES)[number];

export function isEmailStatus(v: unknown): v is EmailStatus {
	return typeof v === "string" && (EMAIL_STATUSES as readonly string[]).includes(v);
}

// ---- Email-log delivery status ----
export const LOG_STATUSES = [
	"queued",
	"sent",
	"delivered",
	"bounced",
	"complained",
	"failed",
] as const;
export type LogStatus = (typeof LOG_STATUSES)[number];

// ---- Suppression reasons ----
export type SuppressionReason = "bounce" | "complaint" | "manual" | "unsubscribe";

const CREATE_TEMPLATES = `
CREATE TABLE IF NOT EXISTS email_templates (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  subject     TEXT NOT NULL,
  html        TEXT NOT NULL,
  text        TEXT,
  variables   TEXT,
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL
)`;

const CREATE_LOGS = `
CREATE TABLE IF NOT EXISTS email_logs (
  id             TEXT PRIMARY KEY,
  subscriber_id  TEXT,
  template_id    TEXT,
  email          TEXT NOT NULL,
  ses_message_id TEXT,
  status         TEXT NOT NULL,
  sent_at        INTEGER,
  delivered_at   INTEGER,
  opened_at      INTEGER,
  clicked_at     INTEGER,
  bounce_reason  TEXT,
  error_message  TEXT
)`;

const CREATE_LOGS_INDEX = `
CREATE INDEX IF NOT EXISTS idx_logs_ses_msg ON email_logs(ses_message_id)`;

const CREATE_SUPPRESSION = `
CREATE TABLE IF NOT EXISTS suppression_list (
  email     TEXT PRIMARY KEY,
  reason    TEXT NOT NULL,
  added_at  INTEGER NOT NULL
)`;

const CREATE_CAMPAIGNS = `
CREATE TABLE IF NOT EXISTS email_campaigns (
  id            TEXT PRIMARY KEY,
  template_id   TEXT NOT NULL,
  audience      TEXT NOT NULL,
  variables     TEXT,
  scheduled_at  INTEGER NOT NULL,
  status        TEXT NOT NULL DEFAULT 'scheduled',
  created_at    INTEGER NOT NULL,
  sent_at       INTEGER,
  total         INTEGER,
  sent          INTEGER,
  failed        INTEGER,
  error_message TEXT
)`;

const CREATE_CAMPAIGNS_INDEX = `
CREATE INDEX IF NOT EXISTS idx_campaigns_due ON email_campaigns(status, scheduled_at)`;

/**
 * Create the email tables and seed default templates. Also ensures the
 * `waitlist` table (the subscriber list) exists with its email columns +
 * back-filled unsubscribe tokens, by delegating to `ensureWaitlistSchema`.
 * Idempotent — safe to call on every relevant request.
 */
export async function ensureEmailSchema(db: D1Database): Promise<void> {
	await db.batch([
		db.prepare(CREATE_TEMPLATES),
		db.prepare(CREATE_LOGS),
		db.prepare(CREATE_LOGS_INDEX),
		db.prepare(CREATE_SUPPRESSION),
		db.prepare(CREATE_CAMPAIGNS),
		db.prepare(CREATE_CAMPAIGNS_INDEX),
	]);

	// The subscriber list IS the waitlist table — ensure it (and its
	// unsubscribe_token / email_status columns + token back-fill) exists.
	await ensureWaitlistSchema(db);

	await seedDefaultTemplates(db);
	await ensureSystemTemplates(db);
	if (!upgradeAttempted) {
		upgradeAttempted = true;
		try {
			await upgradeKnownTemplates(db);
		} catch (err) {
			upgradeAttempted = false; // try again on the next check
			console.error("email templates: R1 upgrade failed", err);
		}
	}
}

/** Once per isolate: the upgrade below is a cheap guarded UPDATE, not a per-request cost. */
let upgradeAttempted = false;

// ---- Default templates ----------------------------------------------------

/**
 * Stone palette, the one place hex colours are allowed (HTML email cannot read
 * CSS tokens). Same values as src/styles/palette-stone.css; the structure
 * follows design/version-h/email/email-base.html.
 */
const STONE = {
	ground: "#E3DACA",
	card: "#F1ECE2",
	text: "#2D2D2D",
	secondary: "#58564F",
	accent: "#555E4B",
	rule: "#CFC4B1",
} as const;

const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

function esc(s: string): string {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** "15 March 2027", from the one opening date in src/data/opening.ts. */
const OPENING_LONG = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC",
}).format(OPENING);

const FROM_PRICE = Math.min(...SERVICES.map((s) => s.price));
const SERVICE_NAMES = SERVICES.map((s) => esc(s.name));

const P = `margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.6;color:${STONE.secondary}`;
const LINK = `color:${STONE.accent};text-decoration:underline`;

/** One paragraph in the house style. `body` is trusted HTML (may hold {{vars}}). */
function para(body: string): string {
	return `<p class="t-muted" style="${P}">${body}</p>`;
}

/**
 * The shared shell for every R1 email: wordmark, card, footer. A single card on
 * the Stone ground; no images, so it survives images-off. Everything that
 * matters is inline; the <style> block is enhancement only.
 */
function emailShell(opts: {
	preheader: string;
	eyebrow: string;
	headline: string;
	body: string;
	footer: string;
}): string {
	return `<style>
@media only screen and (max-width:620px){.w-full{width:100%!important;max-width:100%!important}.px{padding-left:22px!important;padding-right:22px!important}}
@media (prefers-color-scheme:dark){.body-bg{background:#0B1410!important}.card-bg{background:#111E17!important}.t-primary{color:#EFF3EA!important}.t-muted{color:#9FB3A5!important}.rule{border-color:#2F3833!important}.accent{color:#92C0A5!important}}
</style>
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden">${opts.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="body-bg" style="background:${STONE.ground}">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" class="w-full" style="width:560px;max-width:560px">
<tr><td class="px" style="padding:0 0 18px"><span class="t-primary" style="font-family:${SERIF};font-size:22px;line-height:1;letter-spacing:-.01em;color:${STONE.text}">Cure Và</span></td></tr>
<tr><td class="card-bg px" style="background:${STONE.card};padding:36px 34px 30px">
<p class="accent" style="margin:0 0 14px;font-family:${SANS};font-size:11px;line-height:1;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${STONE.accent}">${opts.eyebrow}</p>
<h1 class="t-primary" style="margin:0 0 18px;font-family:${SERIF};font-size:28px;line-height:1.2;font-weight:400;letter-spacing:-.01em;color:${STONE.text}">${opts.headline}</h1>
${opts.body}
</td></tr>
<tr><td class="px" style="padding:20px 34px 0">
<p class="t-muted" style="margin:0;font-family:${SANS};font-size:12px;line-height:1.6;color:${STONE.secondary}">${opts.footer}</p>
</td></tr>
</table>
</td></tr>
</table>`;
}

const signOff = (greeting: string) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="rule" style="border-top:1px solid ${STONE.rule};padding-top:18px">
<p class="t-muted" style="margin:0;font-family:${SANS};font-size:16px;line-height:1.6;color:${STONE.secondary}">${greeting}</p>
<p class="t-primary" style="margin:0;font-family:${SERIF};font-size:18px;line-height:1.6;color:${STONE.text}">The Cure Và team</p>
</td></tr></table>`;

/** Variables the welcome renders; `ref_url`, `offer_line`, `postal_address` are optional. */
export const WELCOME_VARIABLES = [
	"first_name",
	"unsubscribe_url",
	"ref_url",
	"offer_line",
	"postal_address",
];

export const WELCOME_SUBJECT = "You're on the Cure Và list";

export function buildWelcomeHtml(): string {
	const names = `${SERVICE_NAMES.slice(0, -1).join(", ")} and ${SERVICE_NAMES[SERVICE_NAMES.length - 1]}`;
	return emailShell({
		preheader: `You're on the Cure Và list. We open on ${OPENING_LONG}.`,
		eyebrow: "Waitlist confirmed",
		headline: `{{#if first_name}}You're on the list, {{first_name}}.{{else}}You're on the list.{{/if}}`,
		body: [
			para(
				`Cure Và is a beauty lounge in Sugar House, Salt Lake City. We offer four services, from $${FROM_PRICE}: ${names}.`,
			),
			para(`We open on ${OPENING_LONG} at Legacy Village, Sugar House.`),
			`{{#if offer_line}}${para("{{offer_line}}")}{{/if}}`,
			para(
				"We'll write when booking opens to the waitlist, before it opens to everyone. Nothing to do until then.",
			),
			`{{#if ref_url}}${para(
				`Know someone who would like Cure Và? Share your link: <a class="accent" href="{{ref_url}}" style="${LINK}">{{ref_url}}</a>`,
			)}{{/if}}`,
			signOff("See you soon,"),
		].join("\n"),
		footer: `You're receiving this because you joined the Cure Và waitlist. <a class="accent" href="{{unsubscribe_url}}" style="${LINK}">Unsubscribe</a>.{{#if postal_address}}<br />{{postal_address}}{{/if}}`,
	});
}

export const RECRUIT_ACK_SUBJECT = "We've received your application — Cure Và";

export function buildRecruitAckHtml(): string {
	return emailShell({
		preheader: "We've received your application to join the Cure Và team.",
		eyebrow: "Cure Và · Careers",
		headline: "Thank you, {{first_name}}.",
		body: [
			para(
				"We've received your application{{#if positions}} for <strong>{{positions}}</strong>{{/if}}.",
			),
			para("We read every application. We'll reply as soon as interviews are scheduled."),
			signOff("Warmly,"),
		].join("\n"),
		footer: "This confirms we received your application. Please don't reply to this message.",
	});
}

export const RECRUIT_INTERVIEW_SUBJECT = "We'd like to meet you — Cure Và";

export function buildRecruitInterviewHtml(): string {
	return emailShell({
		preheader: "We'd like to meet you. We'll be in touch to find a time.",
		eyebrow: "Cure Và · Careers",
		headline:
			"{{#if first_name}}{{first_name}}, we'd like to meet you.{{else}}We'd like to meet you.{{/if}}",
		body: [
			para(
				"Thank you for applying{{#if positions}} for <strong>{{positions}}</strong>{{/if}}. We'd like to meet you. We'll be in touch by phone or email to find a time.",
			),
			signOff("Warmly,"),
		].join("\n"),
		footer: "You're receiving this about your application to Cure Và.",
	});
}

interface SeedTemplate {
	id: string;
	name: string;
	subject: string;
	html: string;
	variables: string[];
}

// tpl-opening and tpl-discount were retired in R1: they promised "priority
// booking" and an "early-bird code", neither confirmed. Rows already in a
// database are removed only by scripts/email-templates-r1.sql, never by code.
const DEFAULT_TEMPLATES: SeedTemplate[] = [
	{
		id: "tpl-welcome",
		name: "Welcome to the waitlist",
		subject: WELCOME_SUBJECT,
		variables: WELCOME_VARIABLES,
		html: buildWelcomeHtml(),
	},
];

/**
 * Seed the default templates, but only on a *fresh* table. Once any template
 * exists — whether a seeded default, an edited one, or a user-created one —
 * we never re-insert, so deleting a default in the template editor sticks
 * (otherwise it would silently reappear on the next page load).
 */
async function seedDefaultTemplates(db: D1Database): Promise<void> {
	const existing = await db
		.prepare("SELECT id FROM email_templates LIMIT 1")
		.first<{ id: string }>();
	if (existing) return;

	const now = Date.now();
	for (const t of DEFAULT_TEMPLATES) {
		await db
			.prepare(
				`INSERT INTO email_templates (id, name, subject, html, text, variables, created_at, updated_at)
				 VALUES (?, ?, ?, ?, NULL, ?, ?, ?)`,
			)
			.bind(t.id, t.name, t.subject, t.html, JSON.stringify(t.variables), now, now)
			.run();
	}
}

// ---- System templates -----------------------------------------------------
// App-owned transactional templates that must ALWAYS exist for a feature to
// work — unlike the marketing DEFAULT_TEMPLATES, which the operator manages and
// may delete. These are ensured by id on every schema check (INSERT OR IGNORE),
// so the recruit-alert email always has a body to render. Both Workers share
// one D1 and both ensure these, so the definition is kept identical.

const SYSTEM_TEMPLATES: SeedTemplate[] = [
	{
		id: "tpl-recruit-alert",
		name: "Recruit alert (new application)",
		subject: "New application: {{candidate_name}} — {{positions}}",
		variables: [
			"candidate_name",
			"positions",
			"email",
			"phone",
			"current_status",
			"background",
			"employment_type",
			"graduation_date",
			"portfolio_link",
			"why_cureva",
			"applied_at",
			"dashboard_url",
		],
		html: `<div style="font-family:'DM Sans',Arial,sans-serif;max-width:600px;margin:0 auto;padding:32px;color:#0d1e22;background:#f0fbff">
  <p style="margin:0 0 4px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#3a656e;font-weight:600">Cure Và · New application</p>
  <h1 style="margin:0 0 4px;color:#0d1e22;font-size:26px">{{candidate_name}}</h1>
  <p style="margin:0 0 24px;font-size:16px;color:#3a656e;font-weight:600">{{positions}}</p>
  <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.5">
    {{#if email}}<tr><td style="padding:8px 0;color:#6b7280;width:150px">Email</td><td style="padding:8px 0"><a href="mailto:{{email}}" style="color:#3a656e">{{email}}</a></td></tr>{{/if}}
    <tr><td style="padding:8px 0;color:#6b7280;width:150px">Phone</td><td style="padding:8px 0"><a href="tel:{{phone}}" style="color:#3a656e">{{phone}}</a></td></tr>
    <tr><td style="padding:8px 0;color:#6b7280">Current status</td><td style="padding:8px 0">{{current_status}}</td></tr>
    <tr><td style="padding:8px 0;color:#6b7280">Background</td><td style="padding:8px 0">{{background}}</td></tr>
    <tr><td style="padding:8px 0;color:#6b7280">Employment type</td><td style="padding:8px 0">{{employment_type}}</td></tr>
    {{#if graduation_date}}<tr><td style="padding:8px 0;color:#6b7280">Graduation</td><td style="padding:8px 0">{{graduation_date}}</td></tr>{{/if}}
    {{#if portfolio_link}}<tr><td style="padding:8px 0;color:#6b7280">Portfolio</td><td style="padding:8px 0"><a href="{{portfolio_link}}" style="color:#3a656e">{{portfolio_link}}</a></td></tr>{{/if}}
    {{#if applied_at}}<tr><td style="padding:8px 0;color:#6b7280">Applied</td><td style="padding:8px 0">{{applied_at}}</td></tr>{{/if}}
  </table>
  {{#if why_cureva}}<div style="margin-top:24px">
    <p style="margin:0 0 6px;color:#6b7280;font-size:12px;text-transform:uppercase;letter-spacing:.5px">Why Cure Và</p>
    <blockquote style="margin:0;padding:14px 18px;border-left:3px solid #3a656e;background:#dff1f7;border-radius:8px;font-size:15px;line-height:1.6;color:#0d1e22">{{why_cureva}}</blockquote>
  </div>{{/if}}
  {{#if dashboard_url}}<p style="margin-top:28px">
    <a href="{{dashboard_url}}" style="display:inline-block;background:#3a656e;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 22px;border-radius:10px">Review in dashboard →</a>
  </p>{{/if}}
  <p style="margin-top:28px;font-size:12px;color:#94a3b8">Internal recruiting notification — no unsubscribe. Reply to reach the candidate{{#if email}} at {{email}}{{/if}}.</p>
</div>`,
	},
	{
		id: "tpl-recruit-ack",
		name: "Application received (candidate)",
		subject: RECRUIT_ACK_SUBJECT,
		variables: ["candidate_name", "first_name", "positions"],
		html: buildRecruitAckHtml(),
	},
	{
		id: "tpl-recruit-interview",
		name: "Interview invitation (candidate)",
		subject: RECRUIT_INTERVIEW_SUBJECT,
		variables: ["first_name", "positions"],
		html: buildRecruitInterviewHtml(),
	},
];

/**
 * Ensure every system template exists, by id, without disturbing operator
 * edits. INSERT OR IGNORE is a no-op when the row is already present, so this is
 * safe to run on every schema check and from either Worker.
 */
async function ensureSystemTemplates(db: D1Database): Promise<void> {
	const now = Date.now();
	for (const t of SYSTEM_TEMPLATES) {
		await db
			.prepare(
				`INSERT OR IGNORE INTO email_templates (id, name, subject, html, text, variables, created_at, updated_at)
				 VALUES (?, ?, ?, ?, NULL, ?, ?, ?)`,
			)
			.bind(t.id, t.name, t.subject, t.html, JSON.stringify(t.variables), now, now)
			.run();
	}
}

// ---- R1 upgrade -----------------------------------------------------------

/**
 * Bring the two pre-R1 templates (old blue palette, "September 2026") up to the
 * current brand (`ensureEmailSchema` calls it once per isolate). A template is replaced ONLY while its stored
 * HTML still contains `September 2026` or `#f0fbff`, the fingerprints of the
 * old seeds, so an operator-edited template is never overwritten. The subject
 * follows only when it is still the old seeded subject.
 *
 * This function DELETES NOTHING. Retiring `tpl-opening` and `tpl-discount` is
 * done by scripts/email-templates-r1.sql, which the owner runs once.
 */
export async function upgradeKnownTemplates(db: D1Database): Promise<void> {
	const targets: Array<{
		id: string;
		subject: string;
		oldSubjects: string[];
		html: string;
		variables: string[];
	}> = [
		{
			id: "tpl-welcome",
			subject: WELCOME_SUBJECT,
			oldSubjects: ["You're on the CureVà list ✨"],
			html: buildWelcomeHtml(),
			variables: WELCOME_VARIABLES,
		},
		{
			id: "tpl-recruit-ack",
			subject: RECRUIT_ACK_SUBJECT,
			oldSubjects: ["We've received your application — CureVà"],
			html: buildRecruitAckHtml(),
			variables: ["candidate_name", "first_name", "positions"],
		},
	];
	const now = Date.now();
	for (const t of targets) {
		const old = t.oldSubjects[0];
		await db
			.prepare(
				`UPDATE email_templates
				    SET html = ?, variables = ?, updated_at = ?,
				        subject = CASE WHEN subject = ? THEN ? ELSE subject END
				  WHERE id = ?
				    AND (html LIKE '%September 2026%' OR html LIKE '%#f0fbff%')`,
			)
			.bind(t.html, JSON.stringify(t.variables), now, old, t.subject, t.id)
			.run();
	}
}
