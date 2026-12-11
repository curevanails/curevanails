import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { nanoid } from "nanoid";
import { ENABLED } from "../../data/flags";
import { readAttribution, type Attribution } from "../../utils/attribution";
import { isDisposableEmail } from "../../utils/disposable-domains";
import {
	ensureWaitlistSchema,
	newRefCode,
	newUnsubscribeToken,
	normalizeEmail,
	normalizePhone,
} from "../../utils/waitlist-db";
import { rateLimit } from "../../utils/rate-limit";
import { TURNSTILE_FIELD, verifyTurnstile } from "../../utils/turnstile";
import { sendWaitlistWelcome } from "../../utils/waitlist-emails";

// Server-rendered endpoint — never prerender.
export const prerender = false;

/**
 * Waitlist capture for the CureVà "getready" pre-launch site.
 *
 * Accepts a JSON (or form-encoded) POST with `email` (required) and `phone`
 * (optional — the getready landing form is email-only per the July 2026
 * landing-page doc, while /early-access and /waitlist still send both).
 * Upserts a row into the D1 `waitlist` table (deduped by normalized email).
 * Capture-only: no discount code is generated yet — see
 * `src/utils/waitlist-db.ts`.
 *
 * On a successful signup it also fires the `tpl-welcome` email (best-effort) and
 * stamps `waitlist.ack_email_sent_at` — see `src/utils/waitlist-emails.ts`.
 */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const PHONE_ALLOWED_RE = /^[\d\s()+.\-]+$/;
const MAX_SOURCE_LEN = 60;
const TOKEN_TTL_SEC = 1800;
/** Credited referrals per code per rolling day. Past it the signup still succeeds, uncredited. */
const REFERRAL_DAILY_CAP = 20;

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json", "cache-control": "private, no-store" },
	});
}

function digitsOnly(s: string): string {
	return s.replace(/\D/g, "");
}

type AttrSourceLike = Record<string, unknown> | FormData;

/** Read `email`, `phone`, `source` from a JSON body or a form POST. */
async function readFields(
	request: Request,
): Promise<{
	email: string;
	phone: string;
	source: string;
	token: string;
	attr: Attribution;
}> {
	const contentType = request.headers.get("content-type") ?? "";
	let email = "";
	let phone = "";
	let source = "";
	let token = "";
	let params: AttrSourceLike;

	if (contentType.includes("application/json")) {
		const body = (await request.json().catch(() => ({}))) as Record<
			string,
			unknown
		>;
		email = typeof body.email === "string" ? body.email : "";
		phone = typeof body.phone === "string" ? body.phone : "";
		source = typeof body.source === "string" ? body.source : "";
		token = typeof body[TURNSTILE_FIELD] === "string" ? body[TURNSTILE_FIELD] : "";
		params = body;
	} else {
		const form = await request.formData();
		const get = (k: string) => {
			const v = form.get(k);
			return typeof v === "string" ? v : "";
		};
		email = get("email");
		phone = get("phone");
		source = get("source");
		token = get(TURNSTILE_FIELD);
		params = form;
	}

	const here = new URL(request.url);
	const attr = readAttribution({
		params,
		referrer: request.headers.get("referer"),
		ownHost: here.host,
	});

	return {
		email: email.trim(),
		phone: phone.trim(),
		source: source.trim(),
		token: token.trim(),
		attr,
	};
}

/**
 * A plain form post (scripting off — WaitlistForm's no-JS path) gets a 303
 * back to the page it came from with `?waitlist=ok|already|error|check#waitlist`,
 * which WaitlistForm renders as its result. JSON callers get JSON as before.
 * The redirect only ever targets this site's own origin: a foreign or
 * missing Referer falls back to /coming-soon, so this is not an open
 * redirect.
 */
