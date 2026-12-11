import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { ENABLED } from "../../../data/flags";
import { rateLimit } from "../../../utils/rate-limit";
import { ensureWaitlistSchema, INTERESTS } from "../../../utils/waitlist-db";

export const prerender = false;

/**
 * Optional second step after signup: first name, interests, postcode.
 * Authorised by the 30-minute `profile_token` returned by /api/waitlist (JSON
 * body, form field, or the `cv_wl` cookie). Everything here depends on a
 * cookie, so every response is `private, no-store`.
 */

const NO_STORE = "private, no-store";
const INTEREST_KEYS: readonly string[] = INTERESTS.map((i) => i.key);

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json", "cache-control": NO_STORE },
	});
}

function cookieValue(request: Request, name: string): string {
	for (const part of (request.headers.get("cookie") ?? "").split(";")) {
		const eq = part.indexOf("=");
		if (eq > -1 && part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
	}
	return "";
}

function backTo(request: Request, state: "profile-ok" | "profile-error") {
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
	return new Response(null, {
		status: 303,
		headers: { location: to.toString(), "cache-control": NO_STORE },
	});
}

async function readBody(request: Request) {
	const ct = request.headers.get("content-type") ?? "";
	if (ct.includes("application/json")) {
		const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
		const interests = Array.isArray(b.interests) ? b.interests : [];
		return {
			token: typeof b.token === "string" ? b.token : typeof b.profileToken === "string" ? b.profileToken : "",
			firstName: typeof b.first_name === "string" ? b.first_name : "",
			interests: interests.filter((x): x is string => typeof x === "string"),
			postcode: typeof b.postcode === "string" ? b.postcode : "",
		};
	}
	const f = await request.formData();
	const s = (k: string) => {
		const v = f.get(k);
		return typeof v === "string" ? v : "";
	};
	const interests = [...f.getAll("interests"), ...f.getAll("interests[]")].filter(
		(x): x is string => typeof x === "string",
	);
	return {
		token: s("token") || s("profile_token"),
		firstName: s("first_name"),
		interests,
		postcode: s("postcode"),
	};
}

export const POST: APIRoute = async ({ request }) => {
	if (!ENABLED.profileStep) return new Response("Not found", { status: 404 });
	const isForm = !(request.headers.get("content-type") ?? "").includes("application/json");
	const res = await handle(request);
	if (isForm) return backTo(request, res.status >= 400 ? "profile-error" : "profile-ok");
	return res;
};

async function handle(request: Request): Promise<Response> {
	const db = env.DB as D1Database;
	const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
	const kv = (env as unknown as { SESSION?: KVNamespace }).SESSION;
	const limit = await rateLimit(kv, `waitlist-profile:${ip}`, 20, 600);
	if (!limit.ok) return json({ ok: false, error: "Too many attempts. Please try again later." }, 429);

	let body: Awaited<ReturnType<typeof readBody>>;
	try {
		body = await readBody(request);
	} catch {
		return json({ ok: false, error: "Could not read the submission." }, 400);
	}

	const token = (body.token || cookieValue(request, "cv_wl")).trim();
	if (!/^[A-Za-z0-9_-]{32}$/.test(token)) return json({ ok: false, error: "Invalid or expired link." }, 400);

	const errors: Record<string, string> = {};
	const firstName = body.firstName.trim();
	if (firstName.length > 60) errors.first_name = "First name is too long.";
	const interests = [...new Set(body.interests)];
	if (interests.some((i) => !INTEREST_KEYS.includes(i))) errors.interests = "Unknown interest.";
	const postcode = body.postcode.trim();
	if (postcode && !/^\d{5}$/.test(postcode)) errors.postcode = "Enter a 5-digit ZIP code.";
	if (Object.keys(errors).length) return json({ ok: false, errors }, 400);

	try {
		await ensureWaitlistSchema(db);
		const now = new Date().toISOString();
		const res = await db
			.prepare(
				`UPDATE waitlist SET first_name = ?, interests = ?, postcode = ?, profile_completed_at = ?
				  WHERE profile_token = ? AND profile_token_expires_at > ?`,
			)
			.bind(firstName || null, JSON.stringify(interests), postcode || null, now, token, now)
			.run();
		if (!res.meta?.changes) return json({ ok: false, error: "Invalid or expired link." }, 400);
	} catch (err) {
		console.error("waitlist profile failed", err);
		return json({ ok: false, error: "Failed to save your details." }, 500);
	}
	return json({ ok: true });
}
