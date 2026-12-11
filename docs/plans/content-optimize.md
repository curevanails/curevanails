# Plan — site-wide content pass ("rà soát toàn bộ content, optimize một chút")

Source: `docs/plans/content-inventory.md` (360 items, 63 observed issues, file:line refs).
Scope = a light, safe copy pass. **Out of scope (owner/client decisions, leave text as is):**
everything in `docs/content-review.md` — offer benefits / "first 100" / priority booking /
booking event, gifts & surprises, "this fall", "private, gender-inclusive", "what we use" +
every "free from" chip, founder badge year, "cleaner, more hygienic…", the anonymous
recruit quote, the Journal (CMS) copy, photo captions of "our room". Also out: layout/
structure changes, /home's visit section, robots/noindex mechanics, JobPosting dates.

Verify every edit against e2e before making it: if a spec matches the exact old string
(getByText/getByLabel/regex), either skip that edit or note it — **do not edit tests**.

## A. Truth fixes (not on the pending list; each makes the copy say only what is true today)
1. `preview-index.astro:~258` "Booking opens before the doors do." → "The waitlist hears first when booking opens." and `:~520` closing "The waitlist books first." → "The waitlist hears first."
2. "our clients" as if they exist → future/guest framing:
   `preview-index.astro:~497-503` and `home.astro:~436-443` careers copy:
   "not just for our clients" → "not just for our guests"; "The same air our clients get, for the whole shift." → "The same air our guests will breathe, for the whole shift."
   Leave the founder's quote ("clients can relax") untouched — it is her words.
3. `recruit/apply.astro:~313` button "Visit the lounge" → "See what we’re building" (link unchanged).
4. Unreviewed product-performance claim: `preview-index.astro:~79` and `home.astro:~63-64` — delete the sentence "Colour holds longer for the same reason." and change the tag "Longer wear" → "No soaking bowl".
5. `recruit/apply.astro:~291` "Your data is securely processed and reviewed only by our hiring team." → "Only our hiring team reviews your application."
6. `src/data/menu.ts:~130` "Book anything" → "Spend it on anything" (matches /home already).

## B. Consistency
7. **US English** in visible copy (studio is in Utah): colour→color, colours→colors, odour→odor, odours→odors, favours→favors, licence→license, neighbourhood→neighborhood (visible strings only — not CSS classes, ids, comments, or code identifiers). Files per inventory §I.53: home.astro, preview-index.astro (incl. PROMISES "Low odour" → "Low odor", LAYERS "Colour, first/second pass", "Colour going on…"), recruit.astro, privacy.astro, studio.ts if visible.
8. **Brand**: preview-index quote "CURE VÀ" → "Cure Và".
9. **Dates**: footer `VersionH.astro:~273` use `OPENING_DAY` ("March 15, 2027") instead of `OPENING_DAY_DMY`; `privacy.astro:~19` and `terms.astro:~14` "29 November 2026" → "November 29, 2026". Leave "Spring 2027" where it is used as a season.
10. **Address punctuation**: visible "Legacy Village, Sugar House UT" → "Legacy Village, Sugar House, UT" (home, preview-index, VersionH, meta descriptions, coming-soon/getready/waitlist descriptions).
11. **Role lists** in careers blurbs that name only two roles (`getready.astro:~178`, `home.astro:~439`, `preview-index.astro:~500`): name all four from roles.ts — "nail technicians, estheticians, lash & brow specialists and cosmetologists" (keep the existing `<b>` emphasis pattern).
12. **Typographic apostrophes**: straight `'` → `’` in visible strings of `src/data/roles.ts` and `recruit/apply.astro` (only text nodes/strings shown to users; not attribute selectors or JS).
13. **apply.astro casing**: `<title>`/meta "Career Application" → "Career application" to match the h1. Field labels Title Case → sentence case ("First name", "Email address", "Phone number", "Expected graduation date", "Submit application") ONLY if no e2e spec selects them by that exact text; otherwise skip and list.
14. "Upload your Resume" → "Upload your résumé" (matches privacy + aria-label) — same e2e guard.

