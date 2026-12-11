import { env } from "cloudflare:workers";
import { cleanAttr, hostOf } from "./attribution";

/**
 * First-party, cookieless analytics (B06).
 *
 * - Page views are recorded from src/middleware.ts after the response is
 *   built, through `waitUntil`, so a write never delays or breaks a page.
 * - Custom events arrive at /api/event (public/js/track.js).
 * - `visitor` = first 16 hex of SHA-256(day + IP + user agent + salt). The salt
 *   makes it unguessable and the day makes it rotate: nobody can be followed
 *   across days. The raw IP and user agent are never stored. No cookie.
 *
 * Salt rules: ANALYTICS_SALT (secret) when set. Without it, local development
 * (astro dev, or a request to localhost / 127.0.0.1 / [::1], which production
 * never serves) uses a constant salt; production with no salt records nothing.
 */

export const EVENT_NAMES = [
	"waitlist_submit",
	"referral_share",
	"profile_saved",
	"profile_skipped",
	"apply_start",
	"apply_section",
	"apply_submit",
] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export const RETENTION_DAYS = 400;

const DEV_SALT = "cureva-dev-salt";

function workerVar(name: string): string | undefined {
	try {
		return (env as unknown as Record<string, string | undefined>)[name];
	} catch {
		return undefined;
	}
}

function isLocalHost(host: string): boolean {
	return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}

/** The salt to hash with, or null when nothing may be recorded. */
export function analyticsSalt(hostname: string): string | null {
	const salt = workerVar("ANALYTICS_SALT");
	if (salt) return salt;
	let dev = false;
	try {
		dev = import.meta.env.DEV === true;
	} catch {
		/* not a Vite context */
	}
	return dev || isLocalHost(hostname) ? DEV_SALT : null;
}

const BOT_UA =
	/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|curl\/|wget|python|java\/|go-http|axios|node-fetch|undici|okhttp|scrapy|monitor|uptime|pingdom|preview|facebookexternalhit|whatsapp|telegram|discord|slack|CureVaE2E/i;

/** Requests we never measure: no UA, bots, prefetches, Sec-GPC / DNT. */
export function isExcludedClient(request: Request): boolean {
	const h = request.headers;
	if (h.get("sec-gpc") === "1" || h.get("dnt") === "1") return true;
	const ua = h.get("user-agent") ?? "";
	if (!ua || BOT_UA.test(ua)) return true;
	const purpose = `${h.get("sec-purpose") ?? ""} ${h.get("purpose") ?? ""} ${h.get("x-moz") ?? ""}`;
	return /prefetch|prerender/i.test(purpose);
}

const EXCLUDED_PREFIXES = [
	"/admin",
	"/mail",
	"/notify",
	"/api/",
	"/_emdash",
	"/_astro",
	"/unsubscribe",
	"/r/",
];

export function isExcludedPath(pathname: string): boolean {
	if (/\.[a-z0-9]{1,6}$/i.test(pathname)) return true; // assets, sitemap, rss, feeds
	return EXCLUDED_PREFIXES.some((p) => pathname === p.replace(/\/$/, "") || pathname.startsWith(p.endsWith("/") ? p : `${p}/`));
}

