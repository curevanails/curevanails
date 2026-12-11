# Cure Và — Product Owner review of the R1 plan (03)

Written 29 November 2026. Reviews `02-plan.md` against `01-po-brief.md`.
No application code was changed. Nothing was submitted to any form; production was read with `curl` only.

---

## 1. Verdict: APPROVED WITH CHANGES

The plan is sound: its findings are accurate (24 of 27 claims checked hold), every (A) item traces to a brief requirement, and its "unconfirmed value is absent, not placeholder" rule is the right way to ship before the client answers.

It is not executable as written by parallel agents, for five reasons. All are fixed in the build list in section 4, so no revision loop is needed.

1. **File collisions between "parallel" lanes.** `src/middleware.ts` is edited by ENG-07, 08 and 13; `coming-soon.astro` by ENG-07, 08, 09 and 11; `e2e/design.spec.ts` by ENG-05, 08, 09 and 11; `email-db.ts` by ENG-06 and 14; `index.astro` by ENG-03 and 12; `WaitlistForm.astro` by ENG-03 and 05; `admin.spec.ts` by ENG-07, 13 and 14; `worker.ts` and `playwright.config.ts` by two items each. The build list regroups the work into four waves with one owner per file per wave.
2. **The waitlist e2e suite cannot pass as specified.** `/api/waitlist` allows 5 signups per IP per 10 minutes (`waitlist.ts:123`); the planned suite makes more than that from one address.
3. **Over-scope for 15 December.** Segmented campaigns, Lighthouse CI, the weekly summary email, the founding flag and a second Playwright web server are not needed for R1.
4. **The palette is treated as an open blocker.** It is approved by the client (see section 5).
5. **Three statements would not be true or safe**: hours published in structured data for a closed studio, an interview email promising a call "within two working days", and a lazy code path that deletes production email templates on deploy.

---

## 2. Claim verification

| # | Plan claim | Verified | Evidence |
|---|---|---|---|
| 1 | `/` 302s to `/coming-soon` and drops the query string | **Y** | `src/pages/index.astro` is `Astro.redirect("/coming-soon", 302)`; `curl -I 'localhost:4321/?utm_source=instagram&ref=abc'` → `location: /coming-soon` |
| 2 | Welcome template is the old brand: "CUREVÀ", blue `#f0fbff`, DM Sans, "early-bird perk", "September 2026", "Pregnancy-safe formulas" | **Y** | `src/utils/email-db.ts:156–176` |
| 3 | Templates are seeded only on an empty table, so fixing the seed does not change production | **Y** | `seedDefaultTemplates` returns if any row exists (`email-db.ts:223–227`) |
| 4 | `tpl-opening` promises "priority booking"; `tpl-discount` an "early-bird code" | **Y** | `email-db.ts:191–209` |
| 5 | Two canonicals on every Base-layout page | **Y** | dev: `/posts` 2, `/search` 2, 404 page 2; `/coming-soon`, `/recruit`, `/getready`, `/waitlist`, `/preview-index` 1 each |
| 6 | Dev `/sitemap.xml` is EmDash's index; production serves the site's own | **Y** | dev returns `<sitemapindex>` with `sitemap-posts.xml` only; production returns `<urlset>` starting with `/coming-soon` |
| 7 | Dialog cannot be closed by Escape or backdrop, and a test pins that | **Y** | `coming-soon.astro:484–497` (`cancel` → `preventDefault`); `e2e/design.spec.ts:710` |
| 8 | Dialog's careers door goes to `/recruit/apply`; test at line 1090 pins it | **Y** | `coming-soon.astro:405`; `design.spec.ts:1091` |
| 9 | The "no page offers booking" e2e gate does not exist | **Y** | `grep -i book e2e/*.ts` → two comments in `design.spec.ts` (149, 161), no assertion |
| 10 | `cureva.co` addresses in footers and JSON-LD; the domain has a null MX | **Y** | `VersionH.astro:267–268`, `coming-soon.astro:71`; `dig MX cureva.co` → `0 .` |
| 11 | `©2027` on `/coming-soon` | **Y** | `coming-soon.astro:383` |
| 12 | "this fall" on `/getready`; "& Hosts" on `/coming-soon`; anonymous quote on `/recruit` | **Y** | `getready.astro:181`; `coming-soon.astro:376`; `recruit.astro:177` |
| 13 | `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png`, `/privacy`, `/terms` 404 | **Y** | dev: all 404; production `/privacy` 404 |
| 14 | Production `/posts`: "Journal — My Blog", "No posts yet", "Thoughts on building for the web" | **Y** | `curl https://curevanails.com/posts` |
| 15 | Production `/preview-index`: "Opening December 2026" and "Book this ritual" buttons | **Y** | 3 × "Opening December 2026", 2 × "Book this ritual" in the HTML (plan said three buttons; two strings found) |
| 16 | Production root headline "New way to experience…" | **Y** | production `<h1 class="cs-h">New way to experience nail care is…` |
| 17 | Production 404 title "Page not found — My Blog" | **Y** | `curl https://curevanails.com/nope-xyz` |
| 18 | Stone palette is a trial layer imported last by `version-h.css` | **Y** | `version-h.css:24` `@import "./palette-stone.css"; /* TRIAL … */` |
| 19 | `stone.curevanails.com` shares the production D1, R2 and KV | **Y** | `wrangler.stone.jsonc` binds `curevanails` D1 `fcc8f06b…` and says so in its header |
| 20 | Three unconfirmed waitlist offers on three pages | **Y** | `coming-soon.astro:351,355`; `getready.astro:28–31,111`; `waitlist.astro:27–30,90`; `preview-index.astro:87–90,212`; `WaitlistForm.astro:28` default |
| 21 | Booking language on `/preview-index` ("booking opens to the waitlist first", "The waitlist books first") and a Journal excerpt "first to book" | **Y** | `preview-index.astro:213,368,475`; dev `/posts` HTML |
| 22 | JSON-LD has `foundingDate` = opening date, the bouncing email, opening hours | **Y** | dev `/coming-soon`: `"foundingDate":"2027-03-15"`, `"email":"hello@cureva.co"`, `openingHoursSpecification` |
| 23 | SPF is `include:amazonses.com` only; DMARC `p=quarantine` reporting to `onsecureserver.net`; MX on Cloudflare routing | **Y** | `dig TXT curevanails.com`, `_dmarc`, `MX` |
| 24 | `scripts/cms-cleanup.sql` exists for the release checklist | **Y** | `ls scripts/` |
| 25 | "The repo is not a git repository in this workspace" (risk 2) | **N** | It is: branch `trial/palette-stone`, HEAD `0639d88`, with 13+ modified files uncommitted. This matters — see question 1 |
| 26 | `email_campaigns.audience` needs a new lazy column (ENG-18) | **N** | `campaigns.ts:22,36,85` already reads an `audience` column |
| 27 | Hooks to keep, admin gate list, `PAGES` array, `listUnwelcomedSubscribers`, `design/version-h/email/` palette | **Y** | `WaitlistForm.astro` header comment; `admin.spec.ts:98`; `design.spec.ts:27–36`; `waitlist-db.ts:147`; `design/version-h/email/README.md` |

