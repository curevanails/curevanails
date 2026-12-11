import { test, expect, type Page } from "@playwright/test";

/**
 * Truth gates (docs/product/03-po-review.md, B16).
 *
 * "Say only what is true": a page must not offer booking while the studio is
 * closed, must not carry a retired domain or date, and must not pull a
 * resource from anywhere the privacy page does not name.
 *
 * HOW THE GATES ARE SPLIT
 *   · HARD gates run today and fail the build.
 *   · PENDING gates are `test.fixme`. They assert a phrase is ABSENT, which is
 *     only true once its flag is switched off, and the owner has kept the
 *     unconfirmed copy live pending client review (docs/content-review.md).
 *     Each names the flag that hides it. To promote one: set the flag to
 *     false (src/data/studio.ts CLAIMS / src/data/offer.ts OFFER.benefits),
 *     change `test.fixme` to `test`, and run it. When the client confirms the
 *     copy instead, delete the entry and record the confirmation in
 *     docs/content-review.md.
 *
 * Read-only: nothing here writes to D1 or R2.
 */

const VIEWPORTS = [
	{ width: 1440, height: 900 },
	{ width: 390, height: 844 },
] as const;

/** Every public page the site serves from code (design.spec.ts PAGES + the rest). */
const CODE_PAGES = [
	"/",
	"/coming-soon",
	"/recruit",
	"/recruit/apply",
	"/getready",
	"/waitlist",
	"/privacy",
	"/terms",
	"/home",
] as const;
const CONTENT_PAGES = ["/posts", "/search", "/404"] as const;
/** The design reference: noindex, robots-blocked, unconfirmed copy tracked as pending. */
const REFERENCE_PAGES = ["/preview-index"] as const;

/** First two Journal posts, read from the index so the gate follows the content. */
async function firstPosts(page: Page): Promise<string[]> {
	await page.goto("/posts", { waitUntil: "load" });
	const hrefs = await page.$$eval('a[href^="/posts/"]', (as) =>
		as.map((a) => a.getAttribute("href") ?? "").filter((h) => /^\/posts\/[^/]+$/.test(h)),
	);
	return [...new Set(hrefs)].slice(0, 2);
}

/** Hosts a page may request. Google Maps is allowed on /recruit/apply only. */
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];
const TURNSTILE_HOST = "challenges.cloudflare.com";
const MAPS_HOSTS = [
	"www.google.com",
	"maps.google.com",
	"maps.googleapis.com",
	"maps.gstatic.com",
	"www.gstatic.com",
	"khms0.googleapis.com",
	"khms1.googleapis.com",
];

/**
 * Console errors that are not ours. Matched narrowly: Turnstile's own probes
 * (the challenge platform answers a headless browser with 401/400 by design),
 * and Google Maps' embedded RPCs on /recruit/apply.
 */
const CONSOLE_ALLOW = [
	/challenges\.cloudflare\.com/,
	/turnstile/i,
	/maps\.googleapis\.com|maps\.google\.com|www\.google\.com|gstatic\.com/,
];

type Gate = { path: string; size: (typeof VIEWPORTS)[number] };

async function visit(page: Page, path: string, size: Gate["size"]) {
	const requests: string[] = [];
	const consoleErrors: string[] = [];
	page.on("request", (r) => requests.push(r.url()));
	page.on("console", (m) => {
		if (m.type() !== "error") return;
		const where = m.location().url ?? "";
		const text = `${m.text()} ${where}`;
		// /404 is meant to answer 404; the browser logs that as a console error.
		if (path === "/404" && /status of 404/.test(text) && where.endsWith("/404")) return;
		if (!CONSOLE_ALLOW.some((re) => re.test(text))) consoleErrors.push(text);
	});
	page.on("pageerror", (e) => {
		if (!CONSOLE_ALLOW.some((re) => re.test(e.message))) consoleErrors.push(`pageerror: ${e.message}`);
	});
	await page.setViewportSize(size);
	const res = await page.goto(path, { waitUntil: "load" });
	await page.evaluate(() => document.fonts.ready);
	// Let Turnstile's script make its first requests so they are counted.
	await page.waitForTimeout(600);
	return { requests, consoleErrors, status: res?.status() ?? 0 };
}

