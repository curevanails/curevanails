import { type APIRequestContext, type Page, expect, test } from "@playwright/test";

import { E2E_SURNAME, RESUME_FILE, devVar, e2eEmail, execRetry, futureMonth } from "./helpers";

/**
 * B05 — the interview email on a status change.
 *
 * Moving a candidate to the interview status (`INTERVIEW_STATUS` in
 * src/utils/recruit-emails.ts, "contacted" until the pipeline gains a literal
 * "interview") with the "Send interview email" box ticked sends
 * `tpl-recruit-interview` once per candidate. Every attempt is a row in
 * `email_logs`, which is what these tests count — whether or not the local
 * Worker has a mail transport, an attempt writes exactly one row (a sent one,
 * or a failed one carrying the reason).
 *
 * Credentials come from `.dev.vars` like admin.spec.ts; without them the file
 * skips, since the admin area returns 404 with no ADMIN_PASSWORD.
 */

const ADMIN_USERNAME = devVar("ADMIN_USERNAME") || "admin";
const ADMIN_PASSWORD = devVar("ADMIN_PASSWORD");

test.skip(
	!ADMIN_PASSWORD,
	"ADMIN_PASSWORD is not set (.dev.vars or env) — the admin area is disabled.",
);

/** The pipeline status the interview email is tied to. */
const INTERVIEW = "contacted";

async function seed(
	request: APIRequestContext,
	overrides: Record<string, string> = {},
): Promise<{ id: string; firstName: string }> {
	const rand = Math.random()
		.toString(36)
		.replace(/[^a-z]/g, "")
		.padEnd(6, "x")
		.slice(0, 6);
	const firstName = `Intv${rand}`;
	const res = await request.post("/api/recruit", {
		multipart: {
			"cf-turnstile-response": "e2e-placeholder",
			first_name: firstName,
			last_name: E2E_SURNAME,
			email: e2eEmail(),
			phone: "8015550100",
			positions: "nail_technician",
			current_status: "licensed_utah",
			graduation_date: futureMonth(),
			background: "salon_experience",
			employment_type: "full_time",
			why_cureva: "Seeded by the interview E2E spec.",
			resume: RESUME_FILE,
			...overrides,
		},
	});
	expect(res.status()).toBe(200);
	return { id: (await res.json()).id as string, firstName };
}

async function login(page: Page): Promise<void> {
	await page.goto("/admin/login");
	await page.fill('input[name="username"]', ADMIN_USERNAME);
	await page.fill('input[name="password"]', ADMIN_PASSWORD as string);
	await Promise.all([page.waitForURL("**/admin"), page.click('button[type="submit"]')]);
}

/** Rows in the local `email_logs` for this candidate's interview email. */
function interviewLogCount(id: string): number {
	if (!/^[\w-]+$/.test(id)) throw new Error("unexpected application id");
	try {
		const out = execRetry(
			`npx wrangler d1 execute curevanails --local --json --command "SELECT COUNT(*) AS n FROM email_logs WHERE subscriber_id = '${id}' AND template_id = 'tpl-recruit-interview'"`,
			{ stdio: ["ignore", "pipe", "ignore"] },
		).toString();
		return Number(JSON.parse(out)[0].results[0].n);
	} catch {
		return 0; // no email_logs table yet: nothing was ever attempted
	}
}

function cleanLogs(ids: string[]): void {
	for (const id of ids) {
		if (!/^[\w-]+$/.test(id)) continue;
		try {
			execRetry(
				`npx wrangler d1 execute curevanails --local --command "DELETE FROM email_logs WHERE subscriber_id = '${id}'"`,
				{ stdio: "ignore" },
			);
		} catch {
			// best-effort; the local database is disposable
		}
	}
}

function update(api: APIRequestContext, data: Record<string, unknown>) {
	return api.post("/admin/update", { data });
}

const seeded: string[] = [];
test.afterAll(() => cleanLogs(seeded));

test.describe("interview email", () => {
	test("moving to interview sends exactly one email, and a second toggle sends none", async ({
		page,
		request,
	}) => {
		const { id } = await seed(request);
		seeded.push(id);
		await login(page);

		const first = await update(page.request, {
			id,
			status: INTERVIEW,
			send_interview_email: true,
		});
		expect(first.status()).toBe(200);
		const body = await first.json();
		expect(body.ok).toBe(true);
		expect(["sent", "failed"]).toContain(body.interviewEmail.status);
		expect(interviewLogCount(id)).toBe(1);

		// Away and back again: the stamp holds, nothing more goes out.
		await update(page.request, { id, status: "pending" });
		const again = await update(page.request, {
			id,
			status: INTERVIEW,
			send_interview_email: true,
		});
		expect((await again.json()).interviewEmail.status).toBe("skipped");
		expect(interviewLogCount(id)).toBe(1);
	});

	test("an unchecked box sends none", async ({ page, request }) => {
		const { id } = await seed(request);
		seeded.push(id);
		await login(page);

		const res = await update(page.request, {
			id,
			status: INTERVIEW,
			send_interview_email: false,
		});
		const body = await res.json();
		expect(body.ok).toBe(true);
		expect(body.interviewEmail).toBeUndefined();
		expect(interviewLogCount(id)).toBe(0);
	});

	test("a candidate with no email keeps the new status and the page says why", async ({
		page,
		request,
	}) => {
		const { id } = await seed(request, { email: "" });
		seeded.push(id);
		await login(page);
		await page.goto("/admin/recruit");

		const select = page.locator(`select.status-select[data-id="${id}"]`);
		const row = page.locator(`.app-group:has(select[data-id="${id}"])`);
		// On by default.
		await expect(row.locator(".js-interview-mail")).toBeChecked();

		await select.selectOption(INTERVIEW);
		await expect(row.locator(".js-mail-note")).toContainText(/no email/i);

		await page.reload();
		await expect(page.locator(`select.status-select[data-id="${id}"]`)).toHaveValue(INTERVIEW);
		expect(interviewLogCount(id)).toBe(0);
	});

	test("ticking the box in the pipeline sends one email and reports it", async ({
		page,
		request,
	}) => {
		const { id } = await seed(request);
		seeded.push(id);
		await login(page);
		await page.goto("/admin/recruit");

		const row = page.locator(`.app-group:has(select[data-id="${id}"])`);
		await page.locator(`select.status-select[data-id="${id}"]`).selectOption(INTERVIEW);
		await expect(row.locator(".js-mail-note")).toContainText(/interview email/i);
		expect(interviewLogCount(id)).toBe(1);
	});
});