function backTo(
	request: Request,
	state: "ok" | "already" | "error" | "check",
	profileToken?: string,
) {
	const here = new URL(request.url);
	let to: URL;
	try {
		to = new URL(request.headers.get("referer") ?? "/coming-soon", here);
	} catch {
		to = new URL("/coming-soon", here);
	}
	if (to.origin !== here.origin) to = new URL("/coming-soon", here);
	to.searchParams.set("waitlist", state);
	to.hash = "waitlist";
	const headers = new Headers({
		location: to.toString(),
		"cache-control": "private, no-store",
	});
	// The profile token travels in a cookie, never in the URL.
	if (profileToken) {
		headers.append(
			"set-cookie",
			`cv_wl=${profileToken}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${TOKEN_TTL_SEC}`,
		);
	}
	return new Response(null, { status: 303, headers });
}

export const POST: APIRoute = async ({ request }) => {
	const db = env.DB as D1Database;
	const isForm = !(request.headers.get("content-type") ?? "").includes("application/json");
	if (isForm) {
		const res = await handle(request, db);
		const body = (await res.clone().json().catch(() => ({}))) as {
			check?: boolean;
			alreadyJoined?: boolean;
			profileToken?: string;
		};
		if (res.status >= 400) return backTo(request, body.check ? "check" : "error");
		return backTo(request, body.alreadyJoined ? "already" : "ok", body.profileToken);
	}
	return handle(request, db);
};

