import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { SESSION_COOKIE, resolveSessionSecret, verifySessionToken } from "../../utils/admin-auth";
import { ensureWaitlistSchema } from "../../utils/waitlist-db";

// Server-rendered endpoint — never prerender.
export const prerender = false;

/**
 * Waitlist export for the admin: the same columns as the table on
 * `/admin/waitlist`, as a CSV attachment.
 *
 * Gated twice: by the auth array in `src/middleware.ts`, and here, so the
 * endpoint is safe even if the gate list changes. No unsubscribe or profile
 * token (or phone, notes, discount code) is ever selected.
 */

const HEADER = [
	"Joined",
	"Email",
	"First name",
	"Interests",
	"Postcode",
	"Source",
	"Channel",
	"Referred by",
	"Referrals",
	"Email status",
];

interface Row {
	created_at: string;
	email: string;
	first_name: string | null;
	interests: string | null;
	postcode: string | null;
	source: string | null;
	utm_source: string | null;
	referrer_host: string | null;
	referred_by: string | null;
	referrals: number;
	email_status: string | null;
}

/** Quote a cell; neutralise spreadsheet formulas (= + - @, and tab/CR leads). */
function csvCell(value: unknown): string {
	let s = value === null || value === undefined ? "" : String(value);
	if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
	return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function interestsOf(raw: string | null): string {
	if (!raw) return "";
	try {
		const v = JSON.parse(raw);
		return Array.isArray(v) ? v.filter((k) => typeof k === "string").join(" ") : "";
	} catch {
		return "";
	}
}

function workerVar(name: string): string | undefined {
	try {
		return (env as unknown as Record<string, string | undefined>)[name];
	} catch {
		return undefined;
	}
}

export const GET: APIRoute = async ({ cookies, redirect }) => {
	const password = workerVar("ADMIN_PASSWORD");
	if (!password) return new Response("Not found", { status: 404 });
	const secret = resolveSessionSecret(password, workerVar("SESSION_SECRET"));
	if (!(await verifySessionToken(cookies.get(SESSION_COOKIE)?.value, secret))) {
		return redirect("/admin/login", 302);
	}

	const db = env.DB as D1Database;
	await ensureWaitlistSchema(db);
	// Referral counts in the same query: one grouped subquery, joined on ref_code.
	const { results } = await db
		.prepare(
			`SELECT w.created_at, w.email, w.first_name, w.interests, w.postcode, w.source,
			        w.utm_source, w.referrer_host, w.referred_by, w.email_status,
			        COALESCE(r.n, 0) AS referrals
			   FROM waitlist w
			   LEFT JOIN (
			     SELECT referred_by, COUNT(*) AS n FROM waitlist
			      WHERE referred_by IS NOT NULL AND referred_by <> '' GROUP BY referred_by
			   ) r ON r.referred_by = w.ref_code
			  ORDER BY datetime(w.created_at) DESC`,
		)
		.all<Row>();

	const lines = [HEADER.map(csvCell).join(",")];
	for (const r of results ?? []) {
		lines.push(
			[
				r.created_at,
				r.email,
				r.first_name,
				interestsOf(r.interests),
				r.postcode,
				r.source,
				r.utm_source?.trim() || r.referrer_host?.trim() || "direct",
				r.referred_by,
				r.referrals,
				r.email_status || "active",
			]
				.map(csvCell)
				.join(","),
		);
	}

	const day = new Date().toISOString().slice(0, 10);
	return new Response("﻿" + lines.join("\r\n") + "\r\n", {
		headers: {
			"content-type": "text/csv; charset=utf-8",
			"content-disposition": `attachment; filename="waitlist-${day}.csv"`,
			"cache-control": "no-store",
		},
	});
};
