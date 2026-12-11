# Plan — declutter /coming-soon (stone palette preview, stone.curevanails.com)

Repo: `curevanails/`, branch `trial/palette-stone`. File touched: **only**
`src/pages/coming-soon.astro` (its own `<style is:global>` + markup). Do not touch
`design/version-h/**`, `WaitlistForm.astro`, `palette-stone.css`, the dialog, the scripts.

## Diagnosis (screenshot of stone.curevanails.com/coming-soon at ~1516px)
One screen, but **11 separate text objects** compete:
left: eyebrow · H1 (3 lines) · lede (3 lines) · boxed date plate · outline button ·
hiring sentence (2 lines) · "Read the Journal" link;
right panel: H2 (2 lines) · 2-line say (incl. the pending "gifts and surprises" claim) ·
price line · form · fine print;
foot: credit · phone · address · Privacy · Terms — and the address sits ~12px
higher than its neighbours (the `<span>` has no 44px min-height like the links beside it).
Two headlines ("A new way to experience…" / "Be among the first to experience…")
say the same thing twice. The price line and the date plate are boxed/loud for
secondary facts. Result: no clear first/second/third read.

## Target hierarchy (one read order)
1. H1 — the promise. 2. The waitlist panel — the one action. 3. The date — one quiet fact.
4. Hiring — a single quiet secondary door. 5. Foot — one aligned line.

## Changes

### Left column (`.cs-intro`)
1. **Eyebrow** unchanged (logic already picks place vs season).
2. **H1** unchanged (tested focus target `.cs-h`).
3. **Lede shortened** to ≤2 lines at desktop:
   `A waterless nail &amp; skin care spa — natural care, zero-gravity comfort, and a
   quiet hour to slow down.` Keep `.lede.cs-say`, `max-width:40ch`.
4. **Open-day plate → quiet inline fact**, not a boxed card. Keep the element and
   classes the test reads: `<p class="cs-openday"><b class="num">{OPENING_DAY}</b><span>Open day</span></p>`
   (e2e/design.spec.ts:590-608 needs `.cs-openday` containing OPENING_DAY and the `b` with
   tabular-nums). Restyle: no background, no box-shadow, no padding box;
   `display:flex; align-items:baseline; gap:.9rem;` `b` at `clamp(1.25rem,2.2vw,1.6rem)`;
   a 1px × 2.2rem `var(--border-hairline)` rule between b and span via `span::before`
   (inline-block, vertical-align middle) — or a left hairline on span with padding-left.
   The **countdown branch (`.cs-count`) stays as is** (only shows ≤60 days out).
5. **Hiring = one compact door.** Replace `.cs-cta` button + `.cs-hiring` sentence +
   `.cs-links` with ONE paragraph:
   ```html
   <p class="cs-door">Building the founding team &mdash; {hiringList}.
     <a href="/recruit" data-mag>See open roles <svg arrow…/></a></p>
   ```
   (hiringList stays computed from ROLES/CLAIMS exactly as now, so ROLE_PAGES truth
   gates keep working.) Style: `.8rem`, muted-foreground, `max-width:52ch`, link in
   foreground with the existing accent underline treatment, min-height 44px inline-flex.
   Journal link: append ` · <a href="/posts">Journal</a>` inside the same paragraph only
   when `ENABLED.journal` (keeps the feature, kills the orphan line).
   Separate the door from the date with `margin-top:2.2rem` and a 2.5rem hairline
   rule above it (`.cs-door::before` block, `width:2.5rem; height:1px; margin-bottom:1rem`).

### Panel (`#waitlist.cs-panel`) — the one action, fewer words
6. **H2** → `Join the <em>waitlist.</em>` (no second "experience" headline).
7. **Say** → one sentence: `We&rsquo;ll tell you first when booking opens.`
   **Remove** the `CLAIMS.giftsAndSurprises` clause from this page (pending claim; the
   fixme truth gate for "surprises" will now pass here). Leave the CLAIMS flag itself alone.