## C. Duplication / wordiness
15. `waitlist.astro:~99-107`: the "first 100" promise is stated twice in one block — delete the second sentence ("Only the first 100 subscribers get founding perks"), keep the list intro. (Removing a duplicate, not changing the claim.)
16. `getready.astro:~172` second "We’re creating the kind of … we always wished existed" → "A studio built as carefully for the people who work in it as for the people who visit." (first instance at :94 stays).

## D. SEO / meta
17. Titles: `getready.astro` "Get ready — Cure Và" → "Get ready for Cure Và — Opening Spring 2027" (use OPENING_SEASON); `waitlist.astro` "Waiting list — Cure Və" → "Join the Cure Và waitlist"; `preview-index.astro` title "Cure Và" → "Cure Và — Waterless nail & skin care in Sugar House". Keep each ≤ 60 chars.
18. `404.astro`: add a description "This page doesn’t exist. Find Cure Và’s opening news and waitlist from the homepage." (if the layout accepts one).
19. `Seo.astro:~61` default og:image:alt "The Cure Và lounge in morning light" → "Cure Và — waterless nail and skin care in Sugar House, Utah" (no claim about a lounge).

## E. Stray / data
20. Delete `src/pages/aitlist.astro` (0-byte stray creating `/aitlist`) — confirm it is 0 bytes and unreferenced first.
21. `src/data/opening.ts:12` `OPENING = new Date("2027-03-15T09:00:00Z")` is 3 am Mountain → `new Date("2027-03-15T09:00:00-06:00")` (MDT; DST starts Mar 14 2027). `OPENING_ISO` still yields 2027-03-15. Update the comment.
22. `docs/content-review.md`: mark the two stale rows as "no longer on the site" (the "Hosts" line on /coming-soon, and the old small print with "priority booking") — append "(no longer shown — 2026-12-01)" rather than deleting rows.

## Acceptance
- Every changed string listed in the coder's report with file:line, old → new.
- No pending (content-review.md) text altered except removal of the duplicate in C15.
- `grep -rn "colour\|odour\|favours\|licence" src --include=*.astro --include=*.ts` shows only code/comments.
- `npx astro check` passes; `pnpm build` succeeds.
- Browser spot-check: /preview-index, /coming-soon, /recruit/apply, /getready, /waitlist, /privacy render; /aitlist 404s.

## AMENDMENTS after Fable (override the items above)
- **B9:** footer date only — `VersionH.astro:~273` AND `Base.astro:~339` use `OPENING_DAY`. SKIP privacy/terms date (pinned by e2e/legal.spec.ts:59).
- **B10:** the footer address is a template `{neighbourhood} {region}` at `VersionH.astro:~247` and `Base.astro:~314` → put the comma in the template. Also both description copies at `coming-soon.astro:~69` and `:~72`. Do NOT rename the `neighbourhood` property (B7 is visible strings only).
- **B13:** SKIP the submit button label ("Submit Application", pinned by recruit-apply.spec.ts:302). Field labels + title are fine.
- **B14:** after the change, the visible label and the `aria-label="Résumé file"` must match in spelling.
- **A1:** only DELETE "Booking opens before the doors do." (`preview-index.astro:~258`); add nothing there. The `:~520` closing change stands.
- **A6:** after menu.ts change, remove the now-dead "Book anything" → "Spend it on anything" remap at `home.astro:~48`.
- **B8:** note in the report that it edits the founder quote's brand spelling only (matches home.astro:59).
- **B11:** on getready the roles are badges (`getready.astro:~178-179`) → add two badges (Lash & Brow Specialists, Cosmetologists) in the same pattern.
- **C16:** use "Built not just for our guests, but for the professionals who care for them."
- **D17:** titles are suffixed " — Cure Và" by the layout. Pass: getready `Get ready — Opening ${OPENING_SEASON}`; waitlist `Join the waitlist`; preview-index `Waterless nail & skin care in Sugar House`.
- **Add:** `preview-index.astro:~272` waitlist fine print → use `OFFER.finePrint` from offer.ts (import OFFER if needed).
- **Add (doc only):** append rows to `docs/content-review.md` for: /home "How a visit goes" room description (home.astro:51-56); "the cheapest way to reduce exposure" (home.astro:70); the /home pregnancy block (home.astro:306-318).

