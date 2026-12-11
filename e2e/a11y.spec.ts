import { test, expect, type Page } from "@playwright/test";

import { E2E_SURNAME, SELECTORS, e2eEmail, futureMonth } from "./helpers";

/**
 * Accessibility spec (B17), without axe.
 *
 * `@axe-core/playwright` is not installed and installing it needs the
 * owner's approval, so the axe scan is a `test.fixme` at the bottom with the
 * intended code. Everything else that can be checked from the DOM is checked
 * here: keyboard-only completion of both forms, reduced motion, one h1, an
 * accessible name on every control, alt text, and the main landmark.
 *
 * Signups use a unique CF-Connecting-IP (5 per IP per 10 min), sent to our own
 * origin only: Cloudflare's Turnstile servers refuse a forged header.
 */

const VIEWPORTS = [
	{ width: 1440, height: 900 },
	{ width: 390, height: 844 },
] as const;

const PUBLIC_PAGES = [
	"/coming-soon",
	"/recruit",
	"/recruit/apply",
	"/getready",
	"/waitlist",
	"/privacy",
	"/terms",
	"/home",
	"/preview-index",
	"/posts",
	"/search",
] as const;

let ipCounter = 0;
async function forgeIp(page: Page) {
	const n = (Date.now() + ++ipCounter * 7919 + Math.floor(Math.random() * 1e6)) % 0xffffff;
	const ip = `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`;
	await page.route(/^http:\/\/localhost:\d+\//, (route) =>
		route.continue({ headers: { ...route.request().headers(), "CF-Connecting-IP": ip } }),
	);
}

/** Wait for Turnstile's token when a widget is on the page (same rule as submitApplication). */
async function turnstileReady(page: Page) {
	if ((await page.locator(".cf-turnstile").count()) === 0) return;
	await page.waitForFunction(
		() => {
			const el = document.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
			return !!el && el.value.length > 0;
		},
		null,
		{ timeout: 15_000 },
	);
}

/** Key presses only: Tab until the focused element matches `selector`, or fail. */
async function tabTo(page: Page, selector: string, what: string, max = 60) {
	for (let i = 0; i < max; i++) {
		await page.keyboard.press("Tab");
		if (await page.evaluate((sel) => !!document.activeElement?.matches(sel), selector)) return;
	}
	throw new Error(`Tab never reached: ${what}`);
}

/* ═══════════════════════════════════════════════════════════════════════
   1 · Keyboard only
   ═══════════════════════════════════════════════════════════════════════ */
