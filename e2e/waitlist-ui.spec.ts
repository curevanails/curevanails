import { expect, test, type Page } from "@playwright/test";

import { e2eEmail, execRetry } from "./helpers";

/**
 * Waitlist form UI (B13): the success panel's share link and optional second
 * step, with JavaScript on and off. Every signup uses its own CF-Connecting-IP
 * (the limit is 5 / 10 min / IP) and an `e2eEmail()` so teardown finds the row.
 */

let ipCounter = 0;
function uniqueIp(): string {
	const n = (Date.now() + ++ipCounter * 7919 + Math.floor(Math.random() * 1e6)) % 0xffffff;
	return `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`;
}

function dbRow(email: string): Record<string, string | null> {
	const out = execRetry(
		`npx wrangler d1 execute curevanails --local --json --command "SELECT * FROM waitlist WHERE email = '${email.replace(/'/g, "")}'"`,
		{ encoding: "utf8" },
	);
	const parsed = JSON.parse(out.slice(out.indexOf("[")));
	return parsed[0]?.results?.[0] ?? {};
}

/** Wait for Turnstile (when a widget is on the page), then submit the email. */
async function signUp(page: Page, email: string) {
	// A fresh client IP per signup (5 per IP per 10 minutes), sent to our own
	// origin only: Cloudflare's Turnstile servers refuse a forged CF-Connecting-IP.
	const ip = uniqueIp();
	await page.route(/^http:\/\/localhost:\d+\//, (route) =>
		route.continue({ headers: { ...route.request().headers(), "CF-Connecting-IP": ip } }),
	);
	await page.goto("/coming-soon#waitlist", { waitUntil: "load" });
	const form = page.locator(".js-waitlist");
	await form.locator("[data-wl-email]").fill(email);
	if ((await page.locator(".cf-turnstile").count()) > 0) {
		await page.waitForFunction(
			() => {
				const el = document.querySelector<HTMLInputElement>('[name="cf-turnstile-response"]');
				return !!el && el.value.length > 0;
			},
			null,
			{ timeout: 15_000 },
		);
	}
	await form.locator('button[type="submit"]').click();
}

test.describe("JavaScript on", () => {
	test("a new signup shows the /r/ link and the profile step, and focuses the panel", async ({ page }) => {
		await signUp(page, e2eEmail());
		const panel = page.locator(".js-wl-success");
		await expect(panel).toHaveClass(/show/);
		await expect(page.locator(".js-wl-success-text")).toHaveText(
			"Check your inbox — your welcome email is on its way.",
		);
		await expect(panel).toBeFocused();
		const link = page.locator("[data-share-url]");
		await expect(link).toHaveValue(/\/r\/[A-Z0-9]{8}$/);
		await expect(page.locator('[data-share] [data-ev="referral_share"]')).toHaveCount(4);
		await expect(page.locator("[data-profile] fieldset legend")).toBeVisible();
	});

	test("the share channels carry the link only", async ({ page }) => {
		await signUp(page, e2eEmail());
		await expect(page.locator("[data-share-url]")).toHaveValue(/\/r\/[A-Z0-9]{8}$/);
		const url = await page.locator("[data-share-url]").inputValue();
		const enc = encodeURIComponent(url);
		await expect(page.locator('[data-share-ch="sms"]')).toHaveAttribute("href", `sms:?&body=${enc}`);
		await expect(page.locator('[data-share-ch="whatsapp"]')).toHaveAttribute("href", `https://wa.me/?text=${enc}`);
		await expect(page.locator('[data-share-ch="email"]')).toHaveAttribute("href", new RegExp(`body=${enc}$`));
	});

	test("saving the profile stores first name, interests and postcode", async ({ page }) => {
		const email = e2eEmail();
		await signUp(page, email);
		const step = page.locator("[data-profile]");
		await step.locator("#wlName").fill("Mai");
		await step.locator('label:has(input[value="nails"])').click();
		await step.locator('label:has(input[value="lashes"])').click();
		await step.locator("#wlZip").fill("84106");
		await step.locator('button[type="submit"]').click();
		await expect(page.locator(".wl-profile-done")).toHaveText("Saved — thank you.");
		const row = dbRow(email);
		expect(row.first_name).toBe("Mai");
		expect(row.postcode).toBe("84106");
		expect(JSON.parse(row.interests ?? "[]").sort()).toEqual(["lashes", "nails"]);
		expect(row.profile_completed_at).toBeTruthy();
	});

	test("Skip closes the step and keeps the link", async ({ page }) => {
		await signUp(page, e2eEmail());
		await page.locator("[data-profile-skip]").click();
		await expect(page.locator("[data-profile]")).toBeHidden();
		await expect(page.locator("[data-share]")).toBeVisible();
	});

	test("a bad ZIP code is refused with a message", async ({ page }) => {
		await signUp(page, e2eEmail());
		await page.locator("#wlZip").fill("12");
		await page.locator("[data-profile] button[type=submit]").click();
		await expect(page.locator("[data-profile-msg]")).toHaveText("Enter a 5-digit ZIP code.");
	});

	test("already joined shows only the existing message", async ({ page, request }) => {
		const email = e2eEmail();
		const res = await request.post("/api/waitlist", {
			data: { email, source: "e2e", "cf-turnstile-response": "e2e-placeholder" },
			headers: { "CF-Connecting-IP": uniqueIp() },
		});
		expect(res.ok()).toBeTruthy();
		await signUp(page, email);
		await expect(page.locator(".js-wl-success-text")).toHaveText(
			"You’re already on the list — we’ll be in touch.",
		);
		await expect(page.locator("[data-share]")).toBeHidden();
		await expect(page.locator("[data-profile]")).toBeHidden();
	});
});

