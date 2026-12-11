import { type APIRequestContext, expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { ADMIN_PASSWORD, login, uniqueTemplateName } from "./helpers";
import {
	WELCOME_SUBJECT,
	buildRecruitAckHtml,
	buildWelcomeHtml,
	upgradeKnownTemplates,
} from "../../src/utils/email-db";
import { htmlToText } from "../../src/utils/email/html-to-text";
import { renderTemplate } from "../../src/utils/email/template-render";

/**
 * Template CRUD via `POST /api/email/templates` and the Templates page that
 * renders the list. This endpoint only touches D1 — no AWS SES — so it is exercised
 * fully, including the real create → update → delete lifecycle. Rows carry the
 * `zz-e2e` name prefix and are removed here (and, as a safety net, by
 * global-teardown).
 *
 * Auth: the endpoint is gated, so every request is made from a signed-in
 * browser context (`page.request` carries the session cookie).
 */

// The suites below that talk to the Worker need a signed-in session; the
// "R1 templates" suite at the end runs on an in-memory database and needs none.
const needsAdmin = () => test.skip(!ADMIN_PASSWORD, "ADMIN_PASSWORD is not set — the dashboard is disabled.");

/** POST helper bound to the authenticated page context. */
function post(api: APIRequestContext, body: unknown) {
	return api.post("/api/email/templates", { data: body });
}

test.describe("validation", () => {
	needsAdmin();
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test("rejects an unknown action", async ({ page }) => {
		const res = await post(page.request, { action: "frobnicate" });
		expect(res.status()).toBe(422);
		expect((await res.json()).ok).toBe(false);
	});

	test("rejects a create with a blank name", async ({ page }) => {
		const res = await post(page.request, {
			action: "create",
			name: "",
			subject: "Hi",
			html: "<p>Hi</p>",
		});
		expect(res.status()).toBe(422);
		expect((await res.json()).error).toContain("Name is required.");
	});

	test("rejects a create with a blank subject", async ({ page }) => {
		const res = await post(page.request, {
			action: "create",
			name: uniqueTemplateName(),
			subject: "",
			html: "<p>Hi</p>",
		});
		expect(res.status()).toBe(422);
		expect((await res.json()).error).toContain("Subject is required.");
	});

	test("rejects a create with an empty HTML body", async ({ page }) => {
		const res = await post(page.request, {
			action: "create",
			name: uniqueTemplateName(),
			subject: "Hi",
			html: "",
		});
		expect(res.status()).toBe(422);
		expect((await res.json()).error).toContain("HTML body is required.");
	});

	test("update and delete of a missing id return 404", async ({ page }) => {
		const upd = await post(page.request, {
			action: "update",
			id: "tpl-does-not-exist",
			name: uniqueTemplateName(),
			subject: "Hi",
			html: "<p>Hi</p>",
		});
		expect(upd.status()).toBe(404);

		const del = await post(page.request, { action: "delete", id: "tpl-does-not-exist" });
		expect(del.status()).toBe(404);
	});
});

test.describe("lifecycle (real D1)", () => {
	needsAdmin();
	test.beforeEach(async ({ page }) => {
		await login(page);
	});

	test("create → update → delete round-trips and the list stays consistent", async ({ page }) => {
		const name = uniqueTemplateName();

		// Create — extracts {{name}} and {{discount_code}} into variables.
		const created = await post(page.request, {
			action: "create",
			name,
			subject: "Welcome {{name}}",
			html: "<p>Your code is {{discount_code}}</p>",
		});
		expect(created.status()).toBe(200);
		const createdBody = await created.json();
		expect(createdBody.ok).toBe(true);
		expect(createdBody.id).toMatch(/^tpl-/);
		expect(createdBody.templates.some((t: { id: string }) => t.id === createdBody.id)).toBe(true);
		const id: string = createdBody.id;

		try {
			// Update — new subject/body is reflected in the returned list.
			const newName = uniqueTemplateName();
			const updated = await post(page.request, {
				action: "update",
				id,
				name: newName,
				subject: "Updated subject",
				html: "<p>Updated body</p>",
			});
			expect(updated.status()).toBe(200);
			const updatedRow = (await updated.json()).templates.find(
				(t: { id: string }) => t.id === id,
			);
			expect(updatedRow.name).toBe(newName);
			expect(updatedRow.subject).toBe("Updated subject");

			// Delete — id disappears from the list.
			const deleted = await post(page.request, { action: "delete", id });
			expect(deleted.status()).toBe(200);
			const stillThere = (await deleted.json()).templates.some(
				(t: { id: string }) => t.id === id,
			);
			expect(stillThere).toBe(false);
		} finally {
			// Ensure cleanup even if an assertion above failed before the delete.
			await post(page.request, { action: "delete", id }).catch(() => {});
		}
	});

	test("a newly created template appears in the compose dropdown and the list", async ({ page }) => {
		const name = uniqueTemplateName();
		const created = await post(page.request, {
			action: "create",
			name,
			subject: "Dropdown check",
			html: "<p>Hello</p>",
		});
		const id = (await created.json()).id as string;

		try {
			// Compose (the dashboard home) picks it up in the template dropdown…
			await page.goto("/mail");
			await expect(page.locator(`#template option[value="${id}"]`)).toHaveText(name);
			// …and the Templates page lists it.
			await page.goto("/mail/templates");
			await expect(page.locator("#tpl-list").getByText(name)).toBeVisible();
		} finally {
			await post(page.request, { action: "delete", id }).catch(() => {});
		}
	});
});

// ---- R1: welcome and thank-you emails in the current brand ------------------

const WELCOME_VARS = {
	first_name: "",
	unsubscribe_url: "https://curevanails.com/unsubscribe/tok",
	ref_url: "https://curevanails.com/r/ABCD2345",
};

/** Everything the welcome must never say again. */
const BANNED = ["September 2026", "early-bird", "CUREVÀ", "CureVà", "pregnancy-safe", "priority", "#f0fbff"];

function assertCurrentWelcome(html: string, subject: string): void {
	const rendered = renderTemplate({ subject, html }, WELCOME_VARS);
	const text = htmlToText(rendered.html);
	expect(rendered.subject).toBe("You're on the Cure Và list");
	for (const out of [rendered.html, text]) {
		expect(out).toContain("15 March 2027");
		expect(out).toContain("Cure Và");
		expect(out).toContain("https://curevanails.com/r/ABCD2345");
		for (const word of BANNED) expect(out).not.toContain(word);
	}
	expect(rendered.html).toContain('href="https://curevanails.com/unsubscribe/tok"');
	expect(text).toContain("https://curevanails.com/unsubscribe/tok");
	// Without ref_url the share line disappears entirely.
	const bare = renderTemplate({ subject, html }, { ...WELCOME_VARS, ref_url: "" });
	expect(bare.html).not.toContain("/r/ABCD2345");
	expect(bare.html).not.toContain("Share your link");
}

/** A D1-shaped wrapper over node:sqlite, enough for the template upgrade and the SQL script. */
async function memoryDb() {
	const { DatabaseSync } = await import("node:sqlite");
	const sqlite = new DatabaseSync(":memory:");
	const stmt = (sql: string, params: unknown[] = []) => ({
		bind: (...p: unknown[]) => stmt(sql, p),
		run: async () => {
			const r = sqlite.prepare(sql).run(...(params as never[]));
			return { meta: { changes: Number(r.changes) } };
		},
		first: async () => (sqlite.prepare(sql).get(...(params as never[])) as never) ?? null,
		all: async () => ({ results: sqlite.prepare(sql).all(...(params as never[])) as never[] }),
	});
	sqlite.exec(`
		CREATE TABLE email_templates (id TEXT PRIMARY KEY, name TEXT NOT NULL, subject TEXT NOT NULL,
			html TEXT NOT NULL, text TEXT, variables TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
		CREATE TABLE email_campaigns (id TEXT PRIMARY KEY, template_id TEXT NOT NULL, status TEXT NOT NULL);`);
	const insert = (id: string, subject: string, html: string, created = 1000, updated = 1000) =>
		sqlite
			.prepare("INSERT INTO email_templates VALUES (?, ?, ?, ?, NULL, '[]', ?, ?)")
			.run(id, id, subject, html, created, updated);
	const html = (id: string) =>
		(sqlite.prepare("SELECT html FROM email_templates WHERE id = ?").get(id) as { html: string } | undefined)?.html;
	const ids = () =>
		(sqlite.prepare("SELECT id FROM email_templates ORDER BY id").all() as { id: string }[]).map((r) => r.id);
	return { db: stmtDb(stmt) as unknown as D1Database, sqlite, insert, html, ids };
}
function stmtDb(stmt: (sql: string) => unknown) {
	return { prepare: (sql: string) => stmt(sql) };
}

const OLD_WELCOME = '<div style="background:#f0fbff">We open in September 2026. CureVà</div>';
const OLD_ACK = '<div style="background:#f0fbff">Thank you, {{first_name}}</div>';

test.describe("R1 templates", () => {
	test("welcome template is current", async ({ page }) => {
		// The seeded source renders correctly...
		assertCurrentWelcome(buildWelcomeHtml(), WELCOME_SUBJECT);

		// ...and so does whatever the live Worker holds for tpl-welcome (after
		// its own upgrade check). Any API call runs ensureEmailSchema first.
		if (ADMIN_PASSWORD) {
			await login(page);
			const name = uniqueTemplateName();
			const res = await page.request.post("/api/email/templates", {
				data: { action: "create", name, subject: "x", html: "<p>x</p>" },
			});
			const body = await res.json();
			await page.request.post("/api/email/templates", { data: { action: "delete", id: body.id } });
			const live = (body.templates as { id: string; subject: string; html: string }[]).find(
				(t) => t.id === "tpl-welcome",
			);
			// An operator may have edited or removed it; only a stock row is judged.
			if (live && !live.html.includes("zz-edited")) {
				const stock = live.html === buildWelcomeHtml();
				if (stock) assertCurrentWelcome(live.html, live.subject);
			}
		}
	});

	test("one call upgrades a database holding the old seed, and deletes nothing", async () => {
		const m = await memoryDb();
		m.insert("tpl-welcome", "You're on the CureVà list ✨", OLD_WELCOME);
		m.insert("tpl-recruit-ack", "We've received your application — CureVà", OLD_ACK);
		m.insert("tpl-opening", "CureVà opens soon", "<p>old</p>");
		const before = m.ids();

		await upgradeKnownTemplates(m.db);

		expect(m.html("tpl-welcome")).toBe(buildWelcomeHtml());
		expect(m.html("tpl-recruit-ack")).toBe(buildRecruitAckHtml());
		expect(m.html("tpl-recruit-ack")).toContain("We read every application. We'll reply");
		expect(m.ids()).toEqual(before);
		const subject = (m.sqlite.prepare("SELECT subject FROM email_templates WHERE id='tpl-welcome'").get() as {
			subject: string;
		}).subject;
		expect(subject).toBe(WELCOME_SUBJECT);
	});

	test("an edited welcome is not overwritten", async () => {
		const m = await memoryDb();
		const edited = "<p>Hand-written by the studio zz-edited</p>";
		m.insert("tpl-welcome", "Our own subject", edited, 1000, 5000);
		m.insert("tpl-recruit-ack", "Our ack subject", "<p>Also edited</p>", 1000, 5000);

		await upgradeKnownTemplates(m.db);

		expect(m.html("tpl-welcome")).toBe(edited);
		expect(m.html("tpl-recruit-ack")).toBe("<p>Also edited</p>");
		const row = m.sqlite.prepare("SELECT subject FROM email_templates WHERE id='tpl-welcome'").get() as {
			subject: string;
		};
		expect(row.subject).toBe("Our own subject");
	});

	test("the owner's SQL script upgrades, spares edits and guards the deletes", async () => {
		const sql = readFileSync(new URL("../../scripts/email-templates-r1.sql", import.meta.url), "utf8");
		const m = await memoryDb();
		m.insert("tpl-welcome", "You're on the CureVà list ✨", OLD_WELCOME);
		m.insert("tpl-recruit-ack", "Our ack subject", "<p>edited ack</p>", 1000, 5000);
		m.insert("tpl-opening", "CureVà opens soon", "<p>old</p>"); // unedited, unused: goes
		m.insert("tpl-discount", "A little something", "<p>old</p>"); // unedited but scheduled: stays
		m.sqlite.exec("INSERT INTO email_campaigns VALUES ('c1', 'tpl-discount', 'scheduled')");

		m.sqlite.exec(sql);
		m.sqlite.exec(sql); // safe to run twice

		expect(m.html("tpl-welcome")).toBe(buildWelcomeHtml());
		expect(m.html("tpl-recruit-ack")).toBe("<p>edited ack</p>");
		expect(m.ids()).toEqual(["tpl-discount", "tpl-recruit-ack", "tpl-welcome"]);

		// An edited retired template is also kept.
		const m2 = await memoryDb();
		m2.insert("tpl-opening", "Edited", "<p>mine</p>", 1000, 9000);
		m2.sqlite.exec(sql);
		expect(m2.ids()).toEqual(["tpl-opening"]);
	});
});