test.describe("keyboard only", () => {
	test("the waitlist form completes with the keyboard alone", async ({ page }) => {
		await forgeIp(page);
		// A hash arrival never opens the dialog, so the form is reachable directly.
		await page.goto("/coming-soon#waitlist", { waitUntil: "load" });
		await expect(page.locator("dialog#ask")).not.toHaveAttribute("open", "");

		await tabTo(page, "[data-wl-email]", "the email field");
		await page.keyboard.type(e2eEmail());
		await turnstileReady(page);
		await tabTo(page, '.js-waitlist button[type="submit"]', "the submit button");
		await page.keyboard.press("Enter");

		const panel = page.locator(".js-wl-success");
		await expect(panel).toHaveClass(/show/);
		// Focus is handed to the result, so a keyboard or screen-reader user lands on it.
		await expect(panel).toBeFocused();
		await expect(page.locator(".js-wl-success-text")).toContainText("welcome email");
		// And the next Tab goes somewhere inside the panel (share link / profile step).
		await page.keyboard.press("Tab");
		expect(await page.evaluate(() => !!document.activeElement?.closest(".wl-after"))).toBe(true);
	});

	test("the first-visit dialog is operable by keyboard: Tab stays inside, Escape closes", async ({ page }) => {
		await page.goto("/coming-soon", { waitUntil: "load" });
		const dlg = page.locator("dialog#ask");
		await expect(dlg).toHaveAttribute("open", "");
		for (let i = 0; i < 6; i++) {
			await page.keyboard.press("Tab");
			expect(await page.evaluate(() => !!document.activeElement?.closest("dialog#ask")), `Tab ${i + 1}`).toBe(true);
		}
		await page.keyboard.press("Escape");
		await expect(dlg).not.toHaveAttribute("open", "");
	});

	test("/recruit/apply completes with the keyboard alone", async ({ page }) => {
		await forgeIp(page);
		await page.goto("/recruit/apply", { waitUntil: "load" });

		const text: Record<string, string> = {
			first_name: "Jane",
			last_name: E2E_SURNAME,
			email: e2eEmail(),
			phone: "(801) 555-0100",
			portfolio_link: "@janedoenails",
			why_cureva: "I love the craft and the team.",
		};
		const doneGroups = new Set<string>();
		const wanted = new Set(["positions", "current_status", "background", "employment_type", "contact_consent"]);

		// Walk the tab order exactly as a keyboard user would and act on what has focus.
		// Two honest exceptions, both because a keyboard cannot do them in a test:
		//   · the graduation field swaps to a native month input (set directly, as
		//     helpers.fillApplication does);
		//   · résumé is optional, so it is skipped.
		let reachedSubmit = false;
		for (let i = 0; i < 120 && !reachedSubmit; i++) {
			await page.keyboard.press("Tab");
			const f = await page.evaluate(() => {
				const el = document.activeElement as HTMLInputElement | null;
				if (!el) return null;
				return {
					id: el.id,
					name: el.getAttribute("name") ?? "",
					type: el.getAttribute("type") ?? el.tagName.toLowerCase(),
					submit: el.matches(".js-submit"),
					checked: (el as HTMLInputElement).checked === true,
				};
			});
			if (!f) continue;
			if (f.submit) {
				reachedSubmit = true;
				break;
			}
			if (f.id === "graduation_date") {
				await page.evaluate((v) => {
					const el = document.getElementById("graduation_date") as HTMLInputElement;
					el.value = v;
					el.dispatchEvent(new Event("input", { bubbles: true }));
					el.dispatchEvent(new Event("change", { bubbles: true }));
				}, futureMonth());
			} else if (f.id && text[f.id] !== undefined) {
				await page.keyboard.type(text[f.id]);
			} else if ((f.type === "checkbox" || f.type === "radio") && wanted.has(f.name) && !doneGroups.has(f.name)) {
				await page.keyboard.press("Space");
				doneGroups.add(f.name);
			}
		}
		expect(reachedSubmit, "Tab reached the submit button").toBe(true);
		expect([...doneGroups].sort(), "every required choice group was reachable").toEqual([...wanted].sort());

		await turnstileReady(page);
		await page.keyboard.press("Enter");
		await expect(page.locator(SELECTORS.done)).toHaveClass(/show/, { timeout: 15_000 });
	});
});

/* ═══════════════════════════════════════════════════════════════════════
   2 · Reduced motion
   ═══════════════════════════════════════════════════════════════════════ */
/** Elements under `selector` whose transform/opacity transition or animation lasts longer than 10ms. */
async function motionOffenders(page: Page, selector: string) {
	return page.evaluate((sel) => {
		const secs = (v: string) => v.split(",").map((s) => (s.trim().endsWith("ms") ? parseFloat(s) / 1000 : parseFloat(s)) || 0);
		const bad: string[] = [];
		for (const root of document.querySelectorAll(sel)) {
			for (const el of [root, ...root.querySelectorAll("*")]) {
				const cs = getComputedStyle(el);
				const props = cs.transitionProperty.split(",").map((s) => s.trim());
				const durs = secs(cs.transitionDuration);
				props.forEach((p, i) => {
					const d = durs[i % durs.length];
					if (d > 0.01 && /^(all|transform|opacity|translate|scale|rotate)$/.test(p)) {
						bad.push(`${el.tagName.toLowerCase()}.${(el as HTMLElement).className} transition ${p} ${d}s`);
					}
				});
				if (cs.animationName !== "none" && secs(cs.animationDuration).some((d) => d > 0.01)) {
					bad.push(`${el.tagName.toLowerCase()}.${(el as HTMLElement).className} animation ${cs.animationName} ${cs.animationDuration}`);
				}
			}
		}
		return bad;
	}, selector);
}

test.describe("reduced motion", () => {
	// page.emulateMedia rather than test.use({ reducedMotion }): the context option
	// was not honoured by the locally installed headless shell, the page call is.
	test.beforeEach(async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
	});

	test("the first-visit dialog does not animate", async ({ page }) => {
		await page.goto("/coming-soon", { waitUntil: "load" });
		await expect(page.locator("dialog#ask")).toHaveAttribute("open", "");
		expect(await motionOffenders(page, "dialog#ask")).toEqual([]);
	});

	test("the waitlist success panel does not animate", async ({ page }) => {
		await forgeIp(page);
		await page.goto("/coming-soon#waitlist", { waitUntil: "load" });
		await page.locator(".js-waitlist [data-wl-email]").fill(e2eEmail());
		await turnstileReady(page);
		await page.locator('.js-waitlist button[type="submit"]').click();
		await expect(page.locator(".js-wl-success")).toHaveClass(/show/);
		expect(await motionOffenders(page, ".js-wl-success")).toEqual([]);
	});
});

