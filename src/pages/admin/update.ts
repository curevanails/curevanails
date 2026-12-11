import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import {
	ensureApplicationsSchema,
	isApplicationStatus,
} from "../../utils/recruit-db";
import {
	ensureTalentSchema,
	isTalentStatus,
} from "../../utils/talent-db";
import {
	INTERVIEW_STATUS,
	sendInterviewEmail,
	type InterviewEmailResult,
} from "../../utils/recruit-emails";
import {
	ensureWaitlistSchema,
	isWaitlistStatus,
} from "../../utils/waitlist-db";

// Server-rendered endpoint — never prerender. Gated by the admin auth in
// src/middleware.ts (it lives under /admin).
export const prerender = false;

function json(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json" },
	});
}

/**
 * Updates the staff-managed fields (status, notes) on a recruit application,
 * a waitlist entry, or a talent-list entry, selected by the optional
 * `entity` field:
 *
 *   POST /admin/update
 *     { "id": "...", "status"?: "...", "notes"?: "..." }                  // application (default)
 *     { "entity": "waitlist", "id": "...", "status"?: "...", "notes"?: "..." }
 *     { "entity": "talent",   "id": "...", "status"?: "...", "notes"?: "..." }
 *
 * For an application, moving to the interview status (`INTERVIEW_STATUS`) with
 * `send_interview_email: true` sends the interview email once per candidate;
 * the response carries `interviewEmail` saying what happened and why.
 */
export const POST: APIRoute = async ({ request }) => {
	const db = env.DB as D1Database;

	let body: {
		entity?: unknown;
		id?: unknown;
		status?: unknown;
		notes?: unknown;
		send_interview_email?: unknown;
	};
	try {
		body = await request.json();
	} catch {
		return json({ ok: false, error: "Expected JSON body." }, 400);
	}

	const id = body.id;
	if (typeof id !== "string" || !id) {
		return json({ ok: false, error: "id is required." }, 400);
	}

	const isWaitlist = body.entity === "waitlist";
	const isTalent = body.entity === "talent";
	const table = isWaitlist ? "waitlist" : isTalent ? "talent_list" : "job_applications";
	const validStatus = isWaitlist
		? isWaitlistStatus
		: isTalent
			? isTalentStatus
			: isApplicationStatus;

	if (isWaitlist) await ensureWaitlistSchema(db);
	else if (isTalent) await ensureTalentSchema(db);
	else await ensureApplicationsSchema(db);

	let interviewEmail: InterviewEmailResult | undefined;
	try {
		if (body.status !== undefined) {
			if (!validStatus(body.status)) {
				return json({ ok: false, error: "Invalid status." }, 400);
			}
			const before =
				!isWaitlist && !isTalent && body.status === INTERVIEW_STATUS
					? await db
							.prepare("SELECT status FROM job_applications WHERE id = ?")
							.bind(id)
							.first<{ status: string }>()
					: null;
			await db
				.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`)
				.bind(body.status, id)
				.run();

			// Only a real move into the interview status, and only when asked.
			if (before && before.status !== INTERVIEW_STATUS && body.send_interview_email === true) {
				interviewEmail = await sendInterviewEmail(db, env as unknown as Record<string, unknown>, id);
			}
		}

		if (body.notes !== undefined) {
			const notes =
				typeof body.notes === "string" ? body.notes.slice(0, 4000) : "";
			await db
				.prepare(`UPDATE ${table} SET notes = ? WHERE id = ?`)
				.bind(notes.length > 0 ? notes : null, id)
				.run();
		}
	} catch (err) {
		console.error("admin update failed", err);
		return json({ ok: false, error: "Update failed." }, 500);
	}

	return json(interviewEmail ? { ok: true, interviewEmail } : { ok: true });
};
