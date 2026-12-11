
import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { devVar, execRetry } from "./helpers";

/**
 * First-party analytics (B06) and the sitemap / no-store rules (B07).
 *
 * Every Playwright project sends a user agent containing "CureVaE2E", which
 * analytics excludes. The positive cases override it with an ordinary browser
 * UA. Rows are read straight from the local D1 (like global-teardown.ts) and
 * each test tags its rows with a unique utm_campaign, then deletes them.
 */

const NORMAL_UA =
	"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15";

function d1(sql: string): Array<Record<string, unknown>> {
	try {
		const out = execRetry(
			`npx wrangler d1 execute curevanails --local --json --command "${sql.replace(/"/g, '\\"')}"`,
			{ encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
		);
		return (JSON.parse(out)[0]?.results ?? []) as Array<Record<string, unknown>>;
	} catch {
		return []; // table not created yet
	}
}

const rowsFor = (tag: string) =>
	d1(`SELECT kind, name, path, utm_source, visitor FROM analytics_events WHERE utm_campaign = '${tag}'`);
const cleanup = (tag: string) => d1(`DELETE FROM analytics_events WHERE utm_campaign = '${tag}'`);

async function settle(tag: string, want: number): Promise<Array<Record<string, unknown>>> {
	for (let i = 0; i < 20; i++) {
		const rows = rowsFor(tag);
		if (rows.length >= want) return rows;
		await new Promise((r) => setTimeout(r, 500));
	}
	return rowsFor(tag);
}

test.describe("page views", () => {
	test("a normal visit with JS off records one page view, path without query", async ({ browser }) => {
		const tag = randomUUID().replace(/-/g, "");
		const ctx = await browser.newContext({ userAgent: NORMAL_UA, javaScriptEnabled: false });
		const page = await ctx.newPage();
		const res = await page.goto(`/coming-soon?utm_source=ig&utm_campaign=${tag}`);
		expect(res?.status()).toBe(200);
		expect((await res?.headerValue("set-cookie")) ?? "").not.toMatch(/./);
		const rows = await settle(tag, 1);
		await ctx.close();
		cleanup(tag);
		expect(rows).toHaveLength(1);
		expect(rows[0]).toMatchObject({ kind: "pageview", path: "/coming-soon", utm_source: "ig" });
		expect(String(rows[0].visitor)).toMatch(/^[0-9a-f]{16}$/);
	});

	test("Sec-GPC, DNT and the e2e user agent record nothing", async ({ browser, request }) => {
		const tag = randomUUID().replace(/-/g, "");
		const url = `/coming-soon?utm_source=ig&utm_campaign=${tag}`;
		for (const headers of [{ "Sec-GPC": "1" }, { DNT: "1" }]) {
			const ctx = await browser.newContext({ userAgent: NORMAL_UA, extraHTTPHeaders: headers });
			const res = await ctx.request.get(url, { headers: { accept: "text/html" } });
			expect(res.status()).toBe(200);
			await ctx.close();
		}
		// Default context: user agent carries CureVaE2E.
		expect((await request.get(url, { headers: { accept: "text/html" } })).status()).toBe(200);
		await new Promise((r) => setTimeout(r, 2500));
		expect(rowsFor(tag)).toHaveLength(0);
	});

	test("a 404 is recorded under the name 404", async ({ browser }) => {
		const tag = randomUUID().replace(/-/g, "");
		const ctx = await browser.newContext({ userAgent: NORMAL_UA });
		const res = await ctx.request.get(`/no-such-page-${tag}?utm_campaign=${tag}`, {
			headers: { accept: "text/html" },
		});
		expect(res.status()).toBe(404);
		const rows = await settle(tag, 1);
		await ctx.close();
		cleanup(tag);
		expect(rows[0]).toMatchObject({ kind: "pageview", name: "404" });
	});
});

test.describe("/api/event", () => {
	const post = (request: import("@playwright/test").APIRequestContext, data: unknown, ip: string, ua?: string) =>
		request.post("/api/event", {
			data: JSON.stringify(data),
			headers: { "content-type": "text/plain", "cf-connecting-ip": ip, ...(ua ? { "user-agent": ua } : {}) },
		});

	test("unknown name is 400", async ({ request }) => {
		expect((await post(request, { name: "nope" }, "203.0.113.10")).status()).toBe(400);
		expect((await request.post("/api/event", { data: "not json" })).status()).toBe(400);
	});

	test("an allowed event from a normal client is recorded; the e2e UA is not", async ({ request }) => {
		const tag = randomUUID().replace(/-/g, "");
		const body = { name: "waitlist_submit", path: "/coming-soon", q: `?utm_source=ig&utm_campaign=${tag}` };
		expect((await post(request, body, "203.0.113.11")).status()).toBe(204);
		await new Promise((r) => setTimeout(r, 2000));
		expect(rowsFor(tag)).toHaveLength(0);
		expect((await post(request, body, "203.0.113.11", NORMAL_UA)).status()).toBe(204);
		const rows = await settle(tag, 1);
		cleanup(tag);
		expect(rows).toHaveLength(1);
		expect(rows[0]).toMatchObject({ kind: "event", name: "waitlist_submit", path: "/coming-soon", utm_source: "ig" });
	});

	test("the 61st call in a minute from one IP is 429", async ({ request }) => {
		const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
		const statuses: number[] = [];
		for (let i = 0; i < 62; i++) {
			statuses.push((await post(request, { name: "referral_share" }, ip)).status());
		}
		expect(statuses.slice(0, 5).every((s) => s === 204)).toBe(true);
		expect(statuses).toContain(429);
	});
});

test.describe("admin gate", () => {
	test.skip(!devVar("ADMIN_PASSWORD"), "ADMIN_PASSWORD is not set");
	for (const path of ["/admin/analytics", "/admin/waitlist.csv"]) {
		test(`unauthenticated ${path} redirects to login`, async ({ request }) => {
			const res = await request.get(path, { maxRedirects: 0 });
			expect(res.status()).toBe(302);
			expect(res.headers().location).toBe("/admin/login");
		});
	}
});

test.describe("sitemap and caching (B07)", () => {
	test("/sitemap.xml is a urlset that lists /privacy and /terms", async ({ request }) => {
		const res = await request.get("/sitemap.xml");
		expect(res.status()).toBe(200);
		const xml = await res.text();
		expect(xml).toContain("<urlset");
		expect(xml).toContain("/privacy</loc>");
		expect(xml).toContain("/terms</loc>");
	});

	test("a ?waitlist= result page and a cv_wl cookie are private, no-store", async ({ request }) => {
		const a = await request.get("/coming-soon?waitlist=ok");
		expect(a.headers()["cache-control"]).toContain("no-store");
		expect(a.headers()["cache-control"]).toContain("private");
		const b = await request.get("/coming-soon", { headers: { cookie: "cv_wl=abc" } });
		expect(b.headers()["cache-control"]).toContain("no-store");
	});
});
