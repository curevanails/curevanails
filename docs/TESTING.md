# Testing — the E2E suite

End-to-end tests for the two flows that touch applicant data: the public
**Hiring Form** (`/recruit/apply` → `POST /api/recruit`) and the **admin
dashboard** (`/admin`, the recruit pipeline at `/admin/recruit`, and its
`/admin/file`, `/admin/update` endpoints).

They run with [Playwright](https://playwright.dev) against the **built
Cloudflare Worker** — not the dev server — so they exercise the real endpoints
with live local D1 + R2 + KV bindings.

Field-level details of what's being tested live in [`RECRUIT.md`](RECRUIT.md)
and [`ADMIN.md`](ADMIN.md).

---

## 1. Running the tests

```bash
pnpm test:e2e            # build the Worker, preview it, run every spec
pnpm test:e2e:ui         # the same, in Playwright's interactive UI
```

Target a single file or test:

```bash
npx playwright test e2e/recruit-apply.spec.ts
npx playwright test e2e/admin.spec.ts -g "resume download"
```

First run only:

```bash
npx playwright install chromium
```

### How the server is started

`playwright.config.ts` runs `pnpm build && pnpm preview` on `E2E_PORT` (default
`8788`) via Miniflare, and waits for `/recruit/apply` to respond. Miniflare loads
`.dev.vars`, so the admin credentials and other secrets are available.

- **Reuse a running server** while iterating: start `pnpm preview --port 8788`
  yourself and Playwright reuses it (`reuseExistingServer`, local only) — this
  skips the ~30 s rebuild between runs. Rebuild manually after changing source.
- The preview uses the built Worker, so **rebuild after editing `src/`** — a
  stale `dist/` will test old code.

---

## 2. Layout

| File | Covers |
| --- | --- |
| `e2e/helpers.ts` | Shared fixtures, selectors, `fillApplication()`, `devVar()`, `e2eEmail()`, `execRetry()` |
| `e2e/recruit-apply.spec.ts` | The Hiring Form UI + `POST /api/recruit` (incl. attribution columns and `cv:track` funnel events) |
| `e2e/admin.spec.ts`, `e2e/admin-interview.spec.ts` | Auth gate, dashboard widgets, recruit pipeline, `/admin/waitlist` + CSV, `/admin/file`, `/admin/update`, the interview email on status "contacted", the email dashboard's pages |
| `e2e/waitlist-api.spec.ts`, `e2e/waitlist-ui.spec.ts` | `POST /api/waitlist` (attribution, referral, profile token, disposable domains), `/api/waitlist/profile`, the success panel (share link, profile step) with JavaScript on and off |
| `e2e/analytics.spec.ts` | `/api/event`, page-view recording, privacy exclusions, `/admin/analytics` |
| `e2e/home.spec.ts`, `e2e/legal.spec.ts`, `e2e/seo.spec.ts` | `/home` and `HOME_MODE`, `/privacy` + `/terms`, sitemap and head tags |
| `e2e/design.spec.ts` | The display gate: every page in `PAGES` (including `/privacy`, `/terms`, `/home`) at 1440 and 390, with and without JavaScript, SEO head, cursor, accordion, month picker. Also runs in WebKit |
| `e2e/truth.spec.ts` | The truth gates (section 5): no booking, banned phrases, allowed requests, console, privacy link; plus the pending (`test.fixme`) list |
| `e2e/a11y.spec.ts` | Keyboard-only completion of both forms, reduced motion, one h1, accessible names, alt text, landmarks; the axe scan is a `test.fixme` (section 6) |
| `e2e/global-teardown.ts` | Deletes the rows real-API tests insert (`job_applications` by surname, `waitlist` by `e2e+%@example.test`) |

### What each spec proves

**`recruit-apply.spec.ts`**

- Every required field, alone, blocks submission (client-side).
- Field data rules (digits in names, letters/length in phone, bad email,
  malformed graduation date, wrong/oversized resume).
- Happy paths against the **real API** — full application, all-optionals-omitted,
  portfolio link instead of a resume — persist and show the confirmation.
- Resilience — server `500`, mapped field errors, network abort, and the
  double-submit guard — using route interception (no DB writes).
- Server-side validation hit **directly** against `POST /api/recruit`, bypassing
  the browser, to prove the endpoint is the real boundary.

**`admin.spec.ts`**

- **Auth gate:** every admin path (`/admin`, `/admin/recruit`, `/admin/waitlist`,
  `/admin/mail`, `/admin/file`, `/admin/update`) redirects to the login form
  without a valid session; wrong
  credentials and a forged cookie are rejected; logout ends the session.
- **Dashboard:** a seeded application appears with its fields; expand, search,
  and empty-search behave.
- **`/admin/file`:** downloads the resume as an attachment; refuses keys outside
  `recruit/`, path traversal, and missing objects.
- **`/admin/update`:** status and recruiter notes persist across a reload;
  unknown status, missing id, and non-JSON bodies are rejected.

---

## 3. Conventions worth knowing

**Selectors on `/recruit/apply`.** The form has no wrapper `id`, and its
checkboxes/radios are visually hidden (`opacity:0; width:0; pointer-events:none`)
behind a styled `.mk` span. Playwright's `check()` refuses hidden inputs, so the
helpers **click the wrapping `<label>`** instead — exactly what a user does.
Stable hooks are the `.js-*` classes and `data-name` groups, centralised in
`SELECTORS` in `helpers.ts`.

**Success is a CSS class, not navigation.** The form swaps in `.js-done.show`;
tests assert on that rather than a URL change.

**Test data must be valid.** Names reject digits — so fixture names are letters
only (`E2E_SURNAME = "Zzteststub"`, and admin seed names strip non-letters).
Don't reintroduce an `e2e`/`2` prefix into a name field.

**Real-API rows are matched by surname for cleanup.** Email is optional (one
test omits it), so `global-teardown.ts` deletes by `last_name = E2E_SURNAME`, not
by email. Any new real-API test must submit with that surname or it will leave a
row in local D1 (and in the local admin dashboard).

**Waitlist signups: `e2eEmail()` and one IP each.** Use `e2eEmail()`
(`e2e+<uuid>@example.test`) so teardown can delete the row. `/api/waitlist`
allows 5 signups per IP per 10 minutes, so every signup sends its own
`CF-Connecting-IP`: API posts set the header directly (and carry
`"cf-turnstile-response": "e2e-placeholder"`); browser signups add it with
`page.route(/^http:\/\/localhost:\d+\//, …)` so it goes to our origin only,
because Turnstile's servers reject a forged header (see `signUp` in
`waitlist-ui.spec.ts`). Wait for the Turnstile token before submitting
(`submitApplication()` does for the apply form). Read rows back with
`execRetry()`, which retries while the preview holds the SQLite lock.