Not checked: the real-device findings (A8, A9), Turnstile console noise on production, the `/posts` tap-target measurements, and whether Cloudflare overwrites `CF-Connecting-IP` under `astro preview`.

Found during verification, not in the plan:

- The working tree has uncommitted changes to 13+ files on `trial/palette-stone`. Parallel lanes need a committed baseline.
- `~/Library/Caches/ms-playwright/` contains `webkit-2248` next to `chromium-1208`. WebKit may already be usable with Playwright 1.60; run `npx playwright test --project=webkit-design --list` before assuming it is missing.
- `design/version-h/email/email-base.html` and its README already define the email structure and hex palette. ENG-06 should build on them, not invent a layout.

---

## 3. Decision on each (A) item

| Plan item | Decision | Change required / reason |
|---|---|---|
| **ENG-01** studio + offer config | **Approve with changes** | Add `ENABLED.journal` (M7: hide the Journal if fewer than three approved posts) and a `CLAIMS` map (see B01) so each unconfirmed line is one boolean. Read flags with the existing Worker-var helper pattern. |
| **ENG-02** waitlist schema v2 | **Approve with changes** | Drop the `founding` column (offer unconfirmed, flag deferred). Replace single-use `profile_token` with a token that expires 30 minutes after signup (`profile_token_expires_at`), so the JS-off success page can still show the share link after the profile is saved. Extend `listUnwelcomedSubscribers` here, since this lane owns `waitlist-db.ts`. |
| **ENG-03** attribution + root redirect | **Approve with changes** | Split by file: the API half merges into the waitlist-API item (B03); the hidden inputs go to the form item (B13). Sanitiser lives in `src/utils/attribution.ts`, created in wave 0. |
| **ENG-04** referral + profile endpoints | **Approve with changes** | Token change above. Add a rate-limit path that lets the e2e suite run (B03). Any response that depends on the `cv_wl` cookie must be `Cache-Control: private, no-store`. Share text never contains the referrer's name or email. `/r/<code>` is disallowed in `robots.txt`. |
| **ENG-05** success state | **Approve with changes** | Moves to wave 2 (needs B03's real responses). Its tests go in a new spec file, not `design.spec.ts`. |
| **ENG-06** welcome email | **Approve with changes** | Use the **Stone** hexes and the structure of `design/version-h/email/email-base.html`. `sendWaitlistWelcome` keeps its signature and reads `ref_code` / `first_name` from the row itself, so the API lane is not coupled. The lazy upgrade may only **replace** the old seeded `tpl-welcome` / `tpl-recruit-ack` bodies; **deleting `tpl-opening` / `tpl-discount` happens only in the SQL script the owner runs**. Recruit-ack says no number of days until the client gives one. |
| **ENG-07** first-party analytics | **Approve with changes** | Lawful and cookieless as designed; add: skip recording when `Sec-GPC: 1` or `DNT: 1`; store the path without its query string; in production with no `ANALYTICS_SALT`, record nothing rather than fall back to a constant. Replace the `x-e2e` header (it would be sent to Google Fonts and Turnstile too) with a user-agent suffix. Drop server-side `waitlist_submit` / `apply_submit` event rows — the admin view counts signups and applications from their own tables. This lane becomes the only owner of `src/middleware.ts`. |
| **ENG-08** head and chrome | **Approve with changes** | The sitemap rename and rewrite move to the middleware owner (B07). Icons use the Stone pair (charcoal on ivory), not cream on night. Tests go in a new `e2e/seo.spec.ts`. |
| **ENG-09** structured data | **Approve with changes** | **Omit `openingHoursSpecification` until the studio is open** (brief A11: hours published for a closed studio). Component is created by the holding-page lane, its only R1 user. |
| **ENG-10** privacy and terms | **Approve** | As written, with the "Draft pending legal review" line while `STUDIO.legalName` is null. Tests in a new `e2e/legal.spec.ts`. |
| **ENG-11** holding page and dialog | **Approve with changes** | Dialog decision in section 5. Do not edit `design/version-h/PORTING.md`; the decision is recorded here and in `docs/TESTING.md`. This lane is the only wave-1 owner of `e2e/design.spec.ts`. |
| **ENG-12** homepage built dark | **Approve with changes** | No second Playwright project or web server. `/home` is directly reachable with the flag off (`noindex`, robots-disallowed, like `/preview-index`), so the normal suite tests it; the flag only switches the root, the sitemap and the legacy-page redirects. |
| **ENG-13** admin launch view | **Approve with changes** | R1 keeps the columns, filters, referral counts and CSV (required by M10 and M11). **Defer** the weekly summary email and the founding flag (S8, offer unconfirmed). No change to `worker.ts`. |
| **ENG-14** interview email | **Approve with changes** | Remove "we'll call you … within two working days" — nobody has committed to it. Copy: "We'd like to meet you. We'll be in touch by phone or email to find a time." Its test goes in a new spec file. |
| **ENG-15** recruit attribution | **Approve with changes** | Drop "admin recruit list shows the channel" (file belongs to the email lane this wave; the analytics page shows applications by channel). The anonymous quote is hidden by `CLAIMS.anonQuote`. |
| **ENG-16** truth gates | **Approve with changes** | Runs in the last wave so it sees the finished site. No `x-e2e` header. |
| **ENG-17** a11y + performance budgets | **Approve with changes** | Keep the axe and keyboard specs. **Defer Lighthouse CI** (`@lhci/cli`, `lighthouserc.json`, `scripts/lighthouse.mjs`): the parent runs the performance audit by hand for R1. |
| **ENG-18** segmented campaigns | **Defer to January** | It serves S1 (a SHOULD) and no nurture copy is approved. No marketing campaign may be sent anyway until a postal address exists (BLK-13). |

**New items I require**

| New | Why |
|---|---|
| **B15** — unconfirmed offers off `/getready` and `/waitlist` | M1 and M5: with the homepage flag off, both pages stay live with the "first 100" list, "priority booking", and "this fall". The plan left them for BLK-01; that ships three offers on 15 December. Needs the user's go-ahead (question 3). |
| **B07** — `no-store` for signup-result pages | The share link and profile form are per-person; they must never be cached or shown to someone else. |
| Rate-limit path for tests (inside B03) | Without it the waitlist suite fails on its sixth signup. |
| `ENABLED.journal` (inside B01, B07, B08) | M7 AC: hide the Journal from navigation and the sitemap if production has fewer than three approved posts. |

**(B) items** — each has a safe prepare-now path (value absent until answered). Changes: BLK-14 is closed (section 5). BLK-01's "remaining places" counter, BLK-08's `PHOTO_CAPTIONS` map, BLK-10's "The job" section and BLK-16's membership rules component are **not built now** — build each when its answer arrives; nothing renders without the answer anyway.

**(C) items** — correct. Additions: OPS-03 must finish before the first deploy that sends the new welcome email; OPS-06 needs the user's choice (question 6); the stone Worker is deleted only after main ships the Stone palette (the client is still reviewing on it). All production deploys, secrets and D1 scripts are the owner's to run or approve.

---

## 4. APPROVED BUILD LIST

17 items, 13 lanes, 4 waves. Lanes inside a wave share no files. A lane edits **only** the files it owns.

### Rules for every lane

1. **Design system.** Never edit anything under `design/version-h/`. Page and component CSS uses `hsl(var(--token))` only — no hex, `rgb()`, `color-mix()` or alias such as `var(--sage)`. Every new block works on both grounds (`:root` and `.on-light`). Motion is transform and opacity only. A page opening on paper needs `nav="paper"` and `.sec--first`. Keep every `<noscript>` block. HTML email and icon files are the only places a hex may appear.
2. **JavaScript off works.** Every form posts to a real endpoint and gets a server-rendered result.
3. **Keep the e2e hooks:** `.js-waitlist`, `[data-wl-email]`, `.js-wl-msg`, `.js-wl-success`, `.js-wl-success-text`, `.err`, `data-wl-source`, the `.js-*` hooks on `/recruit/apply`, `data-name` groups, `#ask`, `[data-go]`.
4. **No booking.** No call to action, structured data or copy offers booking.
5. **Say only what is true.** A `null` config value or a `false` claim renders nothing — never placeholder text.
6. **No new external request** and no new cookie except `cv_wl` (B03).
7. **Three Workers.** Anything new must behave on `curevanails`, `getready` and `admin`. No edits to `wrangler*.jsonc`; list any var or secret you need in your hand-off.
8. **No docs, no `package.json`, no `playwright.config.ts`, no `AGENTS.md`** outside the lane that owns them. Put doc notes in your hand-off; wave 3 writes the docs.
9. **Tests go in the spec file your lane owns.** Test signups use `e2eEmail()` from `e2e/helpers.ts` (wave 0).
10. **No production action.** No `--remote`, no deploy, no secret. Prepare scripts; the owner runs them.
11. **Building and testing in parallel.** Lanes sharing one working tree must not run `pnpm build` or `pnpm test:e2e` (half-finished neighbours break it, and the port and local D1 are shared); the parent runs the gates at the end of each wave. A lane in its own git worktree may run them with its own `E2E_PORT`.

### Wave 0 — one lane, before anything else

**B01 · Studio facts, offer and flags in one place**
Files: `src/data/studio.ts` (new), `src/data/offer.ts` (new).
- `STUDIO`: name "Cure Và", `legalName: null`, phone (`+18014253581`, "+1 801 425 3581"), `email: { hello: null, careers: null }`, address (venue "Legacy Village", `street`, `suite`, `postalCode` null; locality "Salt Lake City", neighbourhood "Sugar House", region "UT", country "US"), `geo`, `mapsUrl`, `parking`, `entrance` null, hours Mon–Sat 09:00–19:00, `socials` all null, `gbpUrl: null`, `postalAddressForEmail: null`. Helpers `studioAddressLines()`, `studioSameAs()`, `studioEmail(kind)`.
- `OFFER`: `waitlistPromise: null`, `benefits: null`, `finePrint: "No spam. Opening news only, and one-click unsubscribe from any email."`, `foundingCap: null`, `referralReward: null`, `bookingOpensDate: null`.
- `CLAIMS` (all `false`): `hostsRole`, `anonQuote`, `interviewSeason`, `giftsAndSurprises`. Each `false` hides its line.
- `ENABLED`: `referral` (default true), `profileStep` (true), `homeAsRoot` (false), `journal` (true), from Worker vars `FEATURE_REFERRAL`, `FEATURE_PROFILE_STEP`, `HOME_MODE=home`, `FEATURE_JOURNAL`, read the way `src/middleware.ts` reads vars today.
- AC: `pnpm typecheck` passes; importing either file has no side effects; each null field has a comment naming the brief question (Q1–Q14) that fills it.

**B02 · Waitlist schema v2, shared sanitiser, test plumbing**
Files: `src/utils/waitlist-db.ts`, `src/utils/attribution.ts` (new), `scripts/waitlist-v2.sql` (new), `e2e/helpers.ts`, `e2e/global-teardown.ts`, `playwright.config.ts`.
- Lazy, idempotent columns in `ensureWaitlistSchema`: `ref_code` (unique index), `referred_by`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `referrer_host`, `landing_path`, `first_name`, `interests` (JSON array from `nails, skin, lashes, membership, expecting, gifting`), `postcode`, `profile_token`, `profile_token_expires_at`, `profile_completed_at`. Back-fill `ref_code` for existing rows (8 characters, no look-alikes). Export `INTERESTS` with labels, `newRefCode()`, `countReferrals()`. `listUnwelcomedSubscribers` also returns `ref_code` and `first_name`.
- `scripts/waitlist-v2.sql`: the same columns and indexes for the remote database, with a header saying it is run once by the owner.
- `attribution.ts`: `cleanAttr(value)` (trim, 80 characters, `[A-Za-z0-9._-]` only) and `readAttribution(source)` returning the UTM fields, `ref`, `landing_path`, `referrer_host` (host only, never our own origin).
- Tests: `e2eEmail()` returning `e2e+<uuid>@example.test`; teardown deletes `waitlist` rows `WHERE email LIKE 'e2e+%@example.test'`; both Playwright projects append ` CureVaE2E` to their user agent.
- AC: on a pre-change local database the first call adds every column and leaves no row with a null `ref_code`; a duplicate `ref_code` is rejected; `cleanAttr("<script>x")` returns `scriptx`; the existing suite still passes.

### Wave 1 — eight parallel lanes

**B03 · Waitlist API: attribution, referral, profile, root redirect** (lane W1-A)
Files: `src/pages/api/waitlist.ts`, `src/pages/api/waitlist/profile.ts` (new), `src/pages/r/[code].ts` (new), `src/utils/disposable-domains.ts` (new), `src/pages/index.astro`, `e2e/waitlist-api.spec.ts` (new).
- `index.astro`: redirect to `/coming-soon` with `Astro.url.search` preserved.
- `/api/waitlist` accepts the attribution fields from JSON or form, cleans them with `attribution.ts`, and stores them on insert only (first touch wins).
- New insert: generate `ref_code` and a 32-character `profile_token` expiring in 30 minutes. `ref` matching another member → `referred_by`; self-referral and unknown codes are ignored silently. More than 20 credited referrals per code per day: the signup succeeds, `referred_by` stays empty. About 50 disposable domains are rejected with "Please use a personal email address."
- JSON response: `{ ok, alreadyJoined, refUrl?, profileToken? }` — the last two for a new signup only, `refUrl` only when `ENABLED.referral`. Form posts get the token in a `cv_wl` cookie (`HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1800`) on the 303, never in the URL.
- `/api/waitlist/profile` (POST, JSON or form): token from body or cookie; `first_name` (≤ 60), `interests[]` (enum), `postcode` (5 digits or empty); updates the row and stamps `profile_completed_at`. Form posts 303 back with `?waitlist=profile-ok#waitlist`. Rate-limited. 404 when `ENABLED.profileStep` is off.
- `/r/[code]`: 302 to `/?ref=<code>` for a well-formed code, to `/` otherwise; `X-Robots-Tag: noindex`.
- Rate limit for tests: production stays 5 per 10 minutes per IP. Make the suite runnable without weakening that — either unique `CF-Connecting-IP` per test if the preview server passes it through, or a Worker var (`WAITLIST_RL_MAX`) that appears in no `wrangler*.jsonc`. Say which in the hand-off.
- AC: `GET /?utm_source=ig&utm_campaign=bio` → 302 with the query kept; JS-on and JS-off signups from that URL both store `utm_source='ig'`; a second signup with other UTMs changes nothing; a signup via `/r/CODE` stores `referred_by=CODE`; the same email through its own link does not; `alreadyJoined` responses contain neither `refUrl` nor `profileToken`; a forged, missing or expired token returns 400 and changes nothing; no email address or name appears in any URL.
- Tests: one per AC line.

**B04 · Welcome and thank-you emails in the current brand** (lane W1-B)
Files: `src/utils/email-db.ts`, `src/utils/waitlist-emails.ts`, `src/utils/recruit-emails.ts`, `scripts/email-templates-r1.sql` (new), `e2e/mail/templates.spec.ts`.
- `tpl-welcome` rebuilt on `design/version-h/email/email-base.html`, with the Stone hexes: ground `#E3DACA`, card `#F1ECE2`, text `#2D2D2D`, secondary `#58564F`, accent `#555E4B`, rule `#CFC4B1`; Georgia and Arial fallbacks. Subject "You're on the Cure Và list". Body, confirmed facts only: what Cure Và is; four services from $55 (from `src/data/menu.ts`); "We open on 15 March 2027 at Legacy Village, Sugar House."; "We'll write when booking opens to the waitlist, before it opens to everyone. Nothing to do until then."; the share link when `ref_url` is set; the offer line only when `OFFER.waitlistPromise` is set; postal address only when set; unsubscribe.
- `sendWaitlistWelcome` keeps its signature and reads `ref_code` and `first_name` from the row.
- `tpl-recruit-ack` in the same style: "We read every application. We'll reply as soon as interviews are scheduled."
- Remove `tpl-opening` and `tpl-discount` from the seed.
- `upgradeKnownTemplates(db)`, once per isolate from `ensureEmailSchema`: replace the body of `tpl-welcome` and `tpl-recruit-ack` only where the stored HTML still contains `September 2026` or `#f0fbff`. **It deletes nothing.**
- `scripts/email-templates-r1.sql`: the same two updates, plus the guarded delete of the two retired templates (only if unedited and not used by a scheduled or sending campaign).
- AC: the rendered welcome contains "15 March 2027", "Cure Và" and an unsubscribe link, and none of `September 2026`, `early-bird`, `CUREVÀ`, `CureVà`, `pregnancy-safe`, `priority`; with `ref_url` it contains the link in HTML and plain text; a database holding the old seed is upgraded by one call; an operator-edited welcome is untouched.
- Tests: "welcome template is current"; "an edited welcome is not overwritten".

**B05 · Interview email on status change** (lane W1-B, after B04)
Files: `src/utils/email-db.ts`, `src/utils/recruit-emails.ts`, `src/pages/admin/update.ts`, `src/pages/admin/recruit.astro`, `e2e/admin-interview.spec.ts` (new).
- System template `tpl-recruit-interview`: "We'd like to meet you. We'll be in touch by phone or email to find a time." A "Send interview email" checkbox beside the status select, on by default. One send per candidate (`interview_email_sent_at`, lazy column); logged in `email_logs`.
- AC: moving to "interview" sends exactly one email; a second toggle sends none; unchecked sends none; a candidate with no email saves the status and the page says why nothing was sent.

**B06 · First-party analytics** (lane W1-C)
Files: `src/utils/analytics.ts` (new), `src/pages/api/event.ts` (new), `public/js/track.js` (new), `src/pages/admin/analytics.astro` (new), `scripts/analytics.sql` (new), `src/utils/admin-nav.ts`, `src/worker.ts`, `src/middleware.ts`, `e2e/analytics.spec.ts` (new).
- Table `analytics_events (id, ts, day, kind, name, path, ref_host, utm_source, utm_medium, utm_campaign, visitor, meta)`, index on `(day, kind)`; created lazily and in the SQL file.
- Page views recorded in middleware for successful public `GET` HTML documents (and 404s, as name `404`). Excluded: `/admin*`, `/mail*`, `/notify*`, `/api/*`, `/_emdash/*`, `/unsubscribe/*`, `/r/*`, assets, prefetches, bot user agents (including `HeadlessChrome` and `CureVaE2E`), and any request with `Sec-GPC: 1` or `DNT: 1`. Written through the adapter's `waitUntil`; never delays or breaks a response.
- `path` is stored without its query string. `visitor` is the first 16 hex characters of SHA-256(day + IP + user agent + `ANALYTICS_SALT`); the raw IP and user agent are never stored; no cookie. Dev uses a constant salt; **production with no salt records nothing**.
- `/js/track.js` (under 1 KB): clicks on `[data-ev]` and form custom events → `sendBeacon('/api/event')`. Allowed names: `waitlist_submit`, `referral_share`, `profile_saved`, `profile_skipped`, `apply_start`, `apply_section`, `apply_submit`. Unknown name → 400; over 60 a minute per IP → 429.
- Rows older than 400 days are deleted by the admin cron (`worker.ts`, one line).
- `/admin/analytics` (gated; add `analytics` and `waitlist.csv` to `ADMIN_PAGES`): 7 and 28 days — unique visitors, page views, top pages, top referrer hosts, by `utm_source`; signups from `waitlist`; conversion by channel; referral share; applications from `job_applications` against `apply_start`.
- AC: loading `/coming-soon?utm_source=ig` with JS off and a normal user agent inserts one page view with `utm_source='ig'` and `path='/coming-soon'`; the same request with `Sec-GPC: 1` or the e2e user agent inserts none; `/admin/analytics` redirects to login when signed out; no cookie is set; no third-party request is added.

**B07 · Sitemap in every mode, and no caching of signup results** (lane W1-C, after B06)
Files: `src/middleware.ts`, `src/pages/sitemap.xml.ts` → `src/pages/site-map.xml.ts`.
- Rewrite `/sitemap.xml` to the renamed route before EmDash routing, on all three Workers. Add `/privacy` and `/terms`. With `ENABLED.homeAsRoot` list `/` and drop `/coming-soon`, `/getready`, `/waitlist`. With `ENABLED.journal` off, omit the Journal.
- Any HTML response to a request carrying a `waitlist` query parameter or a `cv_wl` cookie gets `Cache-Control: private, no-store`.
- AC: dev and preview `/sitemap.xml` both return a `<urlset>` containing `/privacy`; the existing sitemap test passes; `/coming-soon?waitlist=ok` responds `no-store`; the `getready` and `admin` root rewrites still work.

**B08 · Head, footer and icons** (lane W1-D)
Files: `src/layouts/Base.astro`, `src/layouts/VersionH.astro`, `src/components/vh/Seo.astro`, `src/pages/404.astro`, `public/favicon.ico`, `public/favicon.svg`, `public/apple-touch-icon.png`, `public/site.webmanifest`, `public/robots.txt`, `src/styles/version-h-content.css`, `e2e/seo.spec.ts` (new).
- Exactly one canonical on every Base-layout page. The 404 page has none, has `noindex, follow`, and is titled "Page not found — Cure Và".
- Icons drawn from the existing ring-and-dot mark, charcoal `#2D2D2D` on ivory `#F1ECE2`, linked from both layouts.
- Footer contact, address and socials read `STUDIO`: a null email renders no email (phone only); socials render only when set. Add Privacy and Terms links. The Journal link follows `ENABLED.journal`.
- Both layouts load `<script src="/js/track.js" defer>`.
- `robots.txt`: add `Disallow: /r/` and `Disallow: /home`.
- Footer links and Journal tag chips have a tap area of at least 44 px.
- AC: one canonical on `/posts`, a post, `/search`; none on a 404; the three icon URLs return 200 with image types; no `cureva.co` in any rendered page that uses these layouts; `/privacy` and `/terms` linked from both footers.

**B09 · Privacy and terms** (lane W1-E)
Files: `src/pages/privacy.astro`, `src/pages/terms.astro`, `src/styles/legal.css`, `e2e/legal.spec.ts` (all new).
- `VersionH` layout, `nav="paper"`, first section `.sec .sec--first .on-light`, reading column ≤ 68ch.
- Privacy is a factual inventory of what the code does: waitlist (email; optional first name, interests, postcode; page, campaign and referral attribution; stored in Cloudflare D1; read by the owner through the admin console), referral (a random code; the referrer sees a count, never who joined), applications (contact details, licence status, résumé in R2 behind the admin gate), email (Cloudflare Email Service and Amazon SES; unsubscribe in every message; bounce and complaint suppression), analytics (no cookies; a hashed visitor id that changes daily; IP not stored; `Sec-GPC` and Do Not Track honoured), the one functional cookie (`cv_wl`, 30 minutes, after signup), Turnstile, Google Fonts, the Maps embed on `/recruit/apply`, proposed retention (marked as proposed), and how to ask for deletion (address from `STUDIO.email.hello`, else the phone).
- Terms: site use, no booking or payment on the site yet, pre-opening information may change, Utah law.
- Both show "Draft pending legal review" while `STUDIO.legalName` is null, and a "Last updated" date.
- AC: both return 200, one `h1`, one canonical, indexable; readable with JS off; no colour literal in `legal.css`; every data store named exists in the code.

**B10 · Holding page: dismissible dialog, true copy, structured data** (lane W1-F)
Files: `src/pages/coming-soon.astro`, `src/components/vh/LocalBusinessLd.astro` (new), `e2e/design.spec.ts`.
- Dialog: Escape, a click on the backdrop and a visible close button (`aria-label="Close"`, 44 px) each close it and store `guest` for the session. Focus stays inside while open and returns to the page on close. It does not open when the URL has `utm_source`, `ref` or a hash. Keep `data-nocursor`, `sessionStorage`, and the open-at-once behaviour. Replace the "REQUIRED CHOICE" comment with the new rule and "PO decision, 03-po-review.md §5".
- The careers door goes to `/recruit`.
- Copy: remove the "special gifts, offers, and little surprises" sentence (behind `CLAIMS.giftsAndSurprises`) and stop passing `fine`. The panel says "Join the waitlist and we'll tell you first when booking opens." Add one line of prices from `menu.ts`: "Manicure $55 · Pedicure, lash lift and tint, facial $85 each · Gel at no extra charge." Add a quiet link row: "Careers" → `/recruit`, and "Read the Journal" → `/posts` when `ENABLED.journal`.
- The hiring line lists roles from `src/data/roles.ts`; "Hosts" shows only when `CLAIMS.hostsRole`.
- Footer: the current year; Privacy and Terms links; icon links; contact from `STUDIO`; `<script src="/js/track.js" defer>`.
- `LocalBusinessLd.astro`: `BeautySalon` from `STUDIO` — name, url, image, telephone, address (street, postcode, geo only when set), `priceRange` from `menu.ts`, `sameAs`; **no `email` while null, no `foundingDate`, no `openingHoursSpecification`, no `ReserveAction`**.
- Tests: replace `design.spec.ts:710` with "Escape, the backdrop and the close button each dismiss it, and it stays dismissed this session"; add "no dialog for a campaign or referral arrival"; change the careers-door test to expect `/recruit`; update the LocalBusiness test to assert no `foundingDate`, no `cureva.co`, no opening hours. Every other test in the file stays and passes.
- AC: the tests above; with JS off the page is unchanged apart from the new copy; no "surprises" and no `cureva.co` in the page; no colour literal added.

**B11 · Admin waitlist view and CSV** (lane W1-G)
Files: `src/pages/admin/waitlist.astro`, `src/pages/admin/waitlist.csv.ts` (new), `e2e/admin.spec.ts`.
- Columns: joined, email, first name, interests, postcode, source, channel (`utm_source`, else referrer host, else "direct"), referred by, referrals (count), email status. Client-side filters for source, channel, interest and "has referrals", like the existing search.
- CSV of the same columns, as an attachment, behind the gate; no unsubscribe or profile tokens.
- AC: the referral count equals `SELECT COUNT(*) … WHERE referred_by = code`; filtering by "expecting" shows only those rows; the CSV has a header row and no token column; `/admin/waitlist.csv` redirects to login when signed out (add it and `/admin/analytics` to the auth-gate array).

**B12 · Application attribution and funnel events** (lane W1-H)
Files: `src/pages/api/recruit.ts`, `src/utils/recruit-db.ts`, `src/pages/recruit/apply.astro`, `src/pages/recruit.astro`, `e2e/recruit-apply.spec.ts`.
- Lazy columns `utm_source`, `utm_medium`, `utm_campaign`, `referrer_host` on `job_applications`; hidden inputs rendered server-side from the URL; cleaned with `attribution.ts`.
- `data-ev` hooks: `apply_start` on first field focus, `apply_section` as each `.ap-grp` is completed, `apply_submit`.
- Small print links to `/privacy`. "CURE VÀ" in running text becomes "Cure Và".
- `/recruit`: the anonymous quote renders only when `CLAIMS.anonQuote`. `JobPosting` keeps `validThrough`, takes its address and `sameAs` from `STUDIO`, and has no `baseSalary`.
- AC: an application from `/recruit/apply?utm_source=indeed` stores `utm_source='indeed'`; every existing test in the file passes unchanged; the small print links to `/privacy`; the quote is absent.

### Wave 2 — three parallel lanes (after wave 1 is merged and green)

**B13 · Waitlist success: share link and optional second step** (lane W2-A)
Files: `src/components/vh/WaitlistForm.astro`, `src/components/vh/ShareLink.astro` (new), `src/components/vh/ProfileStep.astro` (new), `e2e/waitlist-ui.spec.ts` (new).
- Hidden inputs for the UTM fields, `ref`, `landing` and `referrer_host`, rendered server-side; the JS path sends the same keys.
- On a new signup, inside `.js-wl-success`: "Check your inbox — your welcome email is on its way."; `ShareLink` (the link in a read-only field; Copy, SMS, WhatsApp and Email links carrying `data-ev="referral_share"` and a channel; the message contains the link only; a reward sentence only when `OFFER.referralReward` is set); `ProfileStep` (first name, interest checkboxes in a fieldset, postcode, Save, Skip).
- JS off: on `?waitlist=ok` or `profile-ok`, the server finds the member by the `cv_wl` cookie and renders the same blocks; the profile form posts to `/api/waitlist/profile`.
- `fine` defaults to `OFFER.finePrint` plus a link to `/privacy` ("How we use your email").
- AC: after a JS-on signup the panel shows the `/r/` link and the profile step, and focus moves to the panel; after a JS-off signup the redirected page shows the same; "already joined" shows only the existing message; with `FEATURE_REFERRAL=false` no link renders; saving stores the three fields and confirms; every new control is at least 44 × 44 px at 390; no colour literal in the three files; correct on both grounds; the existing "posts to the real endpoint" test passes unchanged.

**B14 · Homepage, built behind the flag** (lane W2-B)
Files: `src/data/faq.ts`, `src/data/products.ts`, `src/components/vh/Faq.astro`, `src/components/vh/Location.astro`, `src/pages/home.astro`, `src/styles/home-live.css` (all new), `src/pages/index.astro`, `e2e/home.spec.ts` (new).
- `faq.ts`: the eight M9 questions as `{ id, q, a, approved }`. Approved now: gel is available at no extra charge; booking opens to the waitlist first and we email the date. The rest `a: null`. `Faq.astro` renders approved entries as `<details>` and emits `FAQPage` data for exactly those; nothing if none.
- `Location.astro`: venue, address lines, "Get directions" (a plain link), parking and entrance — each only when set; the whole section is hidden while the street is null.
- `home.astro`: the sections of `preview-index.astro` (which stays untouched) with: the waitlist block reading `OFFER` (no "first 100"); "what we use" and "free from" chips only when `products.ts` has entries; no "2026" on the founder badge; "Book anything" → "Spend it on anything"; "The waitlist books first" → "The waitlist hears first"; "booking opens to the waitlist first" may stay. The form is above the fold and again after the menu. Adds `<Faq/>`, `<Location/>`, `<LocalBusinessLd/>`. `noindex` while the flag is off, indexable with canonical `/` when on.
- `index.astro`: with `ENABLED.homeAsRoot`, `/` serves the home and `/home` 301s to `/`; otherwise today's redirect, query preserved.
- AC, tested on `/home` with the flag off: 200, one `h1`, the form within the first 844 px at 390, the menu with prices, no text matching `/book (now|this|a)|first 100|free from|safe in pregnancy/i`, `FAQPage` data only for approved entries, no horizontal overflow at 390, works with JS off, no colour literal in `home-live.css`. With the flag off, `/` behaves exactly as before.

**B15 · One offer on the legacy waitlist pages** (lane W2-C) — **needs the user's yes to question 3**
Files: `src/pages/getready.astro`, `src/pages/waitlist.astro`.
- The "first 100 subscribers will receive" lists render only when `OFFER.benefits` is set; stop passing `fine`. "…when interview scheduling begins this fall" becomes "…when interview scheduling begins" unless `CLAIMS.interviewSeason`. With `ENABLED.homeAsRoot` both pages 301 to `/` on the main Worker; the `getready` Worker's root is unchanged.
- AC: neither page contains "first 100", "priority booking", "Founding Member" or "this fall"; both forms still submit with JS on and off; the existing design tests for both pages pass.

### Wave 3 — one lane

**B16 · Truth gates** (lane W3)
Files: `e2e/truth.spec.ts` (new).
- For `/`, every `PAGES` path, `/privacy`, `/terms`, `/home`, `/preview-index` and the first two posts, at 390 and 1440:
  - No booking: no link or button whose name matches `/\bbook(ing)?\b/i`; no `ReserveAction`; no `mangomint` in the HTML.
  - Hard banned phrases: `cureva.co`, `September 2026`, `December 2026`, `My Blog`, `Thoughts on building for the web`, and on code-owned pages other than `/preview-index`: `first 100`, `surprises`, `this fall`, `Hosts`, `10% off`.
  - Pending (`test.fixme`, each naming its blocker): `safe for expecting|safe through pregnancy` and `first to book` in Journal content; the same phrases on `/preview-index`.
  - Requests: own origin, `fonts.googleapis.com`, `fonts.gstatic.com`, `challenges.cloudflare.com` on form pages, Google Maps hosts on `/recruit/apply` only.
  - Console: no errors, except a commented allow-list for Turnstile's own probes.
  - Every form has a link to `/privacy`.
- AC: the hard set passes on the wave-2 build; the pending list is visible in the report.

**B17 · Accessibility spec, shared-test updates, docs** (lane W3, after B16)
Files: `e2e/a11y.spec.ts` (new), `e2e/design.spec.ts`, `package.json` (dev dependency `@axe-core/playwright` only), `docs/TESTING.md`, `docs/ADMIN.md`, `docs/RECRUIT.md`, `docs/ARCHITECTURE.md`, `docs/mail/`, `AGENTS.md`.
- axe (`wcag2a`, `wcag2aa`, `wcag21aa`) on every public page at 390 and 1440, with the dialog open, and on the waitlist success state. Keyboard-only completion of the waitlist form and of `/recruit/apply`. A reduced-motion check on the dialog and the success panel.
- `design.spec.ts`: add `/privacy`, `/terms` and `/home` to `PAGES`.
- Docs: record what each lane handed off — the new tables and columns, vars and secrets (`ANALYTICS_SALT`, `HOME_MODE`, `FEATURE_*`), the analytics page, the dialog decision, how to promote a pending truth gate, and the corrected statement that the no-booking gate now exists.
- AC: zero axe violations, or each one listed with the file and lane that owns the fix; `pnpm build`, `pnpm typecheck`, `pnpm test:e2e` and `pnpm test:e2e:mail` pass.

### Parent verification after each wave

`pnpm build` · `pnpm typecheck` · `pnpm test:e2e` (Chromium; WebKit once confirmed available) · `pnpm test:e2e:mail` after waves 1 and 3 · after wave 2, a UI/UX audit of `/coming-soon`, the success state, `/home`, `/privacy`, `/recruit` at 390 and 1440 · after wave 3, a manual mobile performance audit of `/coming-soon`, `/home`, `/recruit`, `/recruit/apply` against the brief's M21 budget.

---

## 5. Product Owner decisions

**The first-visit dialog is dismissible in R1.** M19 stands. Non-dismissibility was an earlier design choice pinned by a test, not something the client asked for; on a phone arriving from Instagram it is a gate in front of the only page we have. Escape, the backdrop and a close button all close it, a dismissal counts as "guest" for the session, and it does not open for campaign, referral or hash arrivals. The test at `design.spec.ts:710` is replaced, not deleted (B10). If the client later asks for a forced choice, that is a one-line revert plus the old test.

**R1 ships with the Stone palette as the layer it is today; the upstream port is not a release gate.** The client has provisionally approved it. `src/styles/palette-stone.css` is a token layer loaded last — it does not edit `design/version-h/`, so the design-system rule holds. Conditions: the B17 axe run passes contrast on both Stone grounds; emails and icons use the Stone hexes (B04, B08); the "TRIAL" comment in `version-h.css` changes to "approved by client, pending port to cureva-ui" (wave 3 may make that one-line comment edit). Porting the tokens into `cureva-ui`, re-copying, and deleting the layer is an engineering task for after 15 December. The `curevanails-stone` Worker is deleted by the owner once main serves Stone. BLK-14 is closed.

**Structured data says nothing about hours until the studio is open.** Hours stay in `STUDIO` for the Google profile and return to the markup at R3.

**No lazy deletes in production.** Code may add columns and replace the two stale seeded email bodies when it first runs; every delete and the CMS cleanup run only from scripts the owner executes.

**Analytics is first-party, cookieless, and honours Global Privacy Control.** No banner. The privacy page describes it. If the salt secret is missing in production it records nothing.

**Referral links carry a random code and nothing else.** The friend never sees who referred them beyond what the referrer wrote in their own message; the referrer sees a count only in admin, never names. No reward is mentioned until the client confirms one.

**Deferred out of R1:** segmented campaigns and the nurture sequence (January), weekly summary email, founding flag, Lighthouse CI, the remaining-places counter, the "The job" section, photo caption map, membership rules page. No marketing campaign is sent until a postal address is on file.

**`/preview-index` is left alone in R1.** It stays `noindex` and robots-blocked as the design reference; its unconfirmed copy is tracked as pending in the truth gate. When the homepage is promoted it becomes a 301 to `/`.

---

## 6. Needed from you

**Before engineering starts**

1. The working tree on `trial/palette-stone` has uncommitted changes in 13+ files. May I have them committed as the baseline, and is this branch the one R1 releases from?
2. WebKit appears to be in the Playwright cache (`webkit-2248`). Should the parent try it, and install it if it does not match?

**Decisions that shape the build**

3. May we take the unconfirmed promises off the live pages now — the "first 100" benefit lists, "gifts and surprises", "this fall", "Hosts", the anonymous quote — each restorable with one flag when the client confirms? (Default in the build list: yes. The client had asked to review before changes.)
4. Homepage: has the client agreed that the full page (prices, founder, membership) replaces the holding page as the front door? If yes, we flip `HOME_MODE=home` at release; if not, R1 ships the improved holding page.
5. Journal on production (0 posts today): import the dev posts after the pregnancy-wording edits, or hide the Journal for R1?

**Client facts — each ships absent until answered**

6. Which inboxes should `hello@` and `careers@curevanails.com` deliver to? (Until then the footer shows the phone only.)
7. Street address, suite, entrance and parking for Legacy Village; legal business name and mailing address.
8. Is there a referral reward, and what does a waitlist member get?
9. Instagram handle; who owns the Google Business Profile account (it should be created this week).

**Owner-run actions at release**

10. Do you approve, when the gates are green: a production D1 backup, then `cms-cleanup.sql`, `waitlist-v2.sql`, `analytics.sql`, `email-templates-r1.sql`; setting the `ANALYTICS_SALT` secret on all three Workers; deploying admin, then main, then getready; and deleting the `curevanails-stone` Worker afterwards?
11. Before that deploy, can the SPF record be extended for Cloudflare Email Service and a test welcome sent to Gmail, iCloud and Outlook inboxes you control?
