# Cure Và — Experience findings and R1 development plan (02)

Written 29 November 2026 from the product owner's brief (`01-po-brief.md`).
No code was changed and no form was submitted on any site to produce it.
Requirement ids (M1–M22, S1–S10, C1–C8, B1–B6, A1–A11, Q1–Q22) refer to the brief: `A`-numbers in the
brief are its defect table (4.2 A); this plan's own work items are prefixed **ENG-**, **BLK-** and **OPS-**
so the two never collide.

Evidence: Playwright (headless Chromium) at 390 × 844 and 1440 × 900, dev `http://localhost:4321`
and production `https://curevanails.com` (read only). Screenshots live in
`/private/tmp/claude-501/-Users-sonnynguyen-Documents-SpaceShip-Clients-CureVa-curevanails-space/979e4f2e-c999-4141-a155-ab20165ce466/scratchpad/opus/shots/`
(abbreviated below as `shots/`; the scratchpad can be cleared by a reboot, so re-run
`scratchpad/opus/walk.mjs` / `guest.mjs` to regenerate them).

---

## 1. Experience findings

### 1a. Maya, 31, expecting — Instagram link → root, "is it safe, when does it open?"

| # | Moment | Evidence |
|---|---|---|
| 1 | **Before she sees a single word about the studio, a full-screen modal asks "What brings you to Cure Và?"** It cannot be closed with Escape or the backdrop (deliberate — `coming-soon.astro` "THIS DIALOG IS A REQUIRED CHOICE", and an e2e test pins it). From an Instagram post she already knows she is a guest; this is a toll gate. Brief M19 asks for Escape and backdrop dismissal — the code and test do the opposite. | `shots/dev__390_fold.png`, `shots/prod__390_fold.png`; e2e `design.spec.ts:710` |
| 2 | After "I'm here to be a guest" the page is calm and good-looking (delight: one headline, the date "March 15, 2027 · Open day", one form). | `shots/guest_after_choice_390.png`, `shots/guest_after_choice_1440_full.png` |
| 3 | **Her question is not answerable from the root.** The page is 60 words. No link to prices, the founder, the pregnancy post, the FAQ (none exists), or even the Journal — the only links are the logo (back to itself) and "Join the founding team". | `shots/dev__390_full.png` (page is 1,338 px tall at 390) |
| 4 | The form promises "special gifts, offers, and little surprises" — unconfirmed (content-review). | same |
| 5 | Success: "You're on the list! We'll be in touch before we open." Then nothing: no next step, no share link, no "check your inbox", no idea when she'll hear. | `shots/guest_success_state_390.png` |
| 6 | **The welcome email that follows is from another brand and another year**: "CUREVÀ", blue palette, DM Sans, "premium beauty & wellness lounge", "an early-bird perk … before our **September 2026** launch", "Pregnancy-safe formulas". Footer has no postal address. `tpl-welcome` is only seeded on a *fresh* `email_templates` table (`seedDefaultTemplates`), so fixing the seed alone will not change production. | `src/utils/email-db.ts:149–188` |
| 7 | If she does find the Journal (only via the menu on other pages), the pregnancy post says "Our products are chosen to be **safe for expecting guests**" and "**Safe through pregnancy** is not a feature" — exactly the medical-sounding claim the brief says loses her (G2) and must not be made. Excerpt: "Expecting guests ask us more questions than anyone" — the studio has no guests. No waitlist form at the end of the post. | `shots/dev_posts_nail-care-during-pregnancy_1440_full.png` |
| 8 | JS off: the page and the form still work (delight; it 303s back with `?waitlist=ok`). | `shots/jsoff_coming-soon_390.png` |
| 9 | Instagram links often carry `?utm_…` — **`/` 302s to `/coming-soon` and drops the query string**, so every campaign tag (and any future `?ref=`) is lost before the page renders. Verified: `GET /?utm_source=instagram&ref=abc` → `location: /coming-soon`. | `src/pages/index.astro` |

**Verdict:** she would probably join on the strength of the look and the date, but leaves without the safety answer she came for and gets an off-brand email. Conversion leak + trust leak.

### 1b. Priya, 38, clean-beauty comparer — prices, membership value, location, parking, "waterless"

| # | Moment | Evidence |
|---|---|---|
| 1 | Prices exist and are good (Manicure $55 with gel at no charge, Duets/Trios, three tiers) — **but only on `/preview-index`, which is `noindex`, robots-blocked and linked from nowhere.** From the root, the menu is unreachable. | `shots/dev_preview-index_390_full.png` (16,616 px tall at 390) |
| 2 | Membership: "Every dollar you pay becomes credit you spend… never expires while active" — no worked example, no rollover/cancel/pause rules (S2, Q16). Step 3 of "how it works" is titled "**Book anything**"; the menu intro says "booking opens to the waitlist first"; the closing strip "The waitlist books first" — booking language before booking exists. | dev `/preview-index` text |
| 3 | "Waterless" is explained in one card ("cleaner, more hygienic, and better for the nail over time. Colour holds longer…") — an unconfirmed health claim (content-review). No answer to "does colour last without soaking / is gel available" in a findable place (gel is mentioned inside the manicure description only). | same |
| 4 | **Location = "Legacy Village, Sugar House, UT"** everywhere. No street, suite, map link, parking or entrance. Legacy Village is a senior-living community; she will not find the door. | every footer |
| 5 | Contact: `hello@cureva.co` — the `cureva.co` domain publishes a null MX (`0 .`), so mail is refused outright. | `dig MX cureva.co`; `src/layouts/VersionH.astro:267`, `coming-soon.astro:71` |
| 6 | "What we use" chips and 16 "free from" chips — unconfirmed product claims; the kind of thing she checks. | content-review |
| 7 | No reviews, no Google listing, no Instagram link anywhere (socials hidden because they were `#`). | — |
| 8 | Delight: the menu presentation is clear, prices are at market, the reclined multi-service story is distinctive. | `shots/dev_preview-index_1440_full.png` |

**Verdict:** the content that would win her exists but is hidden; what is visible cannot be compared with her salon.

### 1c. Linh, 27, licensed nail tech — pay, schedule, training, apply

| # | Moment | Evidence |
|---|---|---|
| 1 | `/recruit` is warm and well made: founder's story, four role chips, "Apply now" above the fold. | `shots/dev_recruit_390_fold.png` |
| 2 | **No pay model, no hours, no benefits, no interview or start dates.** "Training" card says only "You'll receive training in the unique techniques…" — paid? how long? | dev `/recruit` |
| 3 | Anonymous quote "I've worked in salons for twelve years…" — "A founding nail artist". Reads as invented (content-review). | `recruit.astro:177` |
| 4 | `/getready` tells her "we'll personally reach out when interview scheduling begins **this fall**" — it is the end of November. `/coming-soon` says "Nail Technicians, Estheticians **& Hosts**" — hosts are not a listed role. | `getready.astro:181`, `coming-soon.astro:376` |
| 5 | Apply form (delight): one screen-ish on a phone, 13 fields, résumé optional, Instagram link accepted, works with JS off, inline validation. | `shots/dev_recruit_apply_390_full.png` |
| 6 | Small print "Your data is securely processed" links nowhere (no `/privacy`). Footer `careers@cureva.co` bounces. Brand written "CURE VÀ" in the form, "Cure Và" elsewhere. | apply page |
| 7 | The dialog's "join the team" door goes straight to `/recruit/apply`, skipping the page that explains the job. | `coming-soon.astro` `data-go="careers"` |
| 8 | After applying, the thank-you email (`tpl-recruit-ack`) is in the old blue "CureVà" style and says "reach out to you soon" — no timeframe. No email exists for moving a candidate to "interview". | `email-db.ts` SYSTEM_TEMPLATES |

**Verdict:** she can apply in five minutes (good) but has no reason to prefer this job over the one she has.

### 1d. Vy (owner) — "would it embarrass me if I shared it today?"

Production is **not** the dev build, and in places it is worse:

| # | Production today | Dev today | Evidence |
|---|---|---|---|
| 1 | `/posts`: title "Journal — **My Blog**", heading "All Posts", "**0 articles** / No posts yet", footer tagline "**Thoughts on building for the web**". Indexed and in the sitemap. | "The Journal", 10 posts | `shots/prod_posts_390_fold.png` |
| 2 | `/preview-index` (public URL, noindex) still serves the old 225 KB build: "**Opening December 2026**" (wrong date), three "**Book this ritual**" buttons and a Facebook link. Anyone she sends the "real homepage" to sees a wrong date and booking buttons. | Ported page, correct date, no booking buttons | `shots/prod_preview-index_390_fold.png` |
| 3 | Root headline "**New way** to experience nail care is coming." (missing "A"). | "A new way…" | `shots/prod__390_fold.png` vs `shots/dev__390_fold.png` |
| 4 | Night/green palette. | **Ivory "Stone" palette — a trial layer** (`src/styles/palette-stone.css`, imported last by `version-h.css` with "TRIAL — remove to return to version H"). Deploying main from this working copy ships the trial palette to production. The palette is an open client decision, previewed on `stone.curevanails.com` — **which shares the production D1: a signup there is a real signup and gets the welcome email.** | `src/styles/version-h.css` |
| 5 | `/privacy`, `/terms`, `/favicon.ico` 404 (404 page titled "Page not found — My Blog"). | same 404s; dev 404 page also emits a canonical to the missing URL and no `noindex` | `shots/prod_privacy_390_fold.png` |
| 6 | Turnstile is live; in headless Chromium each form page logs CSP `connect-src` violations for `data:` and a 401 from Turnstile's private-access-token probe. Probably benign (Turnstile's own probes) but it will fail a "no console errors" gate (M18) unless allow-listed or the CSP is adjusted. | Turnstile not configured in dev | walk report |
| 7 | Both: `©2027` on the root, `©2026` elsewhere; `cureva.co` everywhere; two `<link rel="canonical">` on every Base-layout page (`/posts`, posts, `/search`, 404). | | `Base.astro:200` + `EmDashHead` |
| 8 | — | Dev `/sitemap.xml` returns EmDash's `<sitemapindex>` (posts only) instead of the site's own; production serves the right one. | `curl localhost:4321/sitemap.xml` |

