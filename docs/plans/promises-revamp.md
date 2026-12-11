# Plan — revamp the "Cure Và promises" section (/preview-index)

User: "revamp lại cái này, không nhất thiết phải theo UI" — the icon-arc built from the
reference reads as a generic icon row (seven same-size circles + label + caption = the
"icon + heading + text" scaffold the craft floor refuses), the arc leaves a big empty band,
and it is the only section on the page with no photography. Keep the SAME seven promises
and copy (they are vetted against PRODUCT.md); replace the presentation.

Files: `src/pages/preview-index.astro` (the `PROMISES` const + the `#promises` section
markup), `src/styles/home.css` (replace the whole `PROMISES` block appended at the end).
Nothing else. Keep `id="promises"`, `aria-labelledby="prH"`, `SHOW_VISIT` untouched.

## Concept — "the care label"
An apothecary / care-label list beside one photograph that changes with the row you're on.
It speaks the brand's clean-product world (labels, ingredients, "what's in it") instead of
icon-grid marketing, and gives the section the image weight every other section has.

### Desktop (≥ 960px): two columns, `grid-template-columns: .85fr 1.15fr`, gap clamp(2.5rem,5vw,5rem), `align-items:start`
- **Left — the photograph** (`figure.pr-fig`), `position:sticky; top:calc(var(--nav-h) + 2rem)`,
  aspect-ratio 4/5, radius `var(--radius-lg)`, overflow hidden. Seven `<img>` stacked
  (absolute, inset 0, object-fit cover), only the active one opaque. A `figcaption`
  bottom-left on a small `hsl(var(--background) / .82)` chip shows the active promise name
  (`.mono`-sized label, foreground ink).
- **Right — heading + label**:
  - `<h2 class="h-lg" id="prH" data-r>Seven things we <em>promise.</em></h2>`
  - lede (existing copy) `.lede`, max 46ch, margin-top 1.1rem.
  - `<ol class="pr-list" role="list">` margin-top clamp(2rem,4vw,3rem), top border
    1px `var(--border-hairline)`. Each `<li class="pr-row">`:
    - grid `grid-template-columns: 2.25rem auto 1fr auto; align-items:baseline; gap:0 1rem`,
      padding 1.15rem 0, bottom border 1px `var(--border-hairline)`.
    - col 1: the existing icon SVG at 26px (`.pr-ico`, color `hsl(var(--accent))`,
      align-self:center).
    - col 2: name `<h3 class="pr-name">` Fraunces, `clamp(1.25rem,1.9vw,1.6rem)`, weight 300,
      `letter-spacing:-.01em`, `font-variation-settings:"opsz" 72`.
    - col 3: dotted leader — `<span class="pr-lead" aria-hidden="true">` with
      `border-bottom:1px dotted hsl(var(--muted-foreground) / .45); height:0; align-self:center; margin-top:.35em`.
    - col 4: `<p class="pr-say">` muted-foreground, .9rem, text-align right, max-width 24ch.
    - Row `data-r="fade"` with stagger `--d: i*50ms`.
- **Interaction, CSS only (works with JS off):** first image is the default.
  `.pr-wrap:has(.pr-row:nth-child(N):hover, .pr-row:nth-child(N):focus-within) .pr-fig img:nth-child(N)`
  becomes active (generate 7 rules, N=1..7) and the default image deactivates when any row
  is hovered: `.pr-wrap:has(.pr-row:hover) .pr-fig img:first-child{opacity:0}` then the
  matching nth rule (including N=1) sets opacity 1. Captions: seven `<span>`s in the
  figcaption, same nth logic. Row hover state: name shifts `translate: .35rem 0` and the
  icon goes `hsl(var(--foreground))`; transitions `.5s var(--ease)` on opacity/translate
  only, inside `prefers-reduced-motion:no-preference` (opacity crossfade may stay for
  reduced motion but make it instant).
  No tabindex on rows (they are not controls); keyboard users just get the default image —
  acceptable, the image is decorative to the list (each img `alt=""` except the first,
  which gets a real alt; figure `aria-hidden` is NOT used so the first alt is read).
  Actually simpler/a11y-correct: all seven imgs `alt=""` and the figure `aria-hidden="true"`
  — the content is the list. Do that.

