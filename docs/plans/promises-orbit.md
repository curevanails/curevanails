# Plan — "Cure Và promises", option C: arched photo in the centre, promises around it

User picked mockup C (`public/_mockups/promises.html`, section `#C`) and asked for a hover
on the icon circles. Build into /preview-index and deploy to stone. Replaces the arches row.

Files: `src/pages/preview-index.astro` (PROMISES data + `#promises` markup),
`src/styles/home.css` (delete the `.ar*` arches block at the end, write this block).
**Delete `public/_mockups/` before finishing** (temporary mockup; must never deploy).

## Data
```ts
const PROMISES = [
  { k: "toxic",   name: "Non-toxic",       say: "No acrylics, no dip powders",      area: "a" },
  { k: "water",   name: "Waterless",       say: "No shared soaking bowl",           area: "b" },
  { k: "nails",   name: "Natural nails",   say: "Your own nail, shaped",            area: "c" },
  { k: "visit",   name: "One visit",       say: "Nails, skin and lashes together",  area: "d" },
  { k: "odor",    name: "Low odor",        say: "Nothing strong in the air",        area: "g" },
  { k: "gravity", name: "Zero-gravity",    say: "Legs above the heart",             area: "f" },
  { k: "mothers", name: "Mothers in mind", say: "Chosen with pregnancy in mind",    area: "e" },
];
```
Icons: copy the seven SVG path sets from `public/_mockups/promises.html` (`const I = {…}`),
as inline strings `viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4"
stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`, width/height 38.
Photo: `/img/d-nails-a.webp` 1200×1800, alt "Natural nails in a sheer pink, hands at rest".
(Mockup used d-nails-b, but that photo is the first image of the manifesto stack directly
above — don't repeat it within one scroll.)

## Markup
```html
<section class="sec promises" id="promises" aria-labelledby="prH">
  <div class="wrap">
    <div class="pc-head">
      <h2 class="h-lg" id="prH" data-r>Cure Và <em>promises.</em></h2>
      <p class="lede" data-r="fade" style="--d:100ms">Everything here is chosen with your well-being in mind, and the well-being of the people caring for you.</p>
    </div>
    <div class="pc">
      <figure class="pc-fig" data-r="zoom"><img …></figure>
      <ul class="pc-list" role="list">
        {PROMISES.map((p, i) => <li class="pc-pt" style={`grid-area:${p.area};--d:${120+i*60}ms`} data-r="fade">
          <span class="pc-ring" aria-hidden="true" set:html={ICONS[p.k]} />
          <h3 class="pc-name">{p.name}</h3>
          <p class="pc-say">{p.say}</p>
        </li>)}
      </ul>
    </div>
  </div>
</section>
```
Desktop placement: `.pc` is a grid, `.pc-list{display:contents}` so the li are grid items
(keep `role="list"` explicitly — display:contents can drop list semantics in some engines).

## Layout
- `.pc-head`: centred, max-width 44ch, margin-bottom clamp(2.4rem,5vw,3.6rem).
- **≥1000px** `.pc{display:grid;grid-template-columns:1fr minmax(16rem,20rem) 1fr;
  grid-template-areas:"a fig e" "b fig f" "c fig g" ". d .";column-gap:clamp(2rem,5vw,4.5rem);row-gap:clamp(1.4rem,2.6vw,2.2rem);align-items:center;max-width:62rem;margin-inline:auto}`.
  `.pc-fig{grid-area:fig;aspect-ratio:3/4;border-radius:999px 999px var(--radius-md) var(--radius-md);overflow:hidden}` img cover.
  Curve: the middle items (b, f) sit closer to the outside: `.pc-pt[style*="area:b"]` is brittle —
  instead add class `pc-pt--out` on Waterless and Zero-gravity; `.pc-pt--out` on the left column
  `justify-self:start`, right column `justify-self:end`; a, c `justify-self:center`/`end`… Simplest:
  left column items `justify-self:end`, right `justify-self:start`, and `.pc-pt--out` adds
  `translate` of −1.6rem (left) / +1.6rem (right) via separate classes `pc-pt--l/--r` — but
  data-r animates transform, so use **margin**: left middle `margin-right:2.2rem`, right middle
  `margin-left:2.2rem` (shifts it outward from the photo). `d` (One visit) centred under the photo.
- `.pc-pt`: `display:grid;justify-items:center;text-align:center;max-width:15rem`.
- `.pc-ring`: 4.75rem circle, `background:hsl(var(--card))`, `color:hsl(var(--accent))`,
  `box-shadow:inset 0 0 0 1px var(--border-hairline), var(--sh)`; svg 2.4rem.
- `.pc-name`: margin-top .9rem, Fraunces `clamp(1.05rem,1.3vw,1.25rem)`, weight 400,
  letter-spacing 0, `font-variation-settings:"opsz" 36`. `.pc-say`: .84rem, muted, max-width 18ch, margin-top .25rem.
- **<1000px**: `.pc` single column: figure first (max-width 18rem, centred), then `.pc-list`
  as a real grid (`display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem 1.2rem`,
  li `grid-area:auto!important` — or set areas only inside the ≥1000 media query by putting
  the area on a CSS custom property `--a` and using `grid-area:var(--a)` only ≥1000px; prefer
  that: `style="--a:a"` and `@media (min-width:1000px){.pc-pt{grid-area:var(--a)}}`).
  7th item centred (`:last-child:nth-child(odd){grid-column:1 / -1}`… the odd one is "Mothers"
  in DOM order — order on phone follows DOM; fine).

## Hover (user request) — pointer:fine only, reduced-motion off
On `.pc-pt:hover` (the whole item is the hover target, keyboard can't hover non-interactive
items — acceptable, purely decorative):
- ring fills olive: `background:hsl(var(--accent)); color:hsl(var(--accent-foreground))`
  (accent-foreground on olive measured 6.8:1 in palette-stone),
- ring lifts: `translate:0 -4px` (separate `translate` property, on `.pc-ring` — not the li, data-r owns li transform) and a slightly deeper shadow `var(--sh-d)`,
- icon rotates subtly `rotate:-8deg` on the svg (separate property),
- transitions `background-color .35s var(--ease), color .35s var(--ease), translate .45s var(--ease), box-shadow .45s var(--ease)`; svg `rotate .5s var(--ease)`.
- Also: hovering an item gently dims the others? No — keep it single, calm.
Respect `@media (prefers-reduced-motion:reduce)`: colour change only, no translate/rotate.

## Rules
Tokens only; no colour literals; JS-off visible (layout noscript restores data-r); no
horizontal scroll 375–1440; alt on the photo; heading order h2 → h3.

## Acceptance
1440 & 1024: photo arch centred, 3 promises each side curving outward in the middle, One
visit under the photo, nothing overlaps; hover fills the circle olive and lifts it.
375: photo then 2-column list, no overflow. `npx astro check` passes. `public/_mockups/` deleted.

---
## REVISION after Fable — overrides the sections above
1. **Image-count gate:** removing the arches drops /preview-index to exactly 20 unique image
   sources; `e2e/design.spec.ts:~1075` asserts `> 20`. Update that assertion to
   `toBeGreaterThan(15)` and fix its stale "42 images" comments (~1044, ~1081) to say the
   count is ~20 after the 2026-12 promises redesign. (Only this test edit is allowed.)
2. **Shadows:** ring at rest `box-shadow:inset 0 0 0 1px var(--border-hairline), var(--shadow-md)`;
   hover `box-shadow:inset 0 0 0 1px var(--border-hairline), 0 14px 30px -18px hsl(var(--foreground) / .45)`.
   (Do not use --sh / --sh-d: their negative spread erases the shadow on a 76px ring.)
3. **Curve, one rule:** data gets `side: "l"|"r"|"c"` and `out?: true` (Waterless and
   Zero-gravity are `out`). ≥1000px: `.pc-pt--l{justify-self:end}` `.pc-pt--r{justify-self:start}`
   `.pc-pt--c{justify-self:center}` `.pc-pt--l.pc-pt--out{margin-right:2.2rem}`
   `.pc-pt--r.pc-pt--out{margin-left:2.2rem}`. Margin, never translate on li.
4. **One visit tucks under the photo:** ≥1000px `.pc-fig{align-self:stretch;height:100%;aspect-ratio:auto;min-height:26rem}` and `.pc-pt--c{margin-top:-.6rem}`.
5. `display:contents` on `.pc-list` and `grid-area:var(--a)` ONLY inside the ≥1000px query; keep `role="list"`.
6. Hover: colour change under `@media (pointer:fine)`; translate/rotate under `@media (pointer:fine) and (prefers-reduced-motion:no-preference)`.
7. Update the stale PROMISES comment (~preview-index.astro:65-67).
