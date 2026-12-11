import { expect, test, type APIRequestContext } from "@playwright/test";

import { e2eEmail, execRetry } from "./helpers";

/**
 * Waitlist API (B03). Rate limit: production is 5 signups / 10 min / IP. The
 * preview server passes a client-supplied CF-Connecting-IP through, so every
 * test uses its own IP and the limit is never weakened.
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

/** Not a browser, so no real Turnstile token is earned: the local test secret
 *  accepts any token (same as admin.spec / recruit-apply.spec). */
const HUMAN = { "cf-turnstile-response": "e2e-placeholder" };

async function join(
	request: APIRequestContext,
	data: Record<string, unknown>,
	ip = uniqueIp(),
) {
	const res = await request.post("/api/waitlist", {
		data: { ...HUMAN, ...data },
		headers: { "CF-Connecting-IP": ip },
	});
	return { res, body: await res.json() };
}

test("GET / keeps the query on its 302 to /coming-soon", async ({ request }) => {
	const res = await request.get("/?utm_source=ig&utm_campaign=bio", { maxRedirects: 0 });
	expect(res.status()).toBe(302);
	expect(res.headers().location).toBe("/coming-soon?utm_source=ig&utm_campaign=bio");
});

test("JSON signup stores first-touch attribution; a second signup changes nothing", async ({ request }) => {
	const email = e2eEmail();
	const first = await join(request, { email, utm_source: "ig", utm_campaign: "bio", landing_path: "/coming-soon" });
	expect(first.body.ok).toBe(true);
	expect(first.body.alreadyJoined).toBe(false);
	expect(dbRow(email).utm_source).toBe("ig");
	expect(dbRow(email).utm_campaign).toBe("bio");

	const again = await join(request, { email, utm_source: "tiktok", utm_campaign: "other" });
	expect(again.body.alreadyJoined).toBe(true);
	expect(dbRow(email).utm_source).toBe("ig");
	expect(dbRow(email).utm_campaign).toBe("bio");
});

test("JS-off form signup stores utm_source and sets cv_wl on the 303, not in the URL", async ({ request }) => {
	const email = e2eEmail();
	const res = await request.post("/api/waitlist", {
		form: { ...HUMAN, email, utm_source: "ig", utm_campaign: "bio" },
		headers: { "CF-Connecting-IP": uniqueIp(), referer: "http://localhost:8788/coming-soon" },
		maxRedirects: 0,
	});
	expect(res.status()).toBe(303);
	const location = res.headers().location;
	expect(location).toContain("waitlist=ok");
	expect(location).not.toContain(encodeURIComponent(email));
	expect(location).not.toContain("e2e");
	const cookie = res.headers()["set-cookie"] ?? "";
	expect(cookie).toMatch(/^cv_wl=[A-Za-z0-9_-]{32};/);
	expect(cookie).toMatch(/HttpOnly/);
	expect(cookie).toMatch(/Secure/);
	expect(cookie).toMatch(/SameSite=Lax/);
	expect(cookie).toMatch(/Max-Age=1800/);
	expect(dbRow(email).utm_source).toBe("ig");
});

test("a signup via /r/CODE stores referred_by; the member's own email does not", async ({ request }) => {
	const owner = e2eEmail();
	const { body: ob } = await join(request, { email: owner });
	const code = ob.refUrl.split("/r/")[1];
	expect(code).toMatch(/^[A-Z0-9]{8}$/);

	const redirect = await request.get(`/r/${code}`, { maxRedirects: 0 });
	expect(redirect.status()).toBe(302);
	expect(redirect.headers().location).toBe(`/?ref=${code}`);
	expect(redirect.headers()["x-robots-tag"]).toContain("noindex");

	const friend = e2eEmail();
	await join(request, { email: friend, ref: code });
	expect(dbRow(friend).referred_by).toBe(code);

	// Same email through its own link: already joined, nothing credited to itself.
	const self = await join(request, { email: owner, ref: code });
	expect(self.body.alreadyJoined).toBe(true);
	expect(dbRow(owner).referred_by).toBeNull();

	// Unknown code ignored silently.
	const stray = e2eEmail();
	const r = await join(request, { email: stray, ref: "ZZZZZZZZ" });
	expect(r.body.ok).toBe(true);
	expect(dbRow(stray).referred_by).toBeNull();
});