### Tablet/phone (< 960px)
- Single column: heading, lede, then the figure (not sticky) at aspect 16/10 showing the
  first image only (others `display:none`), then the list.
- Row grid becomes `2rem 1fr`: icon | name; `.pr-say` drops to row 2 col 2, left aligned,
  margin-top .25rem; leader hidden.
- No horizontal scroll at 375px.

## Data — extend `PROMISES` (keep k? remove `k`, it was arc-only)
Add `img: [src, w, h]` per item (real dimensions, all in public/img):
| name | img |
|---|---|
| Non-toxic | /img/d-oil.webp 1100×1375 |
| Waterless | /img/d-linen.webp 1200×1798 |
| Natural nails | /img/d-nails-b.webp 1200×1600 |
| One visit | /img/d-spa-light.webp 1600×2400 |
| Low odour | /img/d-leaf3.webp 1200×1800 |
| Zero-gravity | /img/g-chair.webp 1200×800 |
| Mothers in mind | /img/d-rest.webp 1400×933 |
(Do not use d-ripple — water imagery contradicts "waterless".) Images `loading="lazy"
decoding="async"` with width/height attributes.

## Remove
The whole old `.pr-frame / .pr-head / .pr-row(grid of 7) / .pr / .pr-in / .pr-ring /
.pr-name / .pr-say` block and its media queries. Class names may be reused but the old
rules must be gone (no stale `.pr-row` grid of 7).

## Rules
Tokens only (`hsl(var(--x))`, `var(--border-hairline)`), no colour literal. No eyebrow,
no numbers. Heading ends with `<em>`. `data-r` never on an element that also gets a
`translate`/transform from this CSS (put hover translate on `.pr-name`, data-r on `li`).
Motion per CLAUDE.md: transform/opacity only, separate `translate` property.

## Acceptance
- 1440: photo left (sticky while the list scrolls past), label list right; hovering
  "Zero-gravity" shows the chair photo and its caption; no row overflow.
- 768 / 375: single column, no horizontal scroll, descriptions under names.
- JS off: list and first photo visible (VersionH noscript restores data-r).
- `npx astro check` passes.