**The e2e user agent.** Both Playwright projects append ` CureVaE2E` to the
user agent. Analytics ignores that UA, so test traffic never reaches
`analytics_events`; `analytics.spec.ts` posts with another UA when it needs a
row.

**Preview on another port.** `E2E_PORT=8791 npx playwright test …` runs the
suite beside another preview. A build rewrites `dist/`, which every running
preview serves, so build once and reuse the server.

**Admin credentials.** `admin.spec.ts` reads `ADMIN_USERNAME` / `ADMIN_PASSWORD`
via `devVar()` — `process.env` first, then `.dev.vars`. With no password the
admin area is 404 by design, so the whole file **skips** rather than fails.

---

## 4. CI

`playwright.config.ts` already switches for CI (`process.env.CI`): retries,
single worker, and the `github` + `html` reporters. Provide the same secrets the
preview needs — `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and any others in
`.dev.vars` — as CI environment variables (they take precedence over the file).
CI's local D1 is ephemeral, so teardown is a no-op there.

---

## 5. Truth gates (`e2e/truth.spec.ts`)

"Say only what is true" as tests. For `/`, every `PAGES` path, `/privacy`,
`/terms`, `/home`, `/preview-index` and the first two Journal posts, at 390 and
1440:

- **No booking.** No link or button whose name matches `/\bbook(ing)?\b/i`, no
  `ReserveAction`, no `mangomint` in the HTML. (Journal post cards are exempt
  from the link rule; their excerpts are covered by the pending list.) This is
  the no-booking gate the Verify list in `AGENTS.md` refers to.
- **Banned phrases:** `cureva.co`, `September 2026`, `December 2026`, `My Blog`,
  `Thoughts on building for the web`, and the old waitlist discount promise
  (`/10% off (your|the) first|first (visit|booking|appointment)[^.]*10%/i`).
  The bare phrase "10% off" is allowed: the membership tiers in
  `src/data/menu.ts` come from the client's menu PDF and are confirmed.
- **Requests** go only to our origin, `fonts.googleapis.com`,
  `fonts.gstatic.com`, `challenges.cloudflare.com` (pages with a Turnstile
  widget) and Google Maps hosts (`/recruit/apply` only).
- **Console:** no errors, except an allow-list for Turnstile and Maps.
- **Every form** (the site-search form aside) has a link to `/privacy` in or beside it.

### The pending list

Copy the owner has not had the client confirm stays live (`CLAIMS` in
`src/data/studio.ts` defaults to true; `OFFER.benefits` in `src/data/offer.ts`
is populated). A test that asserts a phrase is absent cannot pass until its flag
is off, so each is a `test.fixme` naming the flag, and shows as skipped in the
report: `first 100` and founding-member / priority-booking wording
(`OFFER.benefits`), `surprises` (`CLAIMS.giftsAndSurprises`), `this fall`
(`CLAIMS.interviewSeason`), `Hosts` (`CLAIMS.hostsRole`), `Be first through the
door` on `/waitlist`, and `safe for expecting` / `safe through pregnancy` /
`first to book` in the Journal and on `/preview-index`.

**To promote a pending gate:** set its flag to false (or null the offer), change
`test.fixme` to `test` in `truth.spec.ts`, and run it. If the client confirms the
copy instead, delete the entry and record the confirmation in
[`content-review.md`](content-review.md).

---

## 6. Accessibility (`e2e/a11y.spec.ts`)

Without axe: keyboard-only completion of the waitlist form (on
`/coming-soon#waitlist`, because the first-visit dialog does not open on a hash
arrival) and of `/recruit/apply` (the graduation field is set directly and the
optional résumé skipped, the two things a Tab walk cannot do), the dialog's
focus containment and Escape, reduced-motion checks on the dialog and the
success panel (no transform/opacity transition or animation longer than 0.01s;
the page is switched with `page.emulateMedia`, since the `reducedMotion` context
option was not honoured by the local headless shell), and for every public page
at 390 and 1440: exactly one `h1`, a `main` landmark, an accessible name on
every control and link, `alt` on every image.

**axe is not wired up.** `@axe-core/playwright` is not a dependency; adding it
is the owner's call. The scan (WCAG 2a/2aa/21aa on every page at both widths,
the dialog open, the waitlist success state) is a `test.fixme` with the code in a
comment. Contrast on both Stone grounds is the condition the PO review sets for
shipping the Stone palette.