const NO_BOOK = /\bbook(ing)?\b/i;
const ALL_PAGES = [...CODE_PAGES, ...CONTENT_PAGES, ...REFERENCE_PAGES];

for (const path of ALL_PAGES) {
	for (const size of VIEWPORTS) {
		test(`truth: ${path} @${size.width}`, async ({ page }) => {
			const { requests, consoleErrors } = await visit(page, path, size);
			await checkPage(page, path, requests, consoleErrors);
		});
	}
}

test("truth: the first two Journal posts", async ({ page }) => {
	const posts = await firstPosts(page);
	expect(posts.length, "the Journal lists posts").toBe(2);
	for (const post of posts) {
		for (const size of VIEWPORTS) {
			const { requests, consoleErrors } = await visit(page, post, size);
			await checkPage(page, post, requests, consoleErrors);
		}
	}
});

async function checkPage(page: Page, path: string, requests: string[], consoleErrors: string[]) {
	const tag = `${path} @${page.viewportSize()?.width}`;
	const html = await page.content();

	/* ── No booking ─────────────────────────────────────────────────── */
	// includeHidden: the closed menu panel is hidden but still markup.
	// Journal post cards (href /posts/…) carry editorial excerpts; one excerpt says
	// "how to be first to book". That is Journal content, tracked by the pending
	// "first to book" gate below, so cards are not counted as calls to action.
	const bookNames = await page.getByRole("link", { name: NO_BOOK, includeHidden: true }).evaluateAll((els) =>
		els
			.filter((e) => !(e.getAttribute("href") ?? "").startsWith("/posts/"))
			.map((e) => (e.textContent ?? "").trim() + " -> " + e.getAttribute("href")),
	);
	const bookButtons = await page.getByRole("button", { name: NO_BOOK, includeHidden: true }).evaluateAll((els) =>
		els.map((e) => (e.textContent ?? "").trim()),
	);
	expect.soft(bookNames, `${tag}: a link offers booking`).toEqual([]);
	expect.soft(bookButtons, `${tag}: a button offers booking`).toEqual([]);
	expect.soft(html, `${tag}: ReserveAction in structured data`).not.toMatch(/ReserveAction/);
	expect.soft(html.toLowerCase(), `${tag}: mangomint in the HTML`).not.toContain("mangomint");

	/* ── Hard banned phrases ────────────────────────────────────────── */
	for (const banned of [
		"cureva.co",
		"September 2026",
		"December 2026",
		"My Blog",
		"Thoughts on building for the web",
	]) {
		expect.soft(html, `${tag}: carries "${banned}"`).not.toContain(banned);
	}
	// "10% off" is a confirmed membership benefit (menu PDF), so the bare phrase
	// is allowed. What is banned is the old waitlist promise.
	if (path !== "/preview-index") {
		expect
			.soft(html, `${tag}: the old waitlist discount promise`)
			.not.toMatch(/10% off (your|the) first|first (visit|booking|appointment)[^.]*10%/i);
	}

	/* ── Requests: our origin, fonts, Turnstile on form pages, Maps on apply ─ */
	const origin = new URL(page.url()).origin;
	const hasTurnstile = (await page.locator(".cf-turnstile").count()) > 0;
	const allowedHosts = new Set([new URL(origin).host, ...FONT_HOSTS]);
	if (hasTurnstile) allowedHosts.add(TURNSTILE_HOST);
	if (path === "/recruit/apply") MAPS_HOSTS.forEach((h) => allowedHosts.add(h));
	const foreign = requests
		.filter((u) => /^https?:/.test(u))
		.map((u) => new URL(u).host)
		.filter((h) => !allowedHosts.has(h));
	expect.soft([...new Set(foreign)], `${tag}: requests to hosts the site does not name`).toEqual([]);

	/* ── Console ────────────────────────────────────────────────────── */
	expect.soft(consoleErrors, `${tag}: console errors`).toEqual([]);

	/* ── Every form links to /privacy ───────────────────────────────── */
	// The link may sit beside the form (the waitlist's fine print is a sibling)
	// so the nearest wrapper that holds the form counts. The site-search GET
	// form carries no personal data and is exempt.
	const forms = await page.locator("form").evaluateAll((els) =>
		els
			.filter((f) => !(f.getAttribute("role") === "search" || (f.getAttribute("method") ?? "get").toLowerCase() === "get" && f.querySelector('input[type="search"]')))
			.map((f) => {
				const scope = f.closest("[data-wl-root]") ?? f.closest("section") ?? f.parentElement ?? f;
				return {
					name: f.className || f.id || "form",
					ok: !!scope.querySelector('a[href^="/privacy"]') || !!f.querySelector('a[href^="/privacy"]'),
				};
			}),
	);
	for (const f of forms) expect.soft(f.ok, `${tag}: form "${f.name}" has no link to /privacy`).toBe(true);
}