## F. Instagram (user request 2026-12-01): add https://www.instagram.com/cureva.utah.nails — the studio's ONLY social
1. `src/data/studio.ts`: `socials.instagram: "https://www.instagram.com/cureva.utah.nails"`; add a sibling `instagramHandle: "@cureva.utah.nails"` next to `socials` (or derive it from the URL in one helper `studioInstagram()` returning `{url, handle} | null` exported from studio.ts — preferred, so pages don't parse URLs).
2. **Don't let one icon look lonely** — wherever socials render, a single profile is shown as an icon + handle, not a bare icon or a bare word:
   - `/coming-soon` foot (`coming-soon.astro` `.cs-soc` block, ~:407): replace the icon-only list with one pill link `.cs-ig`:
     `<a class="cs-ig" href={ig.url} target="_blank" rel="noopener noreferrer" aria-label="Cure Và on Instagram, @cureva.utah.nails">`
     a 30px circle (`background:hsl(var(--foreground)); color:hsl(var(--background))`) holding the existing Instagram glyph (16px, stroke 1.6), then the handle text (`.76rem`, weight 600, `hsl(var(--foreground))`), then a small ↗ arrow (10px, muted).
     Pill: `display:inline-flex;align-items:center;gap:.55rem;min-height:44px;padding:.3rem .9rem .3rem .3rem;border-radius:999px;box-shadow:inset 0 0 0 1px var(--border-hairline);` hover: `box-shadow:inset 0 0 0 1px hsl(var(--accent))` + arrow `translate:2px -2px` (transition .3s var(--ease), reduced-motion off). Focus-visible ring per page convention.
     Place it in the foot's right group beside the legal nav (foot keeps one baseline; wrap OK on phone). Keep the multi-icon code path working if TikTok/Facebook are ever added (render the pill when exactly one profile, the existing icon row when more).
   - `VersionH.astro` footer Contact list (~:290) and `Base.astro` footer Connect list (~:359): render Instagram as an inline link with the 14px glyph before the handle text ("@cureva.utah.nails") instead of the bare word "Instagram"; `aria-label="Cure Và on Instagram"`; tokens only; keep the existing `.foot a` sizing.
3. `LocalBusinessLd.astro`: if it emits `sameAs`, include the Instagram URL (check it reads STUDIO.socials).
4. e2e: check `truth.spec.ts` allowed-hosts — a plain outbound `<a href>` makes no request, so it should be fine; confirm nothing asserts "no social links".

### F — amendments after Fable
- Footer links (VersionH + Base): `aria-label="Cure Và on Instagram, @cureva.utah.nails"` (label-in-name). Glyph svg `width="14" height="14"` + CSS `flex:none`, gap .45rem; keep it as `li > a`.
- /coming-soon foot: wrap `<nav class="cs-legal">` and the `.cs-ig` pill in a new `<div class="cs-right">` (`display:flex;align-items:center;flex-wrap:wrap;gap:.4rem 1rem`). The pill is NOT inside the Legal nav.
- The ↗ is an `aria-hidden` SVG, not a text glyph.
- `.cs-ig:focus-visible{outline:2px solid hsl(var(--ring));outline-offset:2px}`.
- `instagramHandle` / helper lives outside `socials` (studioSameAs reads socials.* URLs).