---
## REVISION 2 (after Fable) — SUPERSEDES everything above except "Files", "Rules", and the seven promises' names/says/icons
Fable blocked v1: with the visit hidden, promises sits right under the manifesto, which is
already a two-column block with a 4/5 crossfading photo stack + caption chip using the SAME
images; the page already has three "pick a row → photo crossfades" devices (.mani-stack,
.na-shot, .mlist/#mfloat) and .mrow already is the hairline-row-with-hover. So: **no photo,
no :has() crossfade, no hover.** The section becomes the page's one type-only rest between
two photo sections.

### Concept — a literal care label (the tag sewn into a garment / tied to an apothecary bottle)
Centred on the travertine ground: one ivory tag, `max-width:46rem`, `margin-inline:auto`.
- `.pr-tag`: `background:hsl(var(--card)); color:hsl(var(--card-foreground));`
  `box-shadow:inset 0 0 0 1px var(--border-hairline), var(--sh);` `border-radius:var(--radius-lg);`
  `padding:clamp(2.6rem,5vw,4rem) clamp(1.4rem,5vw,3.6rem) clamp(1.8rem,3.5vw,2.6rem); position:relative`.
- **Punch hole** (drawn, decorative): `.pr-tag::before` centred at top 1.15rem: 14px circle,
  `background:hsl(var(--background))` (the ground showing through) and
  `box-shadow:inset 0 1px 2px hsl(var(--foreground) / .18), 0 0 0 1px var(--border-hairline)`.
- **Head** (centred): keep the EXISTING heading `Cure Và <em>promises.</em>` (`id="prH"`, `.h-lg`,
  `data-r`) and the existing lede (`.lede`, centred, max 44ch).
- **Care symbols row** `.pr-symbols` (`aria-hidden="true"`, it repeats the ledger): the seven
  icon SVGs at 24px in a flex row, `justify-content:center`, gap clamp(.9rem,2.4vw,1.8rem),
  colour `hsl(var(--accent))`, margin-top clamp(1.8rem,3.5vw,2.4rem). Change the icon strings'
  width/height attributes to 24 (stroke-width 1.4 so they hold at that size).
- **Perforation**: `.pr-perf` a 0-height div with `border-top:1px dashed var(--border-hairline)`
  spanning the tag edge to edge (negative margin-inline equal to the tag padding),
  margin-block clamp(1.8rem,3.5vw,2.4rem); with two small notches: `::before/::after`
  12px circles in `hsl(var(--background))` half outside each side edge (top:-6px; left:-6px /
  right:-6px) — the tear line of a tag. Decorative, aria-hidden.
- **Ledger** `<ul class="pr-ledger" role="list">`: desktop ≥760px `columns: 2; column-gap:
  clamp(2rem,4vw,3.4rem)`; each `<li class="pr-item" data-r="fade" style="--d:i*50ms">` with
  `break-inside:avoid; display:grid; grid-template-columns:auto 1fr auto; align-items:baseline;
  gap:0 .7rem; padding:.85rem 0; border-bottom:1px solid var(--border-hairline-2)`:
  `<h3 class="pr-name">` Fraunces `clamp(1.08rem,1.4vw,1.25rem)`, weight 400, letter-spacing 0,
  `font-variation-settings:"opsz" 36`; `.pr-lead` dotted leader `border-bottom:1px dotted
  hsl(var(--muted-foreground) / .45); align-self:baseline; height:0` ; `<p class="pr-say">`
  muted-foreground .84rem, text-align right, max-width 18ch.
  Because 7 items in 2 columns → 4 + 3, fine.
  <760px: one column; item grid `1fr` with say under the name (left-aligned), leader hidden.
- **Tag foot** `.pr-foot`: centred, margin-top clamp(1.6rem,3vw,2.2rem), `.mono`-style small caps
  line in muted-foreground: `Cure Và · Legacy Village, Sugar House · Opening {OPENING_DAY}`
  (OPENING_DAY already imported on the page). Font-size .72rem (the page's label floor).
- `<ul>` not `<ol>`. Reveal: `data-r` on the tag head items and `data-r="fade"` on each ledger
  item only; no hover states; no transforms in this CSS.
- Remove `k` from the PROMISES data and its comment; no `img` field.
- Section stays `<section class="sec promises" id="promises" aria-labelledby="prH">` on the
  default (travertine) ground; `.wrap` inside.
- Delete the entire old PROMISES CSS block (frame/arc/ring rules) and write the new one in its place.

### Acceptance (replaces the old one)
- 1440: one centred ivory tag with punch hole, symbols row, dashed tear line with side notches,
  two-column ledger, foot line. Clearly different from the manifesto (photo) and founder (olive).
- 768 / 375: one column ledger, no horizontal scroll; symbols row fits on one line at 375
  (7×24px + gaps); if not, allow wrap centred.
- Contrast: name ≥ 4.5 on card, say (muted on ivory card ≈6.2) passes.
- `npx astro check` passes.

### Revision 2 — final amendments (Fable)
1. Ledger is a GRID, not columns: `display:grid; grid-template-columns:1fr 1fr; grid-auto-flow:column;
   grid-template-rows:repeat(4,auto); column-gap:clamp(2rem,4vw,3.4rem)`. <760px:
   `grid-template-columns:1fr; grid-auto-flow:row; grid-template-rows:none`.
2. `.pr-tag{overflow:clip}` so the side notches only bite inward.
3. Tag `max-width:52rem`; `.pr-lead{min-width:1.5rem}`.
4. Foot line ends at "Sugar House" (no date): `Cure Và · Legacy Village, Sugar House`;
   `text-wrap:balance`.