Not reproduced: brief A8 (500 on a resource) — no failed request on nine dev pages in headless Chromium; A9 (translucent dialog) — dialog opacity was 1 at 1.5 s at 390 and 1440. Keep both in the real-device pass (M19).

Also observed: **the e2e "no page offers booking" gate that AGENTS.md and the brief rely on does not exist** — `grep -i book e2e/*.ts` finds only comments. Booking language is on dev (`/preview-index`, a Journal excerpt "how to be first to book") and booking buttons on production `/preview-index`.

**Verdict:** today Vy should share only `/recruit/apply`. Everything else needs either a deploy of the reviewed build or a client answer.

---

## 2. R1 plan — "Trusted waitlist", live 15 December 2026

### 2.0 Ground rules for every item

- **Design system:** never edit `design/version-h/css/*` or `design/version-h/js/*`. Page/component CSS uses `hsl(var(--token))` only — no hex, rgb, `color-mix()` or brand alias. Every new section works on night and on paper (`.on-light`). Motion = transform/opacity only. A new page opening on paper needs `nav="paper"` and `.sec--first`. Inside a `<dialog>`, `data-nocursor` on an ancestor. Keep the `<noscript>` block.
  *Exception that is not an exception:* HTML email cannot read CSS variables; email templates inline the version-H palette values (night `#0B1410`, paper `#F7F4EC`, cream `#FCF5D6`, sage `#92C0A5`, ink `#221F1A`) and fall back to Georgia/Arial for Fraunces/Manrope.
- **JS off works:** every form posts to a real endpoint and gets a server-rendered result.
- **Keep e2e hooks:** `.js-waitlist`, `[data-wl-email]`, `.js-wl-msg`, `.js-wl-success`, `.js-wl-success-text`, `.err`, `data-wl-source`, `.js-*` on `/recruit/apply`, `data-name` groups, `#ask`, `[data-go]`.
- **No second external request.** Fonts link; Turnstile on form pages; Maps on `/recruit/apply`. Analytics is first-party (ENG-07).
- **No booking.** No CTA, structured data or copy may offer booking until the B3 switch (R2).
- **Say only what is true.** Anything that needs a client answer ships behind config in `src/data/offer.ts` / `src/data/studio.ts` with the unconfirmed value *absent*, not placeholder text. A config value of `null` renders nothing.
- **Every PR:** `pnpm build`, `pnpm typecheck`, `pnpm test:e2e` (Chromium + WebKit), and `pnpm test:e2e:mail` when email/admin is touched. Update `docs/RECRUIT.md`, `docs/ADMIN.md`, `docs/TESTING.md`, `docs/mail/` when their subject changes.
- **D1 changes** follow the existing lazy pattern (`ensureWaitlistSchema` adds missing columns idempotently) *and* ship an idempotent SQL file under `scripts/` for the remote database.

### 2.1 Lanes (who can work in parallel)

| Lane | Area (files owned) | Items |
|---|---|---|
| L0 | `src/data/studio.ts`, `src/data/offer.ts` (new) — **do first, ~half a day; everything else reads it** | ENG-01 |
| L1 | Waitlist data + API: `src/utils/waitlist-db.ts`, `src/pages/api/waitlist.ts`, `src/pages/api/waitlist/*`, `src/pages/r/*`, `src/pages/index.astro` | ENG-02, ENG-03, ENG-04 |
| L2 | Waitlist UI: `src/components/vh/WaitlistForm.astro`, new `src/components/vh/ShareLink.astro`, `src/components/vh/ProfileStep.astro` | ENG-05 |
| L3 | Email: `src/utils/email-db.ts`, `src/utils/waitlist-emails.ts`, `src/utils/recruit-emails.ts`, `src/pages/admin/update.ts`, `scripts/email-templates-r1.sql` | ENG-06, ENG-14 |
| L4 | Analytics: `src/utils/analytics.ts`, `src/middleware.ts` (one hook), `src/pages/api/event.ts`, `src/pages/admin/analytics.astro`, `src/scripts/track.js` | ENG-07 |
| L5 | Site chrome + SEO: `src/layouts/Base.astro`, `src/layouts/VersionH.astro`, `src/components/vh/Seo.astro`, `src/pages/404.astro`, `src/pages/sitemap.xml.ts`, `public/` icons, `public/robots.txt` | ENG-08, ENG-09 |
| L6 | Legal pages: `src/pages/privacy.astro`, `src/pages/terms.astro`, `src/styles/legal.css` | ENG-10 |
| L7 | Holding page: `src/pages/coming-soon.astro` | ENG-11 |
| L8 | Home-ready components: `src/components/vh/Faq.astro`, `src/components/vh/Location.astro`, `src/data/faq.ts`, `src/pages/home.astro` (new, flag-gated) | ENG-12 |
| L9 | Admin: `src/pages/admin/waitlist.astro`, `src/pages/admin/waitlist.csv.ts`, `src/utils/weekly-summary.ts`, `src/worker.ts` (one line) | ENG-13 |
| L10 | Recruit: `src/pages/api/recruit.ts`, `src/utils/recruit-db.ts`, `src/pages/recruit/apply.astro` (hidden fields + events only), `src/pages/recruit.astro` (JSON-LD only) | ENG-15 |
| L11 | Tests: `e2e/truth.spec.ts`, `e2e/a11y.spec.ts`, `e2e/waitlist.spec.ts` (new files only) | ENG-16, ENG-17 |
| L12 | Campaign segmentation: `src/utils/email/campaigns.ts`, `src/pages/api/email/send.ts`, `src/pages/api/email/schedule.ts`, `src/pages/notify/*` compose UI | ENG-18 |

Dependency order: ENG-01 → (ENG-02 → ENG-03/04/05) ‖ ENG-06 ‖ ENG-07 ‖ ENG-08..18. ENG-05 needs ENG-03/04's response shape (agreed below, so it can start against a stub).
Overlapping files are called out in each item; where two items must touch the same file the second one lists it under "Coordinate with".

---

### (A) BUILDABLE NOW — no client input needed

#### ENG-01 · Single source for studio facts and the offer — **S**
- **Why:** M1, M2, M3, M13, M15, S10 — today the address, emails, phone, hours and promises are typed in 9+ places; every client answer should become a one-line config change.
- **Files:** create `src/data/studio.ts`, `src/data/offer.ts`. No other file in this PR except a unit-free type export.
- **Implementation:**
  - `studio.ts` exports `STUDIO = { name: "Cure Và", legalName: null, phone: { e164: "+18014253581", display: "+1 801 425 3581" }, email: { hello: null, careers: null }, address: { venue: "Legacy Village", street: null, suite: null, locality: "Salt Lake City", neighbourhood: "Sugar House", region: "UT", postalCode: null, country: "US" }, geo: null, mapsUrl: null, parking: null, entrance: null, hours: [{ days: "Mon–Sat", opens: "09:00", closes: "19:00" }], socials: { instagram: null, tiktok: null, facebook: null }, gbpUrl: null, postalAddressForEmail: null }` and helpers `studioAddressLines()`, `studioSameAs()` (non-null socials + gbp), `studioEmail(kind)` (returns `null` when unset).
  - `offer.ts` exports `OFFER = { waitlistPromise: null, finePrint: "No spam. Opening news only, and one-click unsubscribe from any email.", foundingCap: null, showRemaining: false, referralReward: null, referralLimitPerMember: null, bookingOpensDate: null }` plus `ENABLED = { referral: true, profileStep: true, homeAsRoot: false }` read from Worker vars (`FEATURE_REFERRAL`, `FEATURE_PROFILE_STEP`, `HOME_MODE`) with these defaults.
  - Doc comment at the top of each file maps every field to the brief question (Q1–Q14) that fills it.
- **Acceptance:** `pnpm typecheck` passes; importing either file has no side effects; every `null` field documented with its Q-number.
- **E2E:** none (consumed by later items).
- **Risk:** low. **Size:** S.

