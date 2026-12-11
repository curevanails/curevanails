import { test, expect, type Page } from "@playwright/test";

/**
 * Head, footer and icons (B08). What a crawler and a phone's home screen see:
 * exactly one canonical per content page, none on a 404, the three icon
 * files, no stale `cureva.co` address, and Privacy/Terms in both footers.
 *
 * Read-only: nothing here writes to D1 or R2.
 */

const canonicals = (page: Page) => page.locator('link[rel="canonical"]').count();

/** First post link on the Journal, or null when there are no posts. */
async function firstPostPath(page: Page): Promise<string | null> {
	await page.goto("/posts", { waitUntil: "load" });
	const href = await page
		.locator('main a[href^="/posts/"]')
		.first()
		.getAttribute("href")
		.catch(() => null);
	return href;
}

test.describe("canonical", () => {
	test("exactly one on /posts and /search", async ({ page }) => {
		for (const path of ["/posts", "/search"]) {
			await page.goto(path, { waitUntil: "load" });
			expect(await canonicals(page), path).toBe(1);
		}
	});

	test("exactly one on a post", async ({ page }) => {
		const path = await firstPostPath(page);
		test.skip(!path, "no posts in this database");
		await page.goto(path!, { waitUntil: "load" });
		expect(await canonicals(page)).toBe(1);
	});

	test("the 404 has none, is noindex, and is titled for the site", async ({ page }) => {
		const res = await page.goto("/this-page-does-not-exist", { waitUntil: "load" });
		expect(res?.status()).toBe(404);
		expect(await canonicals(page)).toBe(0);
		await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			"content",
			"noindex, follow",
		);
		await expect(page).toHaveTitle("Page not found — Cure Và");
	});
});

test.describe("icons", () => {
	for (const [url, type] of [
		["/favicon.ico", /image\/(x-icon|vnd\.microsoft\.icon)/],
		["/favicon.svg", /image\/svg\+xml/],
		["/apple-touch-icon.png", /image\/png/],
	] as const) {
		test(`${url} returns 200 with an image type`, async ({ request }) => {
			const res = await request.get(url);
			expect(res.status()).toBe(200);
			expect(res.headers()["content-type"]).toMatch(type);
		});
	}

	test("the manifest is served and both layouts link the icons", async ({ page, request }) => {
		expect((await request.get("/site.webmanifest")).status()).toBe(200);
		for (const path of ["/posts", "/recruit"]) {
			await page.goto(path, { waitUntil: "load" });
			await expect(page.locator('link[rel="icon"][href="/favicon.svg"]')).toHaveCount(1);
			await expect(page.locator('link[rel="icon"][href="/favicon.ico"]')).toHaveCount(1);
			await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
		}
	});
});

test.describe("layouts", () => {
	// /posts uses Base.astro; /recruit uses VersionH.astro.
	for (const path of ["/posts", "/recruit"]) {
		test(`${path}: no cureva.co, Privacy and Terms in the footer, track.js loaded`, async ({
			page,
		}) => {
			await page.goto(path, { waitUntil: "load" });
			expect(await page.content()).not.toContain("cureva.co");
			await expect(page.locator('footer a[href="/privacy"]')).toHaveCount(1);
			await expect(page.locator('footer a[href="/terms"]')).toHaveCount(1);
			await expect(page.locator('script[src="/js/track.js"][defer]')).toHaveCount(1);
		});

		test(`${path}: no placeholder email in the footer while the address is unset`, async ({
			page,
		}) => {
			await page.goto(path, { waitUntil: "load" });
			await expect(page.locator('footer a[href^="mailto:"]')).toHaveCount(0);
			await expect(page.locator('footer a[href^="tel:"]').first()).toBeVisible();
		});

		test(`${path}: footer links are at least 44px tall`, async ({ page }) => {
			await page.goto(path, { waitUntil: "load" });
			const heights = await page
				.locator("footer ul a, footer address a, footer .foot-legal a")
				.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
			expect(heights.length).toBeGreaterThan(0);
			for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
		});
	}
});

test.describe("robots.txt", () => {
	test("disallows /r/ and /home", async ({ request }) => {
		const body = await (await request.get("/robots.txt")).text();
		expect(body).toMatch(/^Disallow: \/r\/$/m);
		expect(body).toMatch(/^Disallow: \/home$/m);
	});
});
