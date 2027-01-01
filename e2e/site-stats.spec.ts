import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { COLLECTOR } from "./helpers";

/**
 * The stats and error-log script (src/components/SiteStats.astro). The collector is never reached: its
 * script is answered from a copy of the released file, and anything else sent to it is caught here.
 */
const SCRIPT = readFileSync(new URL("./fixtures/nyss-sites-2.js", import.meta.url));
const TAG = 'script[src^="https://collect.nyss.solutions/"]';

let sent: string[] = [];

test.beforeEach(async ({ context }) => {
	sent = [];
	await context.route(COLLECTOR, (route) => {
		const request = route.request();
		if (request.method() === "GET" && request.url().endsWith("/t/2.js")) {
			return route.fulfill({
				body: SCRIPT,
				contentType: "text/javascript",
				headers: { "access-control-allow-origin": "*" },
			});
		}
		sent.push(`${request.method()} ${request.url()}`);
		return route.abort();
	});
	// The script stays silent in automated browsers; hide that so the localhost rule is what is tested.
	await context.addInitScript(() => {
		Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
	});
});

for (const path of ["/coming-soon", "/recruit", "/recruit/apply", "/posts"]) {
	test(`${path} carries the tag once, and posts nothing from localhost`, async ({ page }) => {
		await page.goto(path);
		await expect(page.locator(TAG)).toHaveCount(1);
		await expect(page.locator(`head > ${TAG}`)).toHaveCount(1);
		// Set by the script itself, so the pinned hash matched and it ran.
		await page.waitForFunction(() => (window as { __nyssLoaded?: number }).__nyssLoaded === 1);
		// Leaving the page is when the speed numbers would be sent.
		await page.goto("about:blank");
		expect(sent).toEqual([]);
	});
}

test("the admin login does not carry the tag", async ({ page }) => {
	const res = await page.goto("/admin/login");
	// The admin area 404s without ADMIN_PASSWORD, which would pass the check for nothing.
	test.skip(res?.status() === 404, "ADMIN_PASSWORD is not set");
	await expect(page.locator('input[name="password"]')).toBeVisible();
	await expect(page.locator(TAG)).toHaveCount(0);
});

test("the unsubscribe page does not carry the tag", async ({ page }) => {
	await page.goto("/unsubscribe/not-a-real-token");
	await expect(page.getByRole("heading", { name: "Link not recognized" })).toBeVisible();
	await expect(page.locator(TAG)).toHaveCount(0);
});