test("/r/ with a malformed code goes to /", async ({ request }) => {
	const res = await request.get("/r/not-a-code", { maxRedirects: 0 });
	expect(res.status()).toBe(302);
	expect(res.headers().location).toBe("/");
});

test("alreadyJoined responses carry neither refUrl nor profileToken", async ({ request }) => {
	const email = e2eEmail();
	const first = await join(request, { email });
	expect(first.body.refUrl).toBeTruthy();
	expect(first.body.profileToken).toHaveLength(32);
	const again = await join(request, { email });
	expect(again.body.alreadyJoined).toBe(true);
	expect(again.body).not.toHaveProperty("refUrl");
	expect(again.body).not.toHaveProperty("profileToken");
});

test("disposable domains are rejected", async ({ request }) => {
	const { res, body } = await join(request, { email: "e2e+x@mailinator.com" });
	expect(res.status()).toBe(400);
	expect(body.errors.email).toBe("Please use a personal email address.");
});

test("profile: valid token saves; forged, missing and bad input return 400 and change nothing", async ({ request }) => {
	const email = e2eEmail();
	const { body } = await join(request, { email });
	const ip = { "CF-Connecting-IP": uniqueIp() };

	const forged = await request.post("/api/waitlist/profile", {
		data: { token: "A".repeat(32), first_name: "Eve" },
		headers: ip,
	});
	expect(forged.status()).toBe(400);
	const missing = await request.post("/api/waitlist/profile", { data: { first_name: "Eve" }, headers: ip });
	expect(missing.status()).toBe(400);
	expect(dbRow(email).first_name).toBeNull();

	const badZip = await request.post("/api/waitlist/profile", {
		data: { token: body.profileToken, postcode: "ABC" },
		headers: ip,
	});
	expect(badZip.status()).toBe(400);
	const badInterest = await request.post("/api/waitlist/profile", {
		data: { token: body.profileToken, interests: ["bogus"] },
		headers: ip,
	});
	expect(badInterest.status()).toBe(400);
	expect(dbRow(email).first_name).toBeNull();

	const ok = await request.post("/api/waitlist/profile", {
		data: { token: body.profileToken, first_name: "Ana", interests: ["nails", "skin"], postcode: "84106" },
		headers: ip,
	});
	expect(ok.status()).toBe(200);
	expect(ok.headers()["cache-control"]).toContain("no-store");
	const row = dbRow(email);
	expect(row.first_name).toBe("Ana");
	expect(JSON.parse(row.interests ?? "[]")).toEqual(["nails", "skin"]);
	expect(row.postcode).toBe("84106");
	expect(row.profile_completed_at).toBeTruthy();
});

test("profile: an expired token returns 400 and changes nothing", async ({ request }) => {
	const email = e2eEmail();
	const { body } = await join(request, { email });
	execRetry(
		`npx wrangler d1 execute curevanails --local --command "UPDATE waitlist SET profile_token_expires_at = '2000-01-01T00:00:00.000Z' WHERE email = '${email}'"`,
		{ stdio: "ignore" },
	);
	const res = await request.post("/api/waitlist/profile", {
		data: { token: body.profileToken, first_name: "Late" },
		headers: { "CF-Connecting-IP": uniqueIp() },
	});
	expect(res.status()).toBe(400);
	expect(dbRow(email).first_name).toBeNull();
});

test("profile form post reads the cv_wl cookie and 303s back with profile-ok", async ({ request }) => {
	const email = e2eEmail();
	const { body } = await join(request, { email });
	const res = await request.post("/api/waitlist/profile", {
		form: { first_name: "Cookie", postcode: "" },
		headers: {
			"CF-Connecting-IP": uniqueIp(),
			cookie: `cv_wl=${body.profileToken}`,
			referer: "http://localhost:8788/coming-soon",
		},
		maxRedirects: 0,
	});
	expect(res.status()).toBe(303);
	expect(res.headers().location).toContain("waitlist=profile-ok");
	expect(res.headers().location).toContain("#waitlist");
	expect(res.headers().location).not.toContain("Cookie");
	expect(dbRow(email).first_name).toBe("Cookie");
});