8. **Remove the price line** (`priceLine` + `.cs-prices`) from this page. Delete the
   now-unused `priceLine`/`manicure`/`others` consts and the `SERVICES` import only if
   nothing else uses them in this file. Prices stay on /preview-index's menu.
9. WaitlistForm unchanged (source="coming-soon", label "Join the waitlist").

### Foot (`.cs-foot`)
10. Fix alignment: give `.cs-contact span` the same `display:inline-flex;align-items:center;
    min-height:44px` as the links, and `.cs-foot{align-items:center}` (already) — verify
    the address baseline matches phone/credit/legal.
11. Group: credit left; contact (phone · address) centre; legal right. No content removed
    (phone/address are real evidence; the Gallacher credit is a brand commitment).

### CSS hygiene
- Delete now-dead rules: `.cs-cta`, `.cs-hiring`, `.cs-links`, `.cs-panel .cs-prices`,
  and the box styles on `.cs-openday` (keep `.cs-openday` selector, restyled).
- Tokens only (`hsl(var(--x))`, `var(--border-hairline*)`), no colour names.
- Keep the mobile band layout (≤899px) and the desktop 2-column grid; re-check
  `grid-row:1 / span 6` still spans the (now fewer) intro children — the intro now has
  eyebrow, h1, lede, panel, openday/count, door = 5 non-panel items → `span 5` is enough;
  keep `span 6` harmless or set to `1 / -1` with explicit rows. Verify the panel's bottom
  aligns with the door's bottom on desktop.

## Acceptance
- Desktop 1440: left reads H1 → 2-line lede → quiet date → small hiring door; right panel
  is H2 + one sentence + form + fine print. Text objects drop from 11 to ~7.
