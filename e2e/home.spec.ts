import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { FAQ } from "../src/data/faq";
import { STUDIO } from "../src/data/studio";
import { SERVICES } from "../src/data/menu";
import { WHAT_WE_USE, FREE_FROM } from "../src/data/products";

/**
 * /home — the homepage, built behind HOME_MODE (docs/product/03-po-review.md,
 * B14). Tested on /home with the flag OFF (the default), where it is a 200,
 * noindex page; `/` must behave exactly as before. Read-only: nothing here
 * submits the form.
 */

const BANNED = /book (now|this|a)|first 100|free from|safe in pregnancy/i;
const approved = FAQ.filter((f) => f.approved && f.a);

test.describe("/home (flag off)", () => {
	test("returns 200 with one h1, noindex, and a canonical", async ({ page }) => {
		const res = await page.goto("/home", { waitUntil: "load" });
		expect(res?.status()).toBe(200);
		await expect(page.locator("h1")).toHaveCount(1);
		expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
		await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
	});

	test("`/` still redirects to /coming-soon with the query kept", async ({ request }) => {
		const res = await request.get("/?utm_source=e2e&ref=abc", { maxRedirects: 0 });
		expect(res.status()).toBe(302);
		expect(res.headers().location).toContain("/coming-soon?utm_source=e2e&ref=abc");
	});

	test("no banned copy, no founding year, no booking offers", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		const text = await page.evaluate(() => document.body.textContent ?? "");
		expect(text).not.toMatch(BANNED);
		expect(text).not.toContain("Book anything");
		expect(text).not.toContain("books first");
		expect(await page.locator(".fd-badge").textContent()).not.toContain("2026");
		await expect(page.getByRole("link", { name: /\bbook(ing)?\b/i })).toHaveCount(0);
		await expect(page.getByRole("button", { name: /\bbook(ing)?\b/i })).toHaveCount(0);
		const html = await page.content();
		expect(html).not.toMatch(/ReserveAction|mangomint/i);
	});

	test("shows the menu with prices", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		await expect(page.locator("#mlist .mrow")).toHaveCount(SERVICES.length);
		for (const s of SERVICES) {
			await expect(page.locator("#mlist")).toContainText(`$${s.price}`);
		}
	});

	test("the form is again after the menu, with the hooks intact", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		await expect(page.locator(".js-waitlist")).toHaveCount(2);
		await expect(page.locator(".js-waitlist[data-wl-source='home-hero']")).toHaveCount(1);
		await expect(page.locator(".js-waitlist[data-wl-source='home-waitlist']")).toHaveCount(1);
		const order = await page.evaluate(() => {
			const top = (e: Element | null) => (e ? e.getBoundingClientRect().top + scrollY : NaN);
			const forms = [...document.querySelectorAll(".js-waitlist")];
			return { menu: top(document.querySelector("#menu")), second: top(forms[1]) };
		});
		expect(order.second, "second form sits after the menu").toBeGreaterThan(order.menu);
		await expect(page.locator("[data-wl-email]")).toHaveCount(2);
		// The component's ids repeat; the page makes the later copies unique.
		const dupes = await page.evaluate(() => {
			const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
			return ids.filter((id, i) => ids.indexOf(id) !== i);
		});
		expect(dupes).toEqual([]);
	});

	test("FAQ: only approved entries render, and FAQPage data matches exactly", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		await expect(
			page.locator(approved.length >= 3 ? "#faq details.faq-item" : "#faq .faq-mini-row"),
		).toHaveCount(approved.length);
		for (const f of FAQ.filter((x) => !approved.includes(x))) {
			await expect(page.getByText(f.q, { exact: true })).toHaveCount(0);
		}
		const ld = await page.evaluate(() =>
			[...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => JSON.parse(s.textContent ?? "{}")),
		);
		const faqLd = ld.filter((d) => d["@type"] === "FAQPage");
		if (approved.length === 0) {
			expect(faqLd).toHaveLength(0);
		} else {
			expect(faqLd).toHaveLength(1);
			expect(faqLd[0].mainEntity.map((q: { name: string }) => q.name)).toEqual(approved.map((f) => f.q));
		}
		expect(ld.find((d) => d["@type"] === "BeautySalon"), "LocalBusiness data present").toBeTruthy();
	});

	test("location and chips follow the data", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		await expect(page.locator("#visit")).toHaveCount(STUDIO.address.street ? 1 : 0);
		await expect(page.locator(".lens-uses")).toHaveCount(WHAT_WE_USE.length ? 1 : 0);
		await expect(page.locator(".na-free")).toHaveCount(Object.values(FREE_FROM).filter((l) => l.length).length);
	});

	test("home-live.css names no colour", async () => {
		const css = readFileSync("src/styles/home-live.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
		expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
		expect(css).not.toMatch(/\brgba?\(|color-mix\(|\bhsla?\((?!var\()/i);
		expect(css).not.toMatch(/var\(--(sage|olive|cream|ivory|night|gold)\b/);
	});
});

test.describe("/home at 390 wide", () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test("the form is within the first 844px", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		const box = await page.locator(".js-waitlist").first().boundingBox();
		expect(box).not.toBeNull();
		expect(box!.y + box!.height).toBeLessThanOrEqual(844);
	});

	test("no horizontal overflow", async ({ page }) => {
		await page.goto("/home", { waitUntil: "load" });
		await page.evaluate(() => document.fonts.ready);
		const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(over).toBeLessThanOrEqual(0);
	});
});

/* With scripting off the page still shows everything, and both forms post to
   the real endpoint. */
test.describe("/home without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("still shows its content", async ({ page }) => {
		const res = await page.goto("/home", { waitUntil: "load" });
		expect(res?.status()).toBe(200);
		await page.waitForTimeout(3200); // the CSS preloader leaves at 2.4s

		const state = await page.evaluate(() => {
			const hidden = [...document.querySelectorAll("[data-r]")].filter(
				(e) => parseFloat(getComputedStyle(e).opacity) < 0.9,
			).length;
			const pre = document.getElementById("pre");
			return {
				hidden,
				preloaderStillUp: !!pre && getComputedStyle(pre).display !== "none",
				h1: document.querySelectorAll("h1").length,
				forms: [...document.querySelectorAll("form.js-waitlist")].map((f) => ({
					method: (f as HTMLFormElement).method,
					action: new URL((f as HTMLFormElement).action).pathname,
				})),
				maniHidden: [...document.querySelectorAll(".mani-say p")].filter(
					(p) => getComputedStyle(p).display === "none",
				).length,
			};
		});
		expect(state.hidden, "reveals never fired and the content is invisible").toBe(0);
		expect(state.preloaderStillUp).toBe(false);
		expect(state.h1).toBe(1);
		expect(state.forms).toEqual([
			{ method: "post", action: "/api/waitlist" },
			{ method: "post", action: "/api/waitlist" },
		]);
		expect(state.maniHidden, "the manifesto's three sentences all show").toBe(0);
	});
});