async function handle(request: Request, db: D1Database): Promise<Response> {

	// Rate-limit the public form by client IP (5 signups / 10 min / IP).
	const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
	const kv = (env as unknown as { SESSION?: KVNamespace }).SESSION;
	const limit = await rateLimit(kv, `waitlist:${ip}`, 5, 600);
	if (!limit.ok) {
		return json(
			{ ok: false, error: "Too many signups from this network. Please try again later." },
			429,
		);
	}

	let email: string;
	let phone: string;
	let source: string;
	let token: string;
	let attr: Attribution;
	try {
		({ email, phone, source, token, attr } = await readFields(request));
	} catch {
		return json({ ok: false, error: "Could not read the submission." }, 400);
	}

	// Bot check before any write. Costs nothing while unconfigured.
	const human = await verifyTurnstile(token, ip);
	if (!human.ok) return json({ ok: false, error: human.error, check: true }, 400);

	// --- Validate (same rules as the recruit form) ---
	const errors: Record<string, string> = {};

	if (!email) errors.email = "Email address is required.";
	else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
	else if (isDisposableEmail(email)) errors.email = "Please use a personal email address.";

	// Phone is optional; validate only when provided.
	if (phone) {
		if (/[A-Za-z]/.test(phone) || !PHONE_ALLOWED_RE.test(phone))
			errors.phone = "Phone number can't contain letters.";
		else if (digitsOnly(phone).length < 10 || digitsOnly(phone).length > 15)
			errors.phone = "Enter a valid phone number (at least 10 digits).";
	}

	if (Object.keys(errors).length > 0) {
		return json({ ok: false, errors }, 400);
	}

	const emailNorm = normalizeEmail(email);
	const phoneNorm = normalizePhone(phone);
	const cleanSource = (source || "getready").slice(0, MAX_SOURCE_LEN);

	// The row we should welcome, decided inside the persist block and acted on
	// after it — so a slow SES call can't delay the D1 write.
	let welcome: { id: string; unsubscribeToken: string } | null = null;
	let alreadyJoined = false;
	let refCode: string | null = null;
	let profileToken: string | null = null;

	// --- Persist to D1 (idempotent on email) ---
	try {
		await ensureWaitlistSchema(db);

		// Check first so we can honestly tell the user whether they were already
		// on the list. (An upsert's `changes` count can't distinguish a fresh
		// insert from a no-op update, so we don't rely on it.)
		const existing = await db
			.prepare(
				"SELECT id, unsubscribe_token, ack_email_sent_at FROM waitlist WHERE email_norm = ?",
			)
			.bind(emailNorm)
			.first<{
				id: string;
				unsubscribe_token: string | null;
				ack_email_sent_at: string | null;
			}>();

		if (existing) {
			alreadyJoined = true;
			// Already joined — refresh phone/source, keep the original join time.
			// An email-only signup must not blank out a phone we already have.
			if (phone) {
				await db
					.prepare(
						"UPDATE waitlist SET phone = ?, phone_norm = ?, source = ? WHERE email_norm = ?",
					)
					.bind(phone, phoneNorm, cleanSource, emailNorm)
					.run();
			} else {
				await db
					.prepare("UPDATE waitlist SET source = ? WHERE email_norm = ?")
					.bind(cleanSource, emailNorm)
					.run();
			}
			// Re-submitting must not re-send the welcome. The one exception is a
			// member who never actually received it (row predates the email, or the
			// send failed) — `ack_email_sent_at` is what makes that safe to retry.
			if (!existing.ack_email_sent_at) {
				welcome = {
					id: existing.id,
					unsubscribeToken: existing.unsubscribe_token ?? "",
				};
			}
		} else {
			const id = crypto.randomUUID();
			const unsubscribeToken = newUnsubscribeToken();
			const now = new Date();
			profileToken = nanoid(32);
			const tokenExpires = new Date(now.getTime() + TOKEN_TTL_SEC * 1000).toISOString();

			// Referral: only a code that belongs to another member counts, and a
			// code past its daily cap is ignored. Unknown codes are ignored silently.
			let referredBy: string | null = null;
			if (attr.ref) {
				const code = attr.ref.toUpperCase();
				const owner = await db
					.prepare("SELECT ref_code, email_norm FROM waitlist WHERE ref_code = ?")
					.bind(code)
					.first<{ ref_code: string; email_norm: string }>();
				if (owner && owner.email_norm !== emailNorm) {
					const since = new Date(now.getTime() - 86_400_000).toISOString();
					const credited = await db
						.prepare(
							"SELECT COUNT(*) AS n FROM waitlist WHERE referred_by = ? AND created_at >= ?",
						)
						.bind(owner.ref_code, since)
						.first<{ n: number }>();
					if ((credited?.n ?? 0) < REFERRAL_DAILY_CAP) referredBy = owner.ref_code;
				}
			}

			const insertSql = `INSERT INTO waitlist (id, created_at, email, phone, email_norm, phone_norm, source, unsubscribe_token,
				 ref_code, referred_by, utm_source, utm_medium, utm_campaign, utm_content, referrer_host, landing_path,
				 profile_token, profile_token_expires_at)
				 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
			for (let attempt = 0; ; attempt++) {
				refCode = newRefCode();
				try {
					await db
						.prepare(insertSql)
						.bind(
							id,
							now.toISOString(),
							email,
							phone,
							emailNorm,
							phoneNorm,
							cleanSource,
							unsubscribeToken,
							refCode,
							referredBy,
							attr.utm_source,
							attr.utm_medium,
							attr.utm_campaign,
							attr.utm_content,
							attr.referrer_host,
							attr.landing_path,
							profileToken,
							tokenExpires,
						)
						.run();
					break;
				} catch (err) {
					// A ref_code collision is retried; any other failure (including a
					// duplicate email from a race) falls through to the outer handler.
					if (attempt >= 4 || !/ref_code/i.test(String(err))) throw err;
				}
			}

			welcome = { id, unsubscribeToken };
		}
	} catch (err) {
		console.error("waitlist insert failed", err);
		return json({ ok: false, error: "Failed to save your spot." }, 500);
	}

	// Best-effort welcome email. The subscriber is already saved, so a failed or
	// unconfigured send never affects their result — swallow everything.
	if (welcome) {
		try {
			await sendWaitlistWelcome(db, env as unknown as Record<string, unknown>, {
				id: welcome.id,
				email,
				unsubscribeToken: welcome.unsubscribeToken,
			});
		} catch (err) {
			console.error("waitlist welcome failed", err);
		}
	}

	if (alreadyJoined) return json({ ok: true, alreadyJoined: true });
	if (!refCode || !profileToken) return json({ ok: true, alreadyJoined: false });

	const out: Record<string, unknown> = { ok: true, alreadyJoined: false };
	if (ENABLED.referral) out.refUrl = `${new URL(request.url).origin}/r/${refCode}`;
	if (ENABLED.profileStep) out.profileToken = profileToken;
	return json(out);
}