/* ═══════════════════════════════════════════════════════════════════════
   PENDING truth gates — test.fixme until the flag is off or the client signs
   the copy off. Each body is the real assertion, so promoting is one word.
   ═══════════════════════════════════════════════════════════════════════ */
async function textOf(page: Page, path: string): Promise<string> {
	await page.goto(path, { waitUntil: "load" });
	return (await page.content()).replace(/<[^>]+>/g, " ");
}

const OFFER_PAGES = ["/", "/coming-soon", "/getready", "/waitlist", "/home"];
const ROLE_PAGES = ["/coming-soon", "/recruit", "/getready"];

test.describe("pending truth gates (awaiting client: docs/content-review.md)", () => {
	test.fixme("OFFER.benefits — 'first 100' absent on code-owned pages — awaiting client (docs/content-review.md)", async ({ page }) => {
		for (const p of OFFER_PAGES) expect(await textOf(page, p), p).not.toMatch(/first 100/i);
	});

	test.fixme("OFFER.benefits — founding-member and priority-booking wording absent — awaiting client (docs/content-review.md)", async ({ page }) => {
		for (const p of OFFER_PAGES) {
			expect(await textOf(page, p), p).not.toMatch(/founding[- ]member|priority booking/i);
		}
	});

	test.fixme("CLAIMS.giftsAndSurprises — 'surprises' absent — awaiting client (docs/content-review.md)", async ({ page }) => {
		for (const p of OFFER_PAGES) expect(await textOf(page, p), p).not.toMatch(/surprises/i);
	});

	test.fixme("CLAIMS.interviewSeason — 'this fall' absent — awaiting client (docs/content-review.md)", async ({ page }) => {
		for (const p of ROLE_PAGES) expect(await textOf(page, p), p).not.toMatch(/this fall/i);
	});

	test.fixme("CLAIMS.hostsRole — 'Hosts' absent from the roles — awaiting client (docs/content-review.md)", async ({ page }) => {
		for (const p of ROLE_PAGES) expect(await textOf(page, p), p).not.toMatch(/\bHosts\b/);
	});

	test.fixme("OFFER.benefits — 'Be first through the door' absent on /waitlist — awaiting client (docs/content-review.md)", async ({ page }) => {
		expect(await textOf(page, "/waitlist")).not.toMatch(/Be first\s+through the door/i);
	});

	test.fixme("Journal — 'safe for expecting' / 'safe through pregnancy' and 'first to book' absent — awaiting client medical/claims review (docs/content-review.md)", async ({ page }) => {
		const posts = await firstPosts(page);
		for (const p of ["/posts", ...posts]) {
			const t = await textOf(page, p);
			expect(t, p).not.toMatch(/safe for expecting|safe through pregnancy/i);
			expect(t, p).not.toMatch(/first to book/i);
		}
	});

	test.fixme("/preview-index — same phrases absent (design reference, not promoted) — awaiting client (docs/content-review.md)", async ({ page }) => {
		const t = await textOf(page, "/preview-index");
		expect(t).not.toMatch(/safe for expecting|safe through pregnancy/i);
		expect(t).not.toMatch(/first to book/i);
		expect(t).not.toMatch(/first 100/i);
	});
});