- Foot items share one baseline.
- 390px phone: band photo, then H1, lede, panel, date, door — nothing overflows.
- JS off: everything visible (existing noscript), dialog not shown.
- Tests that must still pass: e2e/design.spec.ts coming-soon block (578-840: openday/
  countdown, dialog, #waitlist panel, form data-wl-source), the careers-door dialog test
  (1168-1180), truth.spec ROLE_PAGES/OFFER_PAGES, a11y heading order (h1 then h2s).
- `npx astro check` passes.

## 7. COLOUR REVAMP (added 2026-12-01 — user: "UI màu sắc vẫn chưa ổn, revamp lại")
Diagnosis from the stone.curevanails.com screenshot: the page is beige on beige on beige.
The travertine scrim (`palette-stone.css` `html .cs-shot::after`) washes the whole photo to
the ground colour, so the room loses its daylight and depth; the ivory panel sits 1.17:1
from travertine, so the one action has no mass; olive appears only in the H1's `<em>`;
the boxed date plate and outline button add more beige rectangles. Nothing is darkest,
nothing leads.

Direction — stays inside the Stone palette (travertine / ivory / charcoal / matte olive),
tokens only, all in coming-soon.astro's own `<style is:global>` (palette-stone.css untouched):
1. **The waitlist panel becomes the olive anchor**: add `on-olive` to `#waitlist.cs-panel`
   (`class="cs-panel on-olive"`). `.on-olive` (palette-stone.css) re-declares every token, so
   the H2, copy, field, fine print and button re-theme automatically: ivory text, light-oak
   `<em>`, ivory chip button with charcoal label. Same decision /preview-index already made
   for its join card (`card join-card on-olive`). Panel shadow: `var(--sh-d)`.
   Keep `background:hsl(var(--card))` → on-olive that is the deeper #4E5642; switch it to
   `hsl(var(--background))` (#565E4A) so the panel reads as the olive ground itself, with a
   1px `var(--border-hairline)` inset.
   Check: WaitlistForm success/error states and the `.input` underline on olive
   (palette-stone.css sets underline = muted-fg/.8 → on olive #DCD4C4 at .8, ≥3:1).
2. **Let the room keep its daylight.** Override the scrim in the page (needs `html` prefix +
   later source order or higher specificity than palette-stone's `html .cs-shot::after`; use
   `html body .cs-shot::after`):
   - desktop ≥900px: `linear-gradient(90deg, hsl(var(--background) / .9) 0 22%,
     hsl(var(--background) / .55) 42%, hsl(var(--background) / .08) 64%, transparent 80%)`
     — copy column covered, right half (where the olive panel sits) near full photo.
   - phone (<900px) keep palette-stone's measured stops (lede contrast 4.4:1 was measured
     there) — do not lighten the phone scrim.
   - `.cs-shot img{filter:saturate(1.08) contrast(1.03)}` for a touch of warmth back.
   Re-measure lede (`.cs-say`, foreground) contrast over the photo at 1440: must stay ≥4.5:1
   (sample the darkest/lightest pixel behind it); if not, raise the 22%/42% stops.
3. **Olive as the thread, used three times only:** H1 `<em>` (already), the open-day `b`
   (`color:hsl(var(--accent))`), and the hiring link underline (accent, already). The
   eyebrow stays charcoal.
4. **Foot:** a 1px `var(--border-hairline)` top rule on `.cs-foot` (padding-top 1rem) so it
   reads as a base line rather than text floating on the floor.
5. Dialog (`.ask`) unchanged.
Acceptance additions: at 1440 the olive panel is the darkest mass on screen; the right
half of the photo shows its real daylight; no text below 4.5:1 (large text 3:1);
`e2e/design.spec.ts` cursor-contrast check on /coming-soon still passes (the custom cursor
over an olive panel — check CursorGround / `data-ground` handling).

## 8. AMENDMENTS after Fable verification (override §§1–7 where they conflict)
1. **Hiring stays a first-class door (PRODUCT.md):** keep the existing
   `<a class="btn btn--outline" href="/recruit" data-mag>Join the founding team</a>` as the single
   hiring object. Delete the `.cs-hiring` sentence and the `.cs-links` paragraph. No `.cs-door`.
   Remove `hiringRoles`, `hiringList`, the `ROLES` import (role list lives on /recruit).
2. **Journal link** moves into the foot's `.cs-legal` nav, only when `ENABLED.journal`.
3. **Keep the gifts clause** exactly as is (`CLAIMS.giftsAndSurprises`, owner decision —
   do NOT remove it; keep the `CLAIMS` import). Panel copy:
   H2 `Be first to <em>know.</em>`; say `Join the waitlist and we&rsquo;ll email you when booking opens.{CLAIMS clause}`.
4. **Lede:** `A waterless nail &amp; skin care spa &mdash; natural care, zero-gravity comfort, and a quiet space to slow down.` keep `max-width:46ch`.
5. **Grid:** leave `grid-row:1 / span 6` as is.
6. **Open-day restyle:** also delete its `@media (pointer:coarse)` background rule and rewrite
   its comment (it no longer mirrors the countdown plate). Countdown `.cs-count` untouched.
7. When deleting `.cs-links`, edit the grouped selectors (`.cs-contact a,.cs-legal a,.cs-links a`)
   — remove only `.cs-links a` from them.
8. Price line removal stands (remove `priceLine`, `manicure`, `others`, `SERVICES` import if unused).
9. No `data-mag` on inline text links.

## 9. AMENDMENTS to §7 after Fable verification
1. The scrim override `html body .cs-shot::after` goes ONLY inside `@media (min-width:900px)`.
   Phone stops untouched.
2. Add a bottom layer to that same desktop `::after` (first in the list):
   `linear-gradient(0deg, hsl(var(--background) / .9), transparent 9rem)` so the foot reads.
3. Column-aware stops: at 900–1199px hold the copy cover longer:
   `linear-gradient(90deg, hsl(var(--background) / .9) 0 30%, hsl(var(--background) / .6) 56%, hsl(var(--background) / .1) 74%, transparent 88%)`;
   ≥1200px use the §7 stops (0 22% / .55 42% / .08 64% / transparent 80%).
4. Drop the cursor-contrast acceptance line (no such check for /coming-soon).
5. No opacity on the olive panel's fine print.
