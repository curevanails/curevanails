import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { STUDIO } from "../src/data/studio";

/**
 * /privacy and /terms. Read-only: nothing here writes to D1 or R2.
 * Pages are plain text with no reveals, so none of the display suite's
 * settle() choreography is needed.
 */

const PAGES = [
	{ path: "/privacy", h1: "Privacy" },
	{ path: "/terms", h1: "Terms" },
] as const;

for (const pg of PAGES) {
	test.describe(pg.path, () => {
		test("returns 200 with one h1, one canonical, and is indexable", async ({ page }) => {
			const res = await page.goto(pg.path, { waitUntil: "load" });
			expect(res?.status()).toBe(200);
			await expect(page.locator("h1")).toHaveCount(1);
			await expect(page.locator("h1")).toHaveText(pg.h1);
			await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
			expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(pg.path);
			const robots = await page.locator('meta[name="robots"]').getAttribute("content");
			expect(robots ?? "").not.toContain("noindex");
		});

		test("opens on paper with the paper nav", async ({ page }) => {
			await page.goto(pg.path, { waitUntil: "load" });
			expect(await page.locator("#nav").evaluate((n) => n.classList.contains("nav--paper"))).toBe(true);
			await expect(page.locator("section.sec.sec--first.on-light")).toHaveCount(1);
		});

		test("the reading column is 68ch or narrower", async ({ page }) => {
			await page.goto(pg.path, { waitUntil: "load" });
			const ok = await page.locator(".legal").evaluate((el) => {
				const ch = parseFloat(getComputedStyle(el).fontSize) * 0.5; // generous ch estimate guard
				const w = el.getBoundingClientRect().width;
				return { w, maxWidth: getComputedStyle(el).maxWidth, ch };
			});
			const p = await page.locator(".legal p").first().evaluate((el) => {
				const probe = document.createElement("span");
				probe.style.cssText = "position:absolute;visibility:hidden;width:68ch;font:inherit";
				el.appendChild(probe);
				const w68 = probe.getBoundingClientRect().width;
				probe.remove();
				return { w68, w: el.getBoundingClientRect().width };
			});
			expect(p.w).toBeLessThanOrEqual(p.w68 + 1);
			expect(ok.maxWidth).not.toBe("none");
		});

		test("shows the draft badge while the legal name is unset, and the date", async ({ page }) => {
			await page.goto(pg.path, { waitUntil: "load" });
			const draft = page.getByText("Draft pending legal review");
			if (STUDIO.legalName === null) await expect(draft).toHaveCount(1);
			else await expect(draft).toHaveCount(0);
			await expect(page.getByText("Last updated 29 November 2026")).toBeVisible();
		});

		test.describe("without JavaScript", () => {
			test.use({ javaScriptEnabled: false });
			test("still reads", async ({ page }) => {
				await page.goto(pg.path, { waitUntil: "load" });
				await expect(page.locator("h1")).toBeVisible();
				const hidden = await page.evaluate(
					() =>
						[...document.querySelectorAll(".legal p, .legal li")].filter(
							(e) => parseFloat(getComputedStyle(e).opacity) < 0.9,
						).length,
				);
				expect(hidden).toBe(0);
			});
		});
	});
}

test("privacy names each store and the cookie, and says how to ask for deletion", async ({ page }) => {
	await page.goto("/privacy", { waitUntil: "load" });
	const text = await page.locator(".legal").innerText();
	for (const needle of [
		"Cloudflare D1",
		"R2",
		"Cloudflare Email Service",
		"Amazon SES",
		"unsubscribe",
		"Turnstile",
		"Google Fonts",
		"cv_wl",
		"30 minutes",
		"Sec-GPC",
		"Do Not Track",
		"Proposed",
	]) {
		expect(text, needle).toContain(needle);
	}
	// the deletion contact: the hello address when set, else the phone
	const section = page.locator("#deletion");
	if (STUDIO.email.hello) {
		await expect(section.locator(`a[href="mailto:${STUDIO.email.hello}"]`)).toHaveCount(1);
	} else {
		await expect(section.locator(`a[href="tel:${STUDIO.phone.e164}"]`)).toHaveCount(1);
	}
});

test("terms covers booking, pre-opening changes and Utah law", async ({ page }) => {
	await page.goto("/terms", { waitUntil: "load" });
	const text = await page.locator(".legal").innerText();
	expect(text).toContain("No booking or payment yet");
	expect(text).toContain("Details may change before we open");
	expect(text).toContain("Utah");
});

test("legal.css names no colour literal", () => {
	const css = readFileSync(new URL("../src/styles/legal.css", import.meta.url), "utf8")
		.replace(/\/\*[\s\S]*?\*\//g, "");
	expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
	expect(css).not.toMatch(/\brgba?\(/);
	expect(css).not.toMatch(/\bcolor-mix\(/);
	expect(css).not.toMatch(/var\(--(sage|cream)\)/);
});
