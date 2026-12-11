import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { EVENT_NAMES, type EventName, isExcludedClient, recordEvent } from "../../utils/analytics";
import { rateLimit } from "../../utils/rate-limit";

export const prerender = false;

/**
 * POST /api/event — custom conversion events from public/js/track.js
 * (`navigator.sendBeacon`, body is JSON sent as text/plain).
 *
 * Order: unknown name -> 400; more than 60 a minute per IP -> 429; then the
 * same client exclusions as page views (bots, the e2e UA, Sec-GPC, DNT) and
 * "no salt in production" quietly drop the event. Everything answers 204.
 */
const json = (status: number, error: string) =>
	new Response(JSON.stringify({ ok: false, error }), {
		status,
		headers: { "content-type": "application/json", "cache-control": "no-store" },
	});

function cleanPath(p: unknown, fallback: string): string {
	const path = typeof p === "string" ? p.split(/[?#]/)[0].trim().slice(0, 200) : "";
	return /^\/[A-Za-z0-9/._~%-]*$/.test(path) ? path : fallback;
}

export const POST: APIRoute = async ({ request, url, locals }) => {
	let body: Record<string, unknown> = {};
	try {
		const parsed = JSON.parse((await request.text()).slice(0, 2000));
		if (parsed && typeof parsed === "object") body = parsed as Record<string, unknown>;
	} catch {
		/* falls through to the unknown-name 400 */
	}
	const name = body.name;
	if (typeof name !== "string" || !(EVENT_NAMES as readonly string[]).includes(name)) {
		return json(400, "Unknown event.");
	}

	const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
	const kv = (env as unknown as { SESSION?: KVNamespace }).SESSION;
	const limit = await rateLimit(kv, `event:${ip}`, 60, 60);
	if (!limit.ok) return json(429, "Too many events.");

	if (!isExcludedClient(request)) {
		let referrerPath = "/";
		try {
			referrerPath = new URL(request.headers.get("referer") ?? "", url).pathname;
		} catch {
			/* keep "/" */
		}
		let meta: string | null = null;
		if (body.meta !== undefined && body.meta !== null) {
			const raw = typeof body.meta === "string" ? body.meta : JSON.stringify(body.meta);
			meta = raw.slice(0, 300);
		}
		const q = typeof body.q === "string" ? body.q.slice(0, 200) : "";
		const work = recordEvent(request, url, name as EventName, cleanPath(body.path, referrerPath), q, meta);
		const ctx = (locals as { cfContext?: ExecutionContext }).cfContext;
		if (ctx?.waitUntil) ctx.waitUntil(work);
		else await work;
	}
	return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
};

export const ALL: APIRoute = () =>
	new Response("Method not allowed", { status: 405, headers: { allow: "POST" } });