#### ENG-02 · Waitlist schema v2 + migration — **S**
- **Why:** M10, M11, M12, S8.
- **Files:** modify `src/utils/waitlist-db.ts`; create `scripts/waitlist-v2.sql`.
- **Implementation:** add columns (lazy, idempotent, same pattern as existing ones): `ref_code TEXT` (unique index `idx_waitlist_ref`), `referred_by TEXT` (referrer's `ref_code`), `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` `TEXT`, `referrer_host TEXT`, `landing_path TEXT`, `first_name TEXT`, `interests TEXT` (JSON array of a fixed enum: `nails, skin, lashes, membership, expecting, gifting`), `postcode TEXT`, `profile_token TEXT`, `profile_completed_at TEXT`, `founding INTEGER NOT NULL DEFAULT 0`. Back-fill `ref_code` (nanoid 8, alphabet without look-alikes) for existing rows like the unsubscribe-token back-fill. Export `INTERESTS` const + labels, `newRefCode()`, `countReferrals(db, refCode)`. The SQL file adds the same columns with `ALTER TABLE … ADD COLUMN` guarded by a comment saying "run once; re-running errors harmlessly on existing columns", and creates the indexes `IF NOT EXISTS`.
- **Acceptance:** on a database created before this change, first request to `/api/waitlist` adds all columns and fills `ref_code` for every row; `SELECT COUNT(*) FROM waitlist WHERE ref_code IS NULL` = 0; unique index rejects a duplicate code.
- **E2E:** covered by ENG-16 `waitlist.spec.ts` ("schema back-fills ref codes").
- **Risk:** medium (production table). Run the SQL on a copy first (`wrangler d1 export`). **Size:** S.

#### ENG-03 · Attribution capture (UTM, referrer, landing) and root redirect fix — **M**
- **Why:** M12 ("UTM … and the referrer stored on the waitlist rows"), S6, Finding 1a-9.
- **Files:** modify `src/pages/index.astro`, `src/pages/api/waitlist.ts`; *coordinate with ENG-05* for the hidden inputs in `WaitlistForm.astro`.
- **Implementation:**
  - `index.astro`: redirect to `/coming-soon` **with `Astro.url.search` preserved** (and later to the home when `HOME_MODE=home`, ENG-12).
  - `WaitlistForm` renders server-side hidden inputs `utm_source|medium|campaign|content`, `ref`, `landing` from `Astro.url.searchParams` (each trimmed to 80 chars, `[A-Za-z0-9._-]` only) and `referrer_host` from the request `Referer` host when it is not our own origin. JS path sends the same fields in the JSON payload (read from the hidden inputs — no new script logic beyond adding keys).
  - API: accept and sanitise those fields (same allow-list server-side); store on **insert only** (first touch wins; an existing member re-submitting does not overwrite attribution).
  - No cookies, no storage: attribution travels with the form, so nothing needs a banner.
- **Acceptance:** `GET /?utm_source=ig&utm_campaign=bio` → 302 `location: /coming-soon?utm_source=ig&utm_campaign=bio`; a JS-off and a JS-on submission from that URL both store `utm_source='ig'`, `utm_campaign='bio'`; a value with `<script>` is stored stripped; a second submission with different UTMs leaves the first values.
- **E2E:** `waitlist.spec.ts` — "root keeps the query string", "UTM is stored on first touch (JS on)", "…(JS off)". Use emails `e2e+<uuid>@example.test` and extend `e2e/global-teardown.ts` to delete `waitlist` rows where `email LIKE 'e2e+%@example.test'`.
- **Risk:** low. **Size:** M.

#### ENG-04 · Referral and profile endpoints — **M**
- **Why:** M10, M11.
- **Files:** modify `src/pages/api/waitlist.ts`; create `src/pages/api/waitlist/profile.ts`, `src/pages/r/[code].ts`, `src/utils/disposable-domains.ts`.
- **Implementation:**
  - `/r/[code]`: validate code shape, 302 to `/?ref=<code>` (root, so it follows `HOME_MODE`); unknown code still redirects (no enumeration oracle) without `ref`. `noindex` header.
  - `/api/waitlist`: on a **new** insert with a `ref` that matches an existing member whose `email_norm` differs from the new one → `referred_by = ref`. Self-referral (same `email_norm`) and unknown codes are ignored silently. Disposable domains (small static list, ~50 common ones) are rejected with "Please use a personal email address." Existing per-IP limit stays; add a per-referrer limit of 20 referred signups/day via `rateLimit(kv, "ref:"+code, 20, 86400)` — beyond it the signup succeeds but `referred_by` is not set.
  - Response JSON (contract for ENG-05): `{ ok, alreadyJoined, refUrl?: "https://curevanails.com/r/<code>", profile?: true }`. `refUrl` and `profile` only for a **new** signup (an existing member's code is never revealed to whoever types their email; "already" path tells them their link is in their welcome email).
  - Profile capability: on new insert generate `profile_token` (nanoid 32). JSON callers receive it as `profileToken`; form (JS-off) callers get it in an `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=1800` cookie `cv_wl` set on the 303 — never in the URL.
  - `/api/waitlist/profile` (POST, JSON or form): token from body or `cv_wl` cookie; fields `first_name` (≤ 60, letters/spaces/'-), `interests[]` (enum), `postcode` (US 5-digit or empty). Updates the row, stamps `profile_completed_at`, clears the token (single use). Form callers 303 back with `?waitlist=profile-ok#waitlist`. Rate-limited like the main endpoint. Feature flag `ENABLED.profileStep` off → 404.
  - If `ENABLED.referral` is off, `refUrl` is omitted (codes are still generated and stored).
- **Acceptance:** a signup via `/r/CODE` records `referred_by=CODE`; the same email via its own link does not; profile POST with a valid token stores the three fields and a second POST with the same token returns 400; a forged/absent token returns 400 and changes nothing; response for `alreadyJoined` never contains `refUrl` or `profileToken`.
- **E2E:** `waitlist.spec.ts` — "referral is credited", "self-referral is not", "already-joined reveals no link", "profile step stores name and interests (JS on)", "profile step works with JS off", "profile token is single-use".
- **Risk:** medium (abuse surface). **Size:** M.

#### ENG-05 · Waitlist success state: share link + optional second step — **M**
- **Why:** M10, M11, M1 (one fine-print source), M4 (privacy link in every form).
- **Files:** modify `src/components/vh/WaitlistForm.astro`; create `src/components/vh/ShareLink.astro`, `src/components/vh/ProfileStep.astro`. *Coordinate with ENG-03* (hidden inputs, same file — do ENG-03's inputs in this PR if both are assigned to one person).
- **Implementation:**
  - Keep every existing hook and both paths. On success (`ok`, new signup) reveal inside `.js-wl-success`: (1) one line "Check your inbox — your welcome email is on its way."; (2) `ShareLink` — the URL in a read-only input plus links that need no app: **Copy** (button, JS only; hidden by `<noscript>` CSS), **SMS** `sms:?&body=…`, **WhatsApp** `https://wa.me/?text=…`, **Email** `mailto:?subject=…&body=…`; the reward sentence renders only when `OFFER.referralReward` is non-null; (3) `ProfileStep` — "Tell us a little more (optional)": first name, interest checkboxes (fieldset/legend, 44 px targets), postcode, "Save" and "Skip". Skipping hides it; saving shows "Thanks — we'll only send what's relevant."
  - JS-off: the server reads `?waitlist=ok` + `cv_wl` cookie → looks up `ref_code` by `profile_token` and renders the same blocks; the profile form posts to `/api/waitlist/profile`.
  - `fine` prop default becomes `OFFER.finePrint` followed by a link to `/privacy` ("How we use your email"). Pages stop passing their own `fine` (ENG-11 and BLK items remove the per-page strings).
  - Share links count: ShareLink anchors carry `data-ev="referral_share" data-ev-channel="sms|whatsapp|email|copy"` for ENG-07.
  - Styling in the component's `<style is:global>` from tokens only; check on night (`/coming-soon` stone/night) and paper (`/preview-index` waitlist card is `.on-olive`).
- **Acceptance:** after a JS-on signup the success panel shows the `/r/` link and the profile step, focus moves to the success panel (`tabindex=-1` exists); after a JS-off signup the same appears on the redirected page; "already" shows only the existing message; with `FEATURE_REFERRAL=false` no link renders; no colour literal in the diff (`grep -E '#[0-9a-fA-F]{3,6}|rgb\(|color-mix' ` on the new files returns nothing); every new control ≥ 44 × 44 px at 390.
- **E2E:** `waitlist.spec.ts` — "success shows share link and profile step (JS on/off)"; extend `design.spec.ts` "without JavaScript" by rendering `/coming-soon?waitlist=ok` with a seeded cookie (`context.addCookies`) and asserting the share URL text; existing test "the waitlist form posts to the real endpoint" must still pass unchanged.
- **Risk:** medium (most-used component). **Size:** M.

#### ENG-06 · Welcome email rewritten; dead templates retired; live D1 upgraded — **M**
- **Why:** M6, M10, M4 (postal address in footer), M22, brief A2.
- **Files:** modify `src/utils/email-db.ts`, `src/utils/waitlist-emails.ts`; create `scripts/email-templates-r1.sql`.
- **Implementation:**
  - New `tpl-welcome` HTML in the version-H palette (night header band with the lowercase `cure và` wordmark in Georgia fallback, paper body, cream button, sage rule), copy limited to confirmed facts: "You're on the Cure Và list." · what Cure Và is (waterless, natural nail, reclined; four services from $55 — from `src/data/menu.ts`) · "We open on **15 March 2027** at Legacy Village, Sugar House." · **What happens next:** "We'll write when booking opens to the waitlist — before it opens to everyone. Nothing to do until then." (true without an offer) · `{{#if ref_url}}` share block with the link `{{/if}}` · `{{#if offer_line}}{{offer_line}}{{/if}}` (filled from `OFFER.waitlistPromise` only when non-null) · `{{#if postal_address}}` footer line · unsubscribe. Subject: "You're on the Cure Và list". No emoji, no "pregnancy-safe", no "early-bird".
  - `sendWelcome` passes `extraVars: { first_name, ref_url, offer_line, postal_address }` (`ref_url` built as `https://curevanails.com/r/<ref_code>`; welcome is sent right after insert so the code exists; the catch-up path reads it from the row — extend `listUnwelcomedSubscribers` to select `ref_code, first_name`).
  - Retire `tpl-opening` and `tpl-discount` from `DEFAULT_TEMPLATES` (they promise "priority booking" and "early-bird code", both unconfirmed). Rebrand `tpl-recruit-ack` in the same palette and add "We read every application and reply within {{reply_days}} days" with `reply_days` defaulting to 7 (copy change is ours — the number must be confirmed in BLK-10; until then render "We'll reply as soon as interviews are scheduled").
  - **Live database:** add `upgradeKnownTemplates(db)` called from `ensureEmailSchema`: for each of `tpl-welcome`, `tpl-recruit-ack`, `UPDATE … SET subject=?, html=?, updated_at=? WHERE id=? AND (html LIKE '%September 2026%' OR html LIKE '%#f0fbff%')` — replaces only the old seeded body, never an operator edit. `DELETE FROM email_templates WHERE id IN ('tpl-opening','tpl-discount') AND html LIKE '%DM Sans%' AND NOT EXISTS (SELECT 1 FROM email_campaigns WHERE template_id = email_templates.id AND status IN ('scheduled','sending'))`. Mirror the same statements in `scripts/email-templates-r1.sql` for a manual `--remote` run.
- **Acceptance:** rendering `tpl-welcome` with no vars contains "15 March 2027", "Cure Và", an unsubscribe link, and none of `September 2026|early-bird|CUREVÀ|CureVà|pregnancy-safe|priority`; with `ref_url` it contains the link; plain-text part (generated by `html-to-text.ts`) contains the link and the unsubscribe URL; on a DB holding the old seed, one `ensureEmailSchema` call swaps the body; on a DB with an operator-edited welcome, nothing changes.
- **E2E:** extend `e2e/mail/templates.spec.ts` — "welcome template is current" (banned-phrase list above) and "an edited welcome is not overwritten"; `e2e/mail/send.spec.ts` keeps using `tpl-welcome` unchanged.
- **Risk:** medium (first email every member gets). Send a test to an owner inbox from `/mail` (Compose → Test) before deploy. **Size:** M.

#### ENG-07 · First-party analytics: page views, sources, conversion events, weekly view — **L**
- **Why:** M12, S6, S8; targets in brief §5.3.
- **Files:** create `src/utils/analytics.ts`, `src/pages/api/event.ts`, `src/scripts/track.js`, `src/pages/admin/analytics.astro`, `scripts/analytics.sql`; modify `src/middleware.ts` (one call, after the routing/gate logic), `src/utils/admin-nav.ts` (one nav entry). *Coordinate with* ENG-05 (`data-ev` attributes) and ENG-15 (apply events) — they only add attributes; `track.js` is included by `VersionH.astro`, `coming-soon.astro` and `Base.astro` with one `<script src>` line each (coordinate with ENG-08/ENG-11 owners).
- **Implementation:**
  - Storage: D1 table `analytics_events (id INTEGER PRIMARY KEY, ts TEXT, day TEXT, kind TEXT /*pageview|event*/, name TEXT, path TEXT, ref_host TEXT, utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, visitor TEXT, meta TEXT)` + index on `(day, kind)`. Created lazily (`ensureAnalyticsSchema`) and in `scripts/analytics.sql`.
  - **Page views are recorded server-side** in middleware for `GET` HTML responses of public paths (exclude `/admin*`, `/mail*`, `/notify*`, `/api/*`, `/_emdash/*`, `/unsubscribe/*`, assets, status ≥ 400 except 404 which is recorded as `name='404'`), via `ctx.waitUntil`/`locals.runtime` equivalent so the response is not delayed; skip obvious bots (`/bot|crawl|spider|preview|HeadlessChrome/i` UA) and e2e (`x-e2e: 1` header that Playwright sets via `extraHTTPHeaders`). Works with JS off.
  - `visitor` = first 16 hex of SHA-256(`day + IP + UA + ANALYTICS_SALT`) — rotates daily, raw IP/UA never stored, no cookie → no banner. `ANALYTICS_SALT` is a Worker secret (document in `docs/ARCHITECTURE.md`; default to a constant in dev).
  - Client events: `track.js` (≤ 1 KB, no dependencies) listens for clicks on `[data-ev]` and custom events dispatched by forms, sends `navigator.sendBeacon('/api/event', JSON)`; `/api/event` accepts an allow-listed `name` set: `waitlist_submit` (`meta.result: ok|already|error`), `referral_share` (`meta.channel`), `profile_saved`, `profile_skipped`, `apply_start`, `apply_section` (`meta.section`), `apply_submit` (`meta.result`). Rate-limited per IP (60/min). Server-side also records `waitlist_submit` and `apply_submit` from the APIs themselves (truth source; client events are for funnel steps).
  - Retention: rows older than 400 days deleted by the admin cron (add to `scheduled` in `src/worker.ts` — one line; coordinate with ENG-13).
  - `/admin/analytics` (gated by existing middleware): last 7 / 28 days — unique visitors, page views, top pages, top referrer hosts, by `utm_source`; waitlist signups (from `waitlist`), conversion = signups ÷ unique visitors, by channel (utm_source or referrer host, else "direct"); referral share = signups with `referred_by` ÷ all; apply funnel (`apply_start` → `apply_submit`). Plain tables, server-rendered; admin layout styling (admin is outside the public design rules but must not import new external CSS).
- **Acceptance:** loading `/coming-soon?utm_source=ig` with JS off inserts one `pageview` row with `utm_source='ig'`; loading it as `HeadlessChrome` UA with `x-e2e` inserts none; `/admin/analytics` shows the visit; `/api/event` rejects an unknown name (400) and a 61st call in a minute (429); no new third-party request on any page (ENG-16 network test); no cookie is set by analytics.
- **E2E:** new `e2e/analytics.spec.ts` (own file): server pageview recorded (query D1 via an admin-gated JSON endpoint `/admin/analytics.json` or the page text); event endpoint allow-list; admin page requires login (add path to the auth-gate list in `admin.spec.ts` — one array entry, coordinate with L9).
- **Risk:** medium — D1 write per page view (≈1–2k/day expected, well inside limits); must never throw into the request path (wrap everything). **Size:** L.

#### ENG-08 · Site-wide head and chrome defects — **S**
- **Why:** M14, M18, brief A3–A6, A10, A11 (non-content parts).
- **Files:** modify `src/layouts/Base.astro`, `src/layouts/VersionH.astro`, `src/pages/404.astro`, `src/pages/sitemap.xml.ts`, `public/robots.txt`; add `public/favicon.ico`, `public/favicon.svg`, `public/apple-touch-icon.png` (180 px), `public/site.webmanifest`.
- **Implementation:**
  - **Double canonical:** remove the explicit `<link rel="canonical">` (and duplicate `og:url`/`og:image` if `EmDashHead` emits them — check rendered HTML) from `Base.astro:200`, keep the one `EmDashHead` renders from `pageCtx`. If `EmDashHead` does not emit one for some page types, keep ours and stop passing `canonical` into `pageCtx` instead. Exactly one either way.
  - **404:** pass `robots="noindex, follow"` and `canonical={null}`-equivalent so no canonical points at a missing URL; title "Page not found — Cure Và" regardless of the CMS site title.
  - **Icons:** draw from the existing mark (ring + dot of `.mark-ring`) as an SVG using the cream-on-night pair; ICO and PNG exported from it. `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`, `<link rel="icon" href="/favicon.ico" sizes="32x32">`, `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`, `<link rel="manifest">` in `Base.astro`, `VersionH.astro` (and `coming-soon.astro` — ENG-11). Static assets are not colour rules; the SVG may carry literal fills (document why in a comment).
  - **Footer contact:** replace hard-coded `hello@cureva.co`/`careers@cureva.co` and the address block in both layouts with `STUDIO` reads; a `null` email renders the phone line only (no bouncing address ships). Add footer links **Privacy** and **Terms** (ENG-10) to both layouts' legal rows. Social icons render only for non-null `STUDIO.socials`.
  - **Sitemap collision (A10):** ours wins in production but EmDash's injected route wins in dev, and Astro warns the collision will become a hard error. Rename `src/pages/sitemap.xml.ts` → `src/pages/site-map.xml.ts` and add a middleware rewrite `/sitemap.xml` → `/site-map.xml` (before EmDash routing), so the public path is unchanged, ours in every mode, and no route collides. `robots.txt` keeps `Sitemap: https://curevanails.com/sitemap.xml`. *Coordinate with ENG-07* (both touch `src/middleware.ts`; keep each change to one clearly delimited block). Add `/privacy`, `/terms` to `STATIC`. When `HOME_MODE=home` (ENG-12) list `/` and drop `/coming-soon`.
- **Acceptance:** every public page has exactly one canonical (`document.querySelectorAll('link[rel=canonical]').length === 1`, 404 has 0); `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png` return 200 with image types; dev and preview `/sitemap.xml` both return a `<urlset>` containing `/privacy`; no `cureva.co` in any rendered page; 404 has `noindex`.
- **E2E:** update `design.spec.ts` SEO block: "one canonical per page" over all `PAGES` + `/posts/<first slug>`; "icons resolve"; the existing "the sitemap lists real URLs" test gains `/privacy`, `/terms`. Add `"/privacy"`, `"/terms"` to `PAGES`.
- **Risk:** low; the sitemap rewrite needs a check on the `getready` Worker (its root rewrite lives in the same middleware). **Size:** S.

#### ENG-09 · Structured data from one source — **S**
- **Why:** M14, M13, brief A11.
- **Files:** create `src/components/vh/LocalBusinessLd.astro`; modify `src/pages/coming-soon.astro` (replace inline JSON-LD — *coordinate with ENG-11*, same file) and `src/components/vh/Seo.astro` (no change to props).
- **Implementation:** `BeautySalon` built from `STUDIO`: name, url, image, telephone, `address` with `streetAddress` only when `STUDIO.address.street` is set (otherwise venue + locality — honest), `postalCode`, `geo` when set, `priceRange: "$55–$220"` derived from `menu.ts`, `sameAs: studioSameAs()`, **no `email`** while `STUDIO.email.hello` is null, **no `foundingDate`** (the opening date is not a founding date; "2026" is unconfirmed — content-review #10), `openingHoursSpecification` kept but add `"description": "Opening 15 March 2027"`; no `potentialAction` of type `ReserveAction`. Rendered on the indexable landing page only.
- **Acceptance:** JSON-LD parses; contains no `email` and no `foundingDate` while unset; setting `STUDIO.address.street` adds it with no other change; Rich Results Test (manual) shows no errors.
- **E2E:** update `design.spec.ts` "/coming-soon publishes the studio as a LocalBusiness": assert absence of `foundingDate` and of any `cureva.co`.
- **Risk:** low. **Size:** S.

#### ENG-10 · `/privacy` and `/terms` pages — **M**
- **Why:** M4, M2, M17 (apply form small print).
- **Files:** create `src/pages/privacy.astro`, `src/pages/terms.astro`, `src/styles/legal.css`. *Coordinate with* ENG-08 (footer links), ENG-05 (waitlist fine print), ENG-15 (apply small print).
- **Implementation:** `VersionH` layout, `nav="paper"`, first section `.sec .sec--first .on-light`, reading column ≤ 68ch, headings Fraunces with an `<em>` turn. Content is a **factual data inventory drawn from the code**, written plainly: waitlist (email, optional first name/interests/postcode, page/UTM attribution, D1 in Cloudflare, read by the owner via admin), applications (contact, licence status, résumé in R2, viewable only through the admin gate), email (sent via Cloudflare Email Service / Amazon SES; unsubscribe in every message; bounce/complaint suppression), analytics (no cookies; daily-rotating hashed visitor id; raw IP not stored), Turnstile (Cloudflare bot check on forms), Google Fonts and the Maps embed on `/recruit/apply` (third-party requests), retention (proposed: waitlist until unsubscribe or 12 months after opening; applications 12 months — mark as proposed), how to delete (reply/email — address from `STUDIO.email.hello`; when null, the phone line), a "Last updated" date. Terms: site use, no booking or payment on the site yet, accuracy of pre-opening information, governing law Utah. Both pages carry a visible line "Draft pending legal review" **while `STUDIO.legalName` is null**, so the page is true about its own status (BLK-13 removes it). Add `<link rel="canonical">` via `Seo`, indexable.
- **Acceptance:** both return 200, are in the sitemap, are linked from every footer (`VersionH`, `Base`, `/coming-soon`) and from both forms' small print; every data store named in the policy exists in code and vice versa (reviewer checklist in the PR); pass "without JavaScript" and axe checks; work on night and paper.
- **E2E:** add to `PAGES` (sweep + JS-off + SEO); `truth.spec.ts` asserts each form has a link to `/privacy`.
- **Risk:** low technically; legal text needs the attorney (BLK-13). **Size:** M.

#### ENG-11 · Holding page: dismissible first-visit dialog, links to proof, fixes — **M**
- **Why:** M19 (dialog dismissible by button, Escape and backdrop; legible; focus trapped; does not reappear), M8 (interim: reach the proof), brief A6, Findings 1a-1/1a-3/1c-7.
- **Files:** modify `src/pages/coming-soon.astro`; modify `e2e/design.spec.ts` (the coming-soon block only — *coordinate with* ENG-08 which edits the SEO block of the same file; land ENG-08 first or rebase).
- **Implementation:**
  - Dialog: **allow** `cancel` (Escape) and backdrop click to close it; both record `remember('guest')` (the visitor chose not to answer → treat as guest; it must not reappear this session). Add a visible "×" close button (`aria-label="Close"`, 44 px) in `.ask-in`. Keep `data-nocursor`, keep the open-at-once behaviour, keep `sessionStorage`. Don't show the dialog when the URL has `utm_source`, `ref` or a hash — a visitor arriving from a campaign or a referral link has already said why they came. Remove the comment block that defends the non-dismissible design and replace it with the new rule and its reason (M19).
  - Careers door: point `href` to `/recruit` (the page that answers Linh's questions), not `/recruit/apply`.
  - Interim proof links (until BLK-05 promotes the homepage): under the lede, a quiet text-link row "Read the Journal" → `/posts` and "Careers" → `/recruit` (do **not** link `/preview-index`: it is noindex, robots-blocked and still carries unconfirmed claims), and state prices in one confirmed sentence from `menu.ts`: "Manicure $55 · Pedicure, lash lift & tint, facial $85 each · Gel at no extra charge." (Facts from the client's own menu PDF — PRODUCT.md "Evidence on hand".)
  - Remove the second promise sentence ("look out for special gifts…") and the per-page `fine` prop — both fall back to `OFFER` (ENG-01/05); the panel says "Join the waitlist and we'll tell you first when booking opens." (true, no offer).
  - Footer `© 2027` → derived year like `VersionH.astro`; add Privacy · Terms links; add icon links (ENG-08); JSON-LD replaced by `<LocalBusinessLd/>` (ENG-09).
  - "Hosts" line is BLK-11 — leave it for that item (it needs the client's answer), but move the role list to read from `src/data/roles.ts` so it becomes correct automatically when the answer is "remove".
- **Acceptance:** Escape closes the dialog and it does not reopen on reload in the same session; backdrop click closes it; × closes it; focus returns to the page's first focusable element after close; landing with `?utm_source=x` shows no dialog; JS-off page unchanged except the new copy; the footer year equals the current year; no "surprises" text in the page.
- **E2E:** **replace** `design.spec.ts:710` "it is a required choice — Escape and the backdrop do not dismiss it" with "Escape, the backdrop and the close button each dismiss it, and it stays dismissed this session"; add "no dialog for a campaign or referral arrival"; update "sends candidates straight to the application" (line 1090) to expect `/recruit`. Keep all others.
- **Risk:** medium — this reverses a documented decision. The brief (PO) is the authority for M19; note the reversal in `design/version-h/PORTING.md`'s open list. **Size:** M.

#### ENG-12 · Homepage-ready: FAQ, location, `HOME_MODE` switch (built dark) — **L**
- **Why:** M8, M9, M3, S9 — prepared now so BLK-05 is a config flip.
- **Files:** create `src/data/faq.ts`, `src/components/vh/Faq.astro`, `src/components/vh/Location.astro`, `src/pages/home.astro`; modify `src/pages/index.astro` (*coordinate with ENG-03*: one conditional).
- **Implementation:**
  - `faq.ts`: the eight M9 questions as entries `{ id, q, a: null | string, approved: false, sources?: string[] }`. Prefill only answers that are already confirmed facts: gel available at no extra charge (menu PDF); "when and how booking opens" → "Booking opens to the waitlist first; we'll email you the date." Others `a: null`. `Faq.astro` renders only `approved && a` entries as `<details><summary>` (works JS off, keyboard native), and emits `FAQPage` JSON-LD for exactly those entries. Renders nothing if none are approved.
  - `Location.astro`: venue + address lines + "Get directions" (`STUDIO.mapsUrl`, plain link, no embed — one-external-request rule) + parking/entrance sentences — each line only when its field is set; whole section hidden when street is null.
  - `home.astro`: the indexable landing page = `preview-index.astro`'s sections minus everything content-review flags as unconfirmed **by config**: waitlist block reads `OFFER.waitlistPromise` (no "first 100" list unless set), "free from"/"what we use" chips rendered only if a `PRODUCTS_CONFIRMED` const in `faq.ts`'s sibling `src/data/products.ts` is non-empty, founder badge without "2026", membership "Book anything" step reworded to "Spend it on anything", "The waitlist books first" → "The waitlist hears first". Form above the fold (hero CTA anchors to it) and again after the menu. Adds `<Faq/>`, `<Location/>`, `<LocalBusinessLd/>`. **Do not edit `preview-index.astro`** (it remains the design reference); share data via `src/data/*`, styles via existing `src/styles/home.css` (read-only reuse; new rules go into `src/styles/home-live.css`).
  - `index.astro`: if `ENABLED.homeAsRoot`, render `home.astro` content at `/` (Astro `rewrite('/home')` or import) — `/home` itself 301s to `/`; else the current redirect (with query preserved). `/getready`, `/waitlist` → 301 to `/` when on, otherwise unchanged. Sitemap/robots follow the flag (ENG-08).
- **Acceptance:** with `HOME_MODE` unset, production behaviour is unchanged (all current e2e pass); with `HOME_MODE=home` in `.dev.vars`: `/` returns 200 with one `h1`, the form within the first 844 px at 390, the menu with prices, no text matching `/book (now|this|a)|first 100|free from|safe in pregnancy/i`, `FAQPage` JSON-LD only for approved entries, `/getready` → 301 `/`; Lighthouse mobile ≥ 90/100 on `/`.
- **E2E:** new `e2e/home.spec.ts` run with a second Playwright project that sets `HOME_MODE=home` for the preview server (add to `playwright.config.ts` as project `home-mode` with its own `webServer` port — coordinate with L11 owner). Assertions above + JS-off + both viewports.
- **Risk:** medium (large page; must not drift from `preview-index` design). **Size:** L.

#### ENG-13 · Admin launch view: filters, referral counts, CSV, founding flag, weekly summary — **M**
- **Why:** S8, M10 ("admin waitlist view shows referral counts"), M11 ("visible and filterable in admin").
- **Files:** modify `src/pages/admin/waitlist.astro`; create `src/pages/admin/waitlist.csv.ts`, `src/pages/admin/waitlist-update.ts` (founding flag toggle, POST JSON, same pattern as `admin/update.ts`), `src/utils/weekly-summary.ts`; modify `src/worker.ts` (one `ctx.waitUntil`, Mondays 15:00 UTC check inside the 5-minute cron; coordinate with ENG-07), `src/middleware.ts` only if the clean-route map on the admin Worker needs the new paths (coordinate with ENG-07).
- **Implementation:** list columns: joined, email, first name, interests, postcode, source, channel (utm_source / referrer host / direct), referred by, **referrals** (count subquery), founding, email status. Filters (client-side, like the existing search) for source, channel, interest, "has referrals". CSV export (server, `content-disposition: attachment`, gated) of the filtered columns — no unsubscribe/profile tokens. Weekly summary to `recruit_notify_to` (reuse the setting) via `tpl-weekly-summary` system template: signups this week / total, unique visitors and conversion (ENG-07 tables; omit if absent), top 3 channels, referral share, new applications. Marked transactional (internal).
- **Acceptance:** filtering by interest "expecting" shows only those rows; referral count matches `SELECT COUNT(*) WHERE referred_by=code`; CSV opens in Sheets with a header row and no token columns; `/admin/waitlist.csv` redirects to login when signed out; the summary is sent once per week (idempotency via `app_settings` key `weekly_summary_last`).
- **E2E:** `admin.spec.ts` — add `/admin/waitlist.csv`, `/admin/waitlist-update` to the auth-gate array; "CSV has no token columns"; "founding flag persists across reload".
- **Risk:** low (PII stays behind the gate). **Size:** M.

#### ENG-14 · Candidate follow-up email on "interview" — **S**
- **Why:** M17.
- **Files:** modify `src/utils/email-db.ts` (new system template `tpl-recruit-interview`; *coordinate with ENG-06*, same file — separate PR after it), `src/utils/recruit-emails.ts`, `src/pages/admin/update.ts`, `src/pages/admin/recruit.astro` (a "Send interview email" checkbox beside the status select, default on).
- **Implementation:** when status changes to `interview` and the box is checked and the candidate has an email, send `tpl-recruit-interview` ("We'd love to meet you — we'll call you at {{phone}} within two working days to find a time", palette as ENG-06); log to `email_logs`; record `interview_email_sent_at` on the row (lazy column) so a second toggle does not resend.
- **Acceptance:** toggling to interview sends exactly one email (check `email_logs`); toggling again does not; unchecked box sends none; candidate without email: status saves, no send, UI says why.
- **E2E:** `admin.spec.ts` — "interview status sends one email" (assert via the email activity page row or a gated JSON).
- **Risk:** low. **Size:** S.

#### ENG-15 · Recruit attribution, funnel events, JobPosting accuracy — **S**
- **Why:** M12 (application UTM + apply-form events), M16 (JobPosting `validThrough`), targets "apply-form completion".
- **Files:** modify `src/pages/api/recruit.ts`, `src/utils/recruit-db.ts` (lazy columns `utm_source/medium/campaign`, `referrer_host`), `src/pages/recruit/apply.astro` (hidden inputs + `data-ev` attributes + small-print link to `/privacy` + brand "Cure Và" in running text — the "Why would you like to work at CURE VÀ?" label), `src/pages/recruit.astro` (JSON-LD block only).
- **Implementation:** same sanitiser as ENG-03 (export it from `src/utils/attribution.ts` — create it in ENG-03 and import here). Events: `apply_start` on first field focus, `apply_section` when each `.ap-grp` is completed, `apply_submit`. JobPosting: keep `validThrough` = opening date; add `hiringOrganization.sameAs` from `studioSameAs()`, `jobLocation` address from `STUDIO`; `baseSalary` only when BLK-10 supplies it. Admin recruit list shows the channel.
- **Acceptance:** an application from `/recruit/apply?utm_source=indeed` stores `utm_source='indeed'`; all existing `recruit-apply.spec.ts` tests pass unchanged; small print links to `/privacy`.
- **E2E:** `recruit-apply.spec.ts` — one new real-API test with `E2E_SURNAME` asserting the stored channel via the admin page.
- **Risk:** low. **Size:** S.

#### ENG-16 · Truth gates: no booking, banned phrases, no third-party requests — **M**
- **Why:** constraint 1 (the gate the docs claim exists), M5, M18, constraint 6.
- **Files:** create `e2e/truth.spec.ts`, `e2e/waitlist.spec.ts` (ENG-03/04/05 add cases to it); modify `e2e/global-teardown.ts` (waitlist cleanup), `playwright.config.ts` (`extraHTTPHeaders: { 'x-e2e': '1' }`), `docs/TESTING.md`.
- **Implementation:** for every public page (`PAGES` + `/`, `/preview-index`, `/privacy`, `/terms`, first two post slugs), at 390 and 1440, JS on:
  - **No booking:** no `a, button` whose accessible name matches `/\bbook(ing)?\b/i` except an allow-list of exact phrases (`/booking opens/i`, `/before booking opens/i`); no JSON-LD `ReserveAction`; no `mangomint` in HTML.
  - **Banned phrases (hard):** `cureva.co`, `September 2026`, `My Blog`, `Thoughts on building for the web`, `December 2026`. **Banned phrases (pending client — `test.fixme` until the BLK item lands, then hard):** `this fall` (BLK-10), `Hosts` (BLK-11), `10% off` (BLK-01), `first 100` (BLK-01), `surprises` (BLK-01), `safe for expecting|safe through pregnancy` (BLK-07).
  - **Requests:** every request host ∈ {own origin, `fonts.googleapis.com`, `fonts.gstatic.com`, `challenges.cloudflare.com` (form pages), Google Maps hosts (`/recruit/apply` only)}.
  - **Console:** no errors except an allow-list for Turnstile's known CSP/PAT noise (match on `challenges.cloudflare.com` / `data:,` with a comment linking finding 1d-6).
- **Acceptance:** suite passes on dev today for the hard set once ENG-08 lands; the fixme list is visible in the report; `docs/TESTING.md` documents how to promote a fixme to hard.
- **Risk:** low. **Size:** M.

#### ENG-17 · Automated accessibility and performance budgets — **M**
- **Why:** M20, M21, brief §5.3 quality rows.
- **Files:** create `e2e/a11y.spec.ts`, `scripts/lighthouse.mjs`, `lighthouserc.json`; modify `package.json` (devDependencies `@axe-core/playwright`, `@lhci/cli`; script `test:lh`), `docs/TESTING.md`.
- **Implementation:** axe (`wcag2a, wcag2aa, wcag21aa`) on every public page at 390 and 1440, both grounds, JS on, and with the coming-soon dialog open; keyboard-only completion of the waitlist form (Tab to field, type, Enter → success focused) and of `/recruit/apply` (existing helpers; add a keyboard path test). Lighthouse CI (mobile, simulated 4G, 3 runs, median) against the preview server for `/coming-soon`, `/recruit`, `/recruit/apply`, `/privacy` (and `/` in home mode): budgets performance ≥ 90, accessibility = 100, LCP < 2.5 s, CLS < 0.1, TBT < 200 ms (lab stand-in for INP); hero image `fetchpriority="high"` + explicit dimensions (already true on coming-soon — assert it).
- **Acceptance:** `pnpm test:e2e` includes axe with zero violations (or each one fixed in its owning lane — file an issue per violation with the lane id); `pnpm test:lh` exits non-zero below budget.
- **Risk:** medium — may surface contrast issues in the Stone trial palette, which is itself undecided (BLK-14). **Size:** M.

#### ENG-18 · Segmentable campaigns (for the nurture sequence) — **M**
- **Why:** S1 ("each segmentable by interest"), M11.
- **Files:** modify `src/utils/email/campaigns.ts`, `src/pages/api/email/send.ts`, `src/pages/api/email/schedule.ts`, the compose/campaign pages under `src/pages/notify/` (audience selector), `e2e/mail/send.spec.ts`.
- **Implementation:** audience = `everyone` (today) | `{ interests: [...] }` | `{ hasReferrals: true }` | `{ founding: true }`; resolved to SQL over `waitlist` with `email_status='active'`; stored as JSON on `email_campaigns.audience` (lazy column). Preview count shown before send. Variables available to templates: `first_name`, `ref_url`. Marketing kind (SES) unchanged.
- **Acceptance:** a campaign to interest `expecting` resolves only those active members; count preview equals send count; existing "everyone" campaigns unchanged.
- **E2E:** `e2e/mail/send.spec.ts` — "audience by interest resolves the right recipients" (dry-run endpoint or count preview).
- **Risk:** medium (mass send). **Size:** M.

**Count (A): 18 items** — S: 6 · M: 9 · L: 3. Rough effort ≈ 22–28 engineer-days; with three engineers on lanes L1–L2 / L3–L6–L9–L10 / L4–L5–L7–L8–L11–L12, R1 code is achievable by 12 December, leaving 13–14 December for release.

---

### (B) BLOCKED on client answers

Each item: the brief's question, what the engineer prepares meanwhile, and the change once answered. The engineer-side change after the answer is S unless noted. Target for answers: **8 December** (brief).

| Id | Blocked on (brief Q) | Requirement | Prepare now | When answered |
|---|---|---|---|---|
| BLK-01 | **Q1** "What exactly does a waitlist member get? Is 'founding member' capped at 100… May we show how many places remain?" — and content-review rows 1–5 (incl. "10% off" Q12) | M1, S5, C7 | ENG-01 `OFFER.waitlistPromise/foundingCap/showRemaining`; ENG-05/06/12 render it from one place. Prepare a remaining-places counter component (`founding` count vs cap) behind `showRemaining`. | Fill `offer.ts`; remove per-page promise lists in `getready.astro`, `waitlist.astro`, `preview-index.astro` `BENEFITS`; promote `first 100`/`surprises`/`10% off` truth gates to hard. |
| BLK-02 | **Q2** "Will you give something small to both people when a member brings a friend…? What is the limit per person?" | M10 reward | ENG-04/05 ship the link with **no reward text**. Add `referralLimitPerMember` enforcement path (count before crediting). | Set `OFFER.referralReward`, limit; welcome email and success state show it. Ops: how the reward is recorded in Mangomint (R2). |
| BLK-03 | **Q3** "Which email addresses should the site show, and who reads them? Is +1 801 425 3581 the public studio line?" | M2 | ENG-01/08: no address ships while null; phone stays. OPS-02 sets up routing so `hello@`/`careers@curevanails.com` can exist. | Set `STUDIO.email.*`; Reply-To on welcome/ack = hello@; send a test to each (M2 AC). |
| BLK-04 | **Q4** "Full street address, suite, the entrance guests use, and parking." | M3, M13, M14 | ENG-09/12 `Location`/JSON-LD read `STUDIO.address`, `geo`, `mapsUrl`, `parking`, `entrance`. | Fill fields (geo from GBP pin); NAP must match GBP character for character. |
| BLK-05 | **Q5** "May the full homepage (prices, founder, membership) replace the holding page as the site's front door now…?" | M8 | ENG-12 builds `home.astro` behind `HOME_MODE`; `home-mode` e2e project green. | Set `HOME_MODE=home` in `wrangler.jsonc` vars (main Worker only), deploy; `/getready`, `/waitlist` 301; sitemap switches; resubmit sitemap in Search Console. |
| BLK-06 | **Q6** "Which polish, gel, skincare and lash brands will be stocked? Which 'free from' statements does each manufacturer make?" | S3, M5 #9, M9 "named brands" | `src/data/products.ts` empty → chips hidden on the home; a "What we use" section component (brand, product line, manufacturer's own claim + link) renders when entries exist. | Enter brands with links; FAQ "what is and isn't used" approved. (M) |
| BLK-07 | **Q7** "Are you comfortable with 'designed with expecting guests in mind', plus specifics, rather than 'pregnancy-safe'? Is there a midwife or physician who would review the wording?" | M9, S7, M5 #11, PRODUCT.md positioning | Draft FAQ answer + rewritten Journal post paragraphs (no "safe" as a medical promise; "ask your provider" line; cite Mount Sinai/MotherToBaby); hold in `faq.ts` with `approved:false`. Flag that PRODUCT.md itself says "Pregnancy-safe products are a real commitment" — that line needs the same answer. | Approve; edit the two CMS posts in `/_emdash/admin` on production (OPS-06); promote the `safe for expecting` gate. |
| BLK-08 | **Q8** "Which image is the real room? … dated build photos or the Gallacher renderings, and a portrait and short biography of Vy" | S4, M5 #15, M8 founder | Captions read from a `PHOTO_CAPTIONS` map; any photo marked unconfirmed gets "Mood" captioning instead of "our room". | Replace captions/images; add renderings credited to The Gallacher Collective; founder bio block on home. |
| BLK-09 | **Q9** "Instagram, TikTok and Facebook handles. Who posts, and how often?" | M15 | Social icons/`sameAs`/email footer read `STUDIO.socials` (ENG-01/08/09/06). | Fill handles only after ≥ 9 posts exist (M15 AC). |
| BLK-10 | **Q11** "Pay structure, hours, whether training is paid, interview dates, target start date. Are you hiring hosts? Who said the 'twelve years' quote?" + content-review "this fall", "Fair pay…" | M16, M17 | A "The job" section component on `/recruit` (pay model · hours/days · training · timeline) rendering only filled fields; `baseSalary`/`workHours` in JobPosting when set; `reply_days` in `tpl-recruit-ack`. | Fill; remove or attribute the quote; fix `getready.astro:181`; promote `this fall` gate. (M) |
| BLK-11 | **Q12** remaining content-review items (Hosts, "private, gender-inclusive", "cleaner, more hygienic…", "2026 · Founded", Journal excerpts) | M5 | One PR per answer batch; ENG-11 already makes the hiring line read `roles.ts`. | Apply keep/change/remove; tick each row in `docs/content-review.md`. |
| BLK-12 | **Q13** "Brand name in running text: 'Cure Và' everywhere?" | S10 | `STUDIO.name` used by new code; list of current "CURE VÀ"/"CureVà" occurrences: `grep -rn "CURE VÀ\|CureVà" src` (apply form, founder quote, email templates, admin). | Replace in one PR; emails via ENG-06's upgrade path. |
| BLK-13 | **Q14** "Will your attorney supply or review them? What is the legal business name and mailing address for email footers?" | M4, CAN-SPAM postal address | ENG-10 draft pages with "Draft pending legal review"; `STUDIO.legalName`, `postalAddressForEmail` slots in templates. | Insert reviewed text; set legal name + postal address (removes the draft line, adds footer line to every marketing email). |
| BLK-14 | **Not in the brief — new question:** "Is the 'Stone' ivory palette (stone.curevanails.com) approved for the public site, or does production stay on version H's night palette?" | M7 ("production equals the reviewed build") | Nothing to build; ENG-17 runs axe on both palettes. | Approved → move tokens upstream into `cureva-ui` `01-tokens.css`, re-copy, delete `palette-stone.css` import. Rejected → delete the import line before any main deploy. Either way delete the `curevanails-stone` Worker afterwards (it writes to production D1). |
| BLK-15 | **Q15** "When does booking open to founders, and when to everyone?" | S9 | `OFFER.bookingOpensDate` slot in home, welcome email ("We'll write on {{date}}"), countdown logic unchanged. | Set the date. |
| BLK-16 | **Q16** "Membership rules…" | S2 | Membership section component with rule rows rendering only filled answers; worked examples computed from `menu.ts` ("Essential $55 covers one Signature Manicure and adds one free $10 add-on") are arithmetic, not promises — can ship once Q16 confirms credit carries over. | Fill rules; "Join" pre-selects `membership` interest in the profile step. |

**Count (B): 16 items.**

---

### (C) OPERATIONS — the owner (or the engineer with the owner's accounts) outside code

**OPS-01 · Google Business Profile — start by 2 December (M13).**
1. Sign in to business.google.com with the account that will own the business long-term (Q10) — not a personal throwaway.
2. Add business: name "Cure Và" (exact brand form from BLK-12), category **Nail salon**, secondary **Facial spa**, **Eyelash service**.
3. Location: the full address from BLK-04; "I deliver goods and services to my customers" = no.
4. Phone +1 801 425 3581; website `https://curevanails.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`.
5. **Set the opening date to 15 March 2027 before requesting verification** (Info → Opening date).
6. Hours Mon–Sat 9:00–19:00 (confirm with Q19).
7. Request verification (video or postcard; allow 5+ business days). Keep signage/build evidence ready for a video verification.
8. After verification: add ≥ 10 real photographs (BLK-08), description (≤ 750 chars, no "pregnancy-safe"), seed 3–5 Q&A from the approved FAQ.
9. Send the profile URL to the engineer → `STUDIO.gbpUrl` (footer + `sameAs`).

**OPS-02 · Domain email that people read (M2, M22).**
1. Cloudflare dashboard → curevanails.com → Email → Email Routing (MX already points to Cloudflare routing).
2. Create `hello@` and `careers@` routes to the inboxes named in Q3; verify the destination addresses.
3. Send a message from an outside account to each; confirm receipt (M2 AC).
4. Decide `cureva.co`: it publishes a null MX, so nothing can arrive there — either let it lapse or redirect its website only.

**OPS-03 · Sending authentication and deliverability (M22).**
1. `wrangler email sending enable curevanails.com` (if not already) and confirm Cloudflare's DKIM records are published.
2. SPF today is `v=spf1 include:amazonses.com ~all` — check Cloudflare Email Service's required SPF/return-path settings and add them (one SPF record only).
3. DMARC exists at `p=quarantine` with reports to a third-party mailbox (`onsecureserver.net`) — confirm who reads them or point `rua` at a mailbox the owner reads.
4. SES (marketing campaigns): confirm production access (out of sandbox) and the configuration set → SNS → `https://admin.curevanails.com/api/webhooks/ses`.
5. Seed test: from `/mail` Compose → test send of `tpl-welcome` to Gmail, iCloud, Outlook addresses; record inbox/spam, SPF/DKIM/DMARC pass from "Show original".
6. Trigger the catch-up: temporarily mark one test row `ack_email_sent_at = NULL` and confirm the 5-minute cron re-sends it (M22 AC).

**OPS-04 · Instagram (and TikTok/Facebook if wanted) (M15).**
1. Create a business account under the studio's name; bio: one line + "Opening 15 March 2027 · Sugar House".
2. Bio link: `https://curevanails.com/?utm_source=instagram&utm_medium=social&utm_campaign=bio`.
3. Post at least nine posts (build progress, Vy, the chair, the menu card) before the handle goes on the site.
4. Send handles → `STUDIO.socials`.

**OPS-05 · Search Console (M14).**
1. Add domain property `curevanails.com` (DNS TXT via Cloudflare).
2. Submit `https://curevanails.com/sitemap.xml` after the R1 deploy; request indexing of `/` (or `/coming-soon`), `/recruit`.
3. Check Page indexing in a week: `/posts` should show the Cure Và title, `/preview-index` excluded.

**OPS-06 · Journal content on production (M7, S7).**
1. Production has 0 posts; dev has 10 in local D1. Choose: (a) re-enter the approved posts in `https://curevanails.com/_emdash/admin`, or (b) the engineer exports the post rows + media from local and imports to remote (needs a reviewed SQL/`emdash` CLI script; media to R2).
2. Before publishing: apply BLK-07 edits to "Nail care during pregnancy" and the two "our guests ask" excerpts; reword "how to be first to book" (Getting ready post) to "how to hear first".
3. If fewer than three posts are approved by 12 December: engineer removes Journal from navigation and the sitemap (M7 AC) — a one-line change in `VersionH.astro`/`Base.astro` nav + `sitemap.xml.ts`.

**OPS-07 · Partners (S6).** For each partner (Legacy Village, 2–3 prenatal providers/doulas, a prenatal yoga studio, neighbours): a link `https://curevanails.com/?utm_source=<partner>&utm_medium=partner&utm_campaign=preopen`, optional QR; ENG-13's channel filter shows their signups.

**OPS-08 · Real-device pass (M19).** On an iPhone (Safari + Instagram in-app browser) and an Android phone (Chrome + Instagram): open the Instagram bio link, dismiss the dialog by ×, by tapping outside, then reload; join with a test address you own; open the welcome email; tap each share button. Record results in the release checklist.

**Count (C): 8 items.**

---

## 3. R2 / R3 outline — prepare now

**R2 "Founders book first" (~15 Feb 2027).**
- **B1 (Mangomint capability)** — owner/engineer call with Mangomint this month: dollar-credit memberships, tiered free add-ons, two-provider bundles, a founders-only window (private link, client tag or promo code). Write the answers into `docs/product/03-booking.md`.
- **B3 one switch** — design now: `BOOKING_MODE = off | founders | public` var read by a `src/data/booking.ts`; `off` keeps the ENG-16 no-booking gate; `founders` renders the widget only behind a signed link (`/founders?t=<token>` minted per member, reusing `profile_token` mechanics); `public` restores the widget on the home (`git log -S Mangomint -- src/pages/early-access.astro`), adds `ReserveAction`, updates the GBP booking link. The truth gate becomes mode-aware.
- **B2 waitlist import** — CSV from ENG-13 already carries first name, interests, founding flag; confirm Mangomint's import columns and that the privacy policy (ENG-10/BLK-13) covers it.
- **B5 policies page** (`/policies`) skeleton like ENG-10, content from Q18.
- Membership page (S2/BLK-16) and gift-card interest (C3) as profile-step interests.

**R3 "Open" (15 Mar 2027).**
- Flip `BOOKING_MODE=public`; remove the countdown; JSON-LD hours become real; `/coming-soon` → 301 to `/`.
- **B6 review requests**: Mangomint's post-visit automation pointing at the GBP review link (no on-site testimonials until real).
- Weekly summary (ENG-13) gains bookings from Mangomint if an API/export exists.

---

## 4. Quality gates and release checklist

### 4.1 Gates (all must be green for R1)

| Gate | Tool / threshold |
|---|---|
| Build & types | `pnpm build`, `pnpm typecheck` — 0 errors |
| E2E display + flows | `pnpm test:e2e` in **Chromium and WebKit** (existing projects) incl. `truth.spec.ts`, `waitlist.spec.ts`, `analytics.spec.ts`, `a11y.spec.ts`; `home-mode` project if BLK-05 is answered |
| Email | `pnpm test:e2e:mail` (templates, send, unsubscribe, webhooks, settings, auth) |
| Accessibility | axe WCAG 2.1 AA: 0 violations on every public page, 390 + 1440, dialog open; keyboard-only completion of both forms; reduced-motion check (`emulateMedia({ reducedMotion: 'reduce' })` — no transitions on success panel/dialog) |
| Performance | Lighthouse mobile (simulated 4G) on `/coming-soon` (or `/`), `/recruit`, `/recruit/apply`: perf ≥ 90, a11y = 100, LCP < 2.5 s, CLS < 0.1, TBT < 200 ms |
| Truth | no booking CTA; hard banned-phrase list clean; third-party request allow-list; no console errors beyond the Turnstile allow-list |
| Cross-browser / device | Playwright WebKit + Chromium; OPS-08 on real iOS Safari, Android Chrome, Instagram in-app at 360/375/430 px; no horizontal scroll; tap targets ≥ 44 px (the current `/posts` tag chips and footer links measure < 32 px tall — fix in ENG-08 or file against L5) |
| Deliverability | OPS-03 complete: SPF/DKIM/DMARC pass on Gmail/iCloud/Outlook; welcome lands in inbox; catch-up demonstrated |
| Content | every content-review row answered or its claim absent (BLK-11); `docs/content-review.md` updated |

### 4.2 Release checklist (target: deploy 14 Dec, live 15 Dec)

1. **Freeze** 12 Dec 18:00 MT. All (A) PRs merged; (B) answers applied or their claims absent.
2. **Palette decision applied** (BLK-14): `src/styles/version-h.css` either has no `palette-stone.css` import or the tokens moved upstream. Do not deploy main until this is settled.
3. Gates 4.1 green on the release commit; record the Playwright HTML report and Lighthouse JSON in the PR.
4. **Back up production D1:** `npx wrangler d1 export curevanails --remote --output backups/d1-2026-12-14.sql` (store outside the repo — it contains PII).
5. **Run production DB scripts in order** (each idempotent; read each first):
   1. `npx wrangler d1 execute curevanails --remote --file scripts/cms-cleanup.sql` (EmDash "My Blog" title/tagline, stock widgets, terms, About menu item).
   2. `npx wrangler d1 execute curevanails --remote --file scripts/waitlist-v2.sql` (ENG-02).
   3. `npx wrangler d1 execute curevanails --remote --file scripts/analytics.sql` (ENG-07).
   4. `npx wrangler d1 execute curevanails --remote --file scripts/email-templates-r1.sql` (ENG-06).
   5. Verify: `SELECT value FROM options WHERE name IN ('site:title','site:tagline')` → Cure Và values; `SELECT subject FROM email_templates WHERE id='tpl-welcome'` → new subject; `SELECT COUNT(*) FROM waitlist WHERE ref_code IS NULL` → 0.
6. **Secrets/vars:** `ANALYTICS_SALT` on main, getready, admin (`wrangler secret put ANALYTICS_SALT [--config …]`); `TURNSTILE_*` present on main + getready; `HOME_MODE`/`FEATURE_*` vars as decided.
7. **Deploy, in this order** (admin first so templates/schema and cron are ready before traffic):
   1. `pnpm deploy:admin` → check `https://admin.curevanails.com/login`, `/mail/templates` shows the new welcome, cron logs (`wrangler tail --config wrangler.admin.jsonc`).
   2. `pnpm deploy` (main) → smoke below.
   3. `pnpm deploy:getready` → `https://getready.curevanails.com/` renders and its form posts.
   4. **Preview Worker `stone.curevanails.com`:** after BLK-14, `wrangler delete --name curevanails-stone` and remove `wrangler.stone.jsonc` + the `deploy:stone` script. Until deleted, never deploy it with a build that differs from main's offer copy — it writes real rows to production D1.
8. **Production smoke (read-only + one owned test signup):** `/` (302 or home), `/coming-soon`, `/recruit`, `/recruit/apply`, `/posts` (Cure Và title, approved posts or Journal hidden), `/privacy`, `/terms` → 200; `/favicon.ico` 200; `/preview-index` shows "March 15, 2027" and no "Book" button; one canonical per page; `curl -s https://curevanails.com/sitemap.xml` lists `/privacy`; JSON-LD validates in Rich Results Test. One signup with an owner-controlled address via an `/r/<code>` link → welcome arrives within 5 minutes with the share link; admin shows referral count 1 on the referrer; `/admin/analytics` shows the visit. Delete or mark the test rows afterwards.
9. **Search Console:** resubmit sitemap (OPS-05). **GBP:** confirm website link and that "Opening soon" is visible (OPS-01).
10. **Rollback:** `wrangler rollback` per Worker (admin, main, getready) to the previous version; D1 changes are additive columns/rows — the only destructive statements are the template deletes and CMS cleanup, both restorable from step 4's export.

---

## 5. Risks and assumptions

**Risks**
1. **Client answers arrive after 8 December.** Mitigation: every (A) item ships truthful defaults with unconfirmed values absent; R1 can launch with no offer, no reward text, no street address — weaker but honest. The two that most hurt conversion if missing: BLK-05 (homepage) and BLK-04 (address).
2. **Production drift.** Production today runs an older build (wrong `/preview-index` date, booking buttons, "New way" headline) and an unseeded CMS. The dev working copy contains an unapproved palette trial. A careless `pnpm deploy` either keeps the old embarrassments or ships the trial. Mitigation: checklist steps 2, 5, 7; the repo is not a git repository in this workspace — confirm where the release commit lives before 12 Dec.
3. **Shared production D1 across four Workers** (main, getready, admin, stone). Schema changes land for all at once; the lazy `ensure*Schema` pattern means the first request after deploy on *any* Worker runs `ALTER TABLE`. Mitigation: run the SQL scripts before deploying (step 5).
4. **Reversing the non-dismissible dialog (ENG-11)** contradicts a documented, tested design decision; the brief's M19 is treated as authoritative. If the owner disagrees, ENG-11 keeps everything except the Escape/backdrop change and M19 is closed with a reason.
5. **Referral abuse** (scripted signups to farm rewards). Mitigation: per-IP and per-referrer limits, disposable-domain list, reward only after the friend's first visit (to be stated in BLK-02 copy), owner reviews referral counts before honouring.
6. **Analytics in D1** grows ~50–100k rows by opening; queries on `(day, kind)` index are fine; retention job caps it. If volume surprises, switch writes to Workers Analytics Engine behind the same `analytics.ts` interface.
7. **Turnstile console noise** may block a strict "no console errors" gate; handled by an explicit allow-list rather than by disabling Turnstile.
8. **Email template upgrade** could clobber an owner edit if the owner edited but kept the old palette string; the `WHERE` clause is deliberately narrow (`September 2026` or `#f0fbff`), and step 4's backup restores it.
9. **Cloudflare Email Service vs SES split:** campaigns go via SES only; if SES is still in sandbox, S1 nurture emails will not reach members even though welcomes do. OPS-03 step 4 must be done before the first campaign.

**Assumptions**
- The brief's targets and requirement ids are authoritative where they conflict with older code comments (dialog, booking language).
- Prices, services, durations and tiers in `src/data/menu.ts` are confirmed facts (PRODUCT.md "Evidence on hand"); the phone number and hours are confirmed; the address beyond "Legacy Village, Sugar House" is not.
- No cookie banner is needed for first-party, cookieless analytics plus one functional 30-minute cookie (`cv_wl`) set only after a signup; this is a product assumption, not legal advice — include it in the attorney's review (BLK-13).
- Engineers can add dev dependencies (`@axe-core/playwright`, `@lhci/cli`) from npm.
- Dev on `localhost:4321` reflects the intended next build (except the palette trial).
- A8/A9 from the brief could not be reproduced headless; they stay on the real-device list (OPS-08).