async function sha256Hex16(input: string): Promise<string> {
	const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
	return [...new Uint8Array(buf).slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function dayOf(d = new Date()): string {
	return d.toISOString().slice(0, 10);
}

export async function visitorId(request: Request, day: string, salt: string): Promise<string> {
	const ip = request.headers.get("cf-connecting-ip") ?? "";
	const ua = request.headers.get("user-agent") ?? "";
	return sha256Hex16(`${day}|${ip}|${ua}|${salt}`);
}

const CREATE_TABLE = `CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL,
  name TEXT, path TEXT, ref_host TEXT, utm_source TEXT, utm_medium TEXT, utm_campaign TEXT,
  visitor TEXT, meta TEXT)`;
const CREATE_INDEX =
	"CREATE INDEX IF NOT EXISTS idx_analytics_day_kind ON analytics_events (day, kind)";

let schemaReady: Promise<void> | null = null;

/** Idempotent; runs once per isolate. */
export function ensureAnalyticsSchema(db: D1Database): Promise<void> {
	if (!schemaReady) {
		schemaReady = (async () => {
			await db.prepare(CREATE_TABLE).run();
			await db.prepare(CREATE_INDEX).run();
		})().catch((err) => {
			schemaReady = null;
			throw err;
		});
	}
	return schemaReady;
}

export interface AnalyticsRow {
	kind: "pageview" | "event";
	name: string | null;
	path: string;
	ref_host: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	visitor: string;
	meta: string | null;
}

export async function insertEvent(db: D1Database, row: AnalyticsRow): Promise<void> {
	await ensureAnalyticsSchema(db);
	const now = new Date();
	await db
		.prepare(
			`INSERT INTO analytics_events
			 (ts, day, kind, name, path, ref_host, utm_source, utm_medium, utm_campaign, visitor, meta)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		)
		.bind(
			now.toISOString(),
			dayOf(now),
			row.kind,
			row.name,
			row.path,
			row.ref_host,
			row.utm_source,
			row.utm_medium,
			row.utm_campaign,
			row.visitor,
			row.meta,
		)
		.run();
}

function utmFrom(params: { get(n: string): string | null }) {
	const c = (n: string) => cleanAttr(params.get(n)) || null;
	return { utm_source: c("utm_source"), utm_medium: c("utm_medium"), utm_campaign: c("utm_campaign") };
}

function externalHost(referrer: string | null, ownHost: string): string | null {
	const h = hostOf(referrer);
	if (!h) return null;
	const bare = (x: string) => x.replace(/^www\./, "");
	return bare(h) === bare(ownHost.toLowerCase()) ? null : h.slice(0, 80);
}

/**
 * Record one page view. Never throws. Call inside `waitUntil` with the
 * request/response as they stood when the response was produced.
 */
export async function recordPageview(request: Request, url: URL, status: number): Promise<void> {
	try {
		const salt = analyticsSalt(url.hostname);
		if (!salt) return;
		const db = (env as unknown as { DB?: D1Database }).DB;
		if (!db) return;
		const day = dayOf();
		await insertEvent(db, {
			kind: "pageview",
			name: status === 404 ? "404" : null,
			path: url.pathname.slice(0, 200),
			ref_host: externalHost(request.headers.get("referer"), url.hostname),
			...utmFrom(url.searchParams),
			visitor: await visitorId(request, day, salt),
			meta: null,
		});
	} catch (err) {
		console.error("analytics: pageview failed", err);
	}
}

/** Should the middleware record this exchange? Pure; no I/O. */
export function shouldRecordPageview(request: Request, pathname: string, response: Response): boolean {
	if (request.method !== "GET") return false;
	if (response.status !== 200 && response.status !== 404) return false;
	if (!(response.headers.get("content-type") ?? "").toLowerCase().includes("text/html")) return false;
	if (isExcludedPath(pathname)) return false;
	return !isExcludedClient(request);
}

/** Custom event from /api/event. Never throws. */
export async function recordEvent(
	request: Request,
	url: URL,
	name: EventName,
	path: string,
	query: string,
	meta: string | null,
): Promise<void> {
	try {
		const salt = analyticsSalt(url.hostname);
		if (!salt) return;
		const db = (env as unknown as { DB?: D1Database }).DB;
		if (!db) return;
		await insertEvent(db, {
			kind: "event",
			name,
			path,
			ref_host: null,
			...utmFrom(new URLSearchParams(query)),
			visitor: await visitorId(request, dayOf(), salt),
			meta,
		});
	} catch (err) {
		console.error("analytics: event failed", err);
	}
}

/** Delete rows older than RETENTION_DAYS. Called by the admin cron. */
export async function pruneAnalytics(): Promise<void> {
	try {
		const db = (env as unknown as { DB?: D1Database }).DB;
		if (!db) return;
		await ensureAnalyticsSchema(db);
		const cutoff = dayOf(new Date(Date.now() - RETENTION_DAYS * 86_400_000));
		await db.prepare("DELETE FROM analytics_events WHERE day < ?").bind(cutoff).run();
	} catch (err) {
		console.error("analytics: prune failed", err);
	}
}