test.describe("form markup", () => {
	test("hidden inputs carry the UTM fields, ref and landing path", async ({ page }) => {
		await page.goto("/coming-soon?utm_source=ig&utm_medium=bio&utm_campaign=spring&utm_content=a&ref=ABCD2345", {
			waitUntil: "load",
		});
		const val = (n: string) => page.locator(`.js-waitlist input[name="${n}"]`).inputValue();
		expect(await val("utm_source")).toBe("ig");
		expect(await val("utm_medium")).toBe("bio");
		expect(await val("utm_campaign")).toBe("spring");
		expect(await val("utm_content")).toBe("a");
		expect(await val("ref")).toBe("ABCD2345");
		expect(await val("landing_path")).toBe("/coming-soon");
	});

	test("the small print is the offer text with a privacy link", async ({ page }) => {
		await page.goto("/coming-soon", { waitUntil: "load" });
		const fine = page.locator(".wl-fine");
		await expect(fine).toContainText("No spam. Opening news only");
		await expect(fine).not.toContainText(/priority booking|founding-member/i);
		await expect(fine.locator('a[href="/privacy"]')).toHaveText("How we use your email");
	});

	test("every new control is at least 44 x 44 px at 390", async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await signUp(page, e2eEmail());
		await expect(page.locator(".js-wl-success")).toHaveClass(/show/);
		const small = await page.evaluate(() =>
			[
				...document.querySelectorAll<HTMLElement>(
					".wl-after button, .wl-after a, .wl-after input:not([type=checkbox]), .wl-after .pf-opt",
				),
			]
				.filter((el) => el.getClientRects().length > 0)
				.map((el) => ({ n: el.className || el.tagName, r: el.getBoundingClientRect() }))
				.filter((x) => x.r.width < 43.5 || x.r.height < 43.5)
				.map((x) => `${x.n} ${Math.round(x.r.width)}x${Math.round(x.r.height)}`),
		);
		expect(small).toEqual([]);
	});
});

test.describe("JavaScript off", () => {
	test.use({ javaScriptEnabled: false });

	test("the redirected page shows the link and the profile form, and saving confirms", async ({
		page,
		request,
		context,
	}) => {
		const email = e2eEmail();
		const res = await request.post("/api/waitlist", {
			form: { email, source: "coming-soon", "cf-turnstile-response": "e2e-placeholder" },
			headers: { "CF-Connecting-IP": uniqueIp(), referer: `${test.info().project.use.baseURL}/coming-soon` },
			maxRedirects: 0,
		});
		expect(res.status()).toBe(303);
		const location = res.headers().location;
		expect(location).toContain("waitlist=ok");
		expect(location).not.toContain(encodeURIComponent(email));
		const cookie = /cv_wl=([A-Za-z0-9_-]{32})/.exec(res.headers()["set-cookie"] ?? "")?.[1];
		expect(cookie).toBeTruthy();
		await context.addCookies([{ name: "cv_wl", value: cookie!, url: location, httpOnly: true, secure: false }]);

		await page.goto(location);
		await expect(page.locator(".js-wl-success")).toBeVisible();
		await expect(page.locator(".js-wl-success-text")).toHaveText(
			"Check your inbox — your welcome email is on its way.",
		);
		await expect(page.locator("[data-share-url]")).toHaveValue(/\/r\/[A-Z0-9]{8}$/);

		const form = page.locator("[data-profile-form]");
		await expect(form).toHaveAttribute("action", "/api/waitlist/profile");
		await form.locator("#wlName").fill("Linh");
		// The real checkbox covers its pill, so check it directly; clicking the
		// label flaked as "not stable" under the page's smooth scrolling.
		await form.locator('input[value="skin"]').check({ force: true });
		await form.locator("#wlZip").fill("84101");
		// Implicit submission (Enter in a field) is the same native form POST as
		// the Save button, without waiting on the button to stop moving while
		// the page settles.
		await form.locator("#wlZip").press("Enter");
		await expect(page).toHaveURL(/waitlist=profile-ok/);
		await expect(page.locator(".js-wl-success-text")).toHaveText("Saved — thank you.");
		const row = dbRow(email);
		expect(row.first_name).toBe("Linh");
		expect(row.postcode).toBe("84101");
	});

	test("already joined shows only the existing message", async ({ page }) => {
		await page.goto("/coming-soon?waitlist=already");
		await expect(page.locator(".js-wl-success-text")).toHaveText(
			"You’re already on the list — we’ll be in touch.",
		);
		await expect(page.locator("[data-share]")).toBeHidden();
		await expect(page.locator("[data-profile]")).toBeHidden();
	});
});