/* ═══════════════════════════════════════════════════════════════════════
   3 · Structure, names, alt text, landmarks — every page, both widths
   ═══════════════════════════════════════════════════════════════════════ */
for (const path of PUBLIC_PAGES) {
	for (const size of VIEWPORTS) {
		test(`structure: ${path} @${size.width}`, async ({ page }) => {
			await page.setViewportSize(size);
			await page.goto(path, { waitUntil: "load" });

			const r = await page.evaluate(() => {
				const visible = (el: Element) => {
					const cs = getComputedStyle(el);
					return cs.visibility !== "hidden" && cs.display !== "none" && !el.closest("[hidden]") && !el.closest("[inert]");
				};
				const text = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
				const nameOf = (el: Element): string => {
					const lb = el.getAttribute("aria-labelledby");
					if (lb) {
						const t = lb.split(/\s+/).map((id) => text(document.getElementById(id))).join(" ").trim();
						if (t) return t;
					}
					if (el.getAttribute("aria-label")?.trim()) return el.getAttribute("aria-label")!.trim();
					const labels = (el as HTMLInputElement).labels;
					if (labels && labels.length) {
						const t = [...labels].map((l) => text(l)).join(" ").trim();
						if (t) return t;
					}
					if (el.closest("label") && text(el.closest("label"))) return text(el.closest("label"));
					if (el.getAttribute("title")?.trim()) return el.getAttribute("title")!.trim();
					if (el.tagName === "INPUT" && ["submit", "button"].includes((el as HTMLInputElement).type)) {
						return (el as HTMLInputElement).value;
					}
					if (el.tagName === "BUTTON" || el.tagName === "A" || el.tagName === "SUMMARY") return text(el) || (el.querySelector("img[alt]")?.getAttribute("alt") ?? "");
					return "";
				};
				const controls = [
					...document.querySelectorAll("input:not([type=hidden]), select, textarea, button, [role=button]"),
				].filter(visible);
				const links = [...document.querySelectorAll("a[href]")].filter(visible);
				return {
					h1: document.querySelectorAll("h1").length,
					main: document.querySelectorAll("main, [role=main]").length,
					unnamedControls: controls.filter((c) => !nameOf(c)).map((c) => c.outerHTML.slice(0, 120)),
					unnamedLinks: links.filter((c) => !nameOf(c)).map((c) => c.outerHTML.slice(0, 120)),
					noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.getAttribute("src")),
					lang: document.documentElement.lang,
				};
			});

			expect(r.h1, `${path} needs exactly one h1`).toBe(1);
			expect(r.main, `${path} needs a main landmark`).toBeGreaterThanOrEqual(1);
			expect(r.unnamedControls, `${path} has form controls with no accessible name`).toEqual([]);
			expect(r.unnamedLinks, `${path} has links with no accessible name`).toEqual([]);
			expect(r.noAlt, `${path} has images with no alt attribute`).toEqual([]);
			expect(r.lang).toBe("en");
		});
	}
}

/* ═══════════════════════════════════════════════════════════════════════
   4 · axe — blocked on a dependency
   ═══════════════════════════════════════════════════════════════════════ */
test.fixme("axe — needs @axe-core/playwright (owner approval to install)", async ({ page }) => {
	/*
	 * Intended code, once `pnpm add -D @axe-core/playwright` is approved
	 * (import AxeBuilder from "@axe-core/playwright"):
	 *
	 *   const TAGS = ["wcag2a", "wcag2aa", "wcag21aa"];
	 *   for (const path of PUBLIC_PAGES) for (const size of VIEWPORTS) {
	 *     await page.setViewportSize(size);
	 *     await page.goto(path, { waitUntil: "load" });
	 *     const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
	 *     expect(violations, `${path} @${size.width}`).toEqual([]);
	 *   }
	 *   // the first-visit dialog open (a plain /coming-soon visit opens it)
	 *   await page.goto("/coming-soon");
	 *   expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
	 *   // the waitlist success state (sign up with forgeIp + e2eEmail, wait for .js-wl-success.show)
	 *   expect((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations).toEqual([]);
	 *
	 * Contrast on both Stone grounds (night and .on-light) is the condition
	 * the PO review sets for shipping the Stone palette (§5).
	 */
	void page;
});
