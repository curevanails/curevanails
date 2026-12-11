# Plan — "Cure Và promises" as a half-circle diagram (/preview-index)

User: revamp the care-label section into a half-circle diagram, one point per USP; research
whether anyone does this. Research (Dribbble/Behance/Framer/web, 2026-12-01): semicircles
on the web are almost always gauges, progress arcs or PowerPoint "semicircle infographic"
templates; no beauty/spa brand found using a semicircle USP diagram. → It will be distinct,
but the risk is the **slide-template look** (coloured wedges, numbered bubbles, drop
shadows). Direction to avoid that: an editorial line drawing — one hairline arc like a
horizon / the curve of the zero-gravity recline, small points on it, type set like a
diagram caption. No wedges, no fills, no numbers.

Files: `src/pages/preview-index.astro` (PROMISES const + `#promises` section + its
`<noscript slot="head">` block), `src/styles/home.css` (replace the care-label PROMISES block).
Keep the seven promises (names/says/icons) exactly; keep heading `Cure Và <em>promises.</em>`
(id prH) and the lede. Section stays `.sec.promises#promises`, default (travertine) ground.
Delete the tag/perforation/ledger markup and CSS entirely.

## Geometry (computed in the frontmatter, not by hand)
- Seven points on an upper semicircle, angles inset from the baseline so the ends don't sit
  on the floor: θ = 165°, 140°, 115°, 90°, 65°, 40°, 15° (step 25°).
- Diagram box `.arc` with `aspect-ratio:2 / 1.08` (a little headroom), `position:relative`,
  `max-width:72rem; margin-inline:auto`. SVG `viewBox="0 0 200 108"`, arc centre (100,104),
  r = 90: path `M10 104 A90 90 0 0 1 190 104`.
- Point i position in %: `x = (100 + 90·cosθ)/200·100`, `y = (104 − 90·sinθ)/108·100`
  → emit `style="--x:{x}%;--y:{y}%"` on each point (round to 2 decimals). Also emit a
  `side` class: `l` (θ > 100°), `t` (80–100°), `r` (θ < 80°).
- A faint inner arc (r = 62, same centre) as a second hairline for depth, dashed
  (`stroke-dasharray:.6 1.6`), opacity via token alpha. A short tick from each point toward
  the centre (6 viewBox units) drawn in the same SVG at the same angles.

## Markup
```
<section class="sec promises" id="promises" aria-labelledby="prH">
  <div class="wrap">
    <div class="arc">
      <svg class="arc-svg" viewBox="0 0 200 108" aria-hidden="true" preserveAspectRatio="none?">  ← NO: use default (xMidYMid meet) and keep box aspect identical to viewBox (200/108) so % positions line up.
        <path class="arc-line" d="M10 104 A90 90 0 0 1 190 104" pathLength="1"/>
        <path class="arc-inner" d="M38 104 A62 62 0 0 1 162 104"/>
        {ticks}
      </svg>
      <div class="arc-head">  ← centred inside the dome, bottom-aligned to the baseline
        <h2 class="h-lg" id="prH" data-r>Cure Và <em>promises.</em></h2>
        <p class="lede" data-r="fade" style="--d:100ms">…existing lede…</p>
      </div>
      <ul class="arc-pts" role="list">
        {PROMISES.map(p => <li class={`arc-pt ${side}`} style="--x;--y;--d"> 
          <span class="arc-dot">{icon 22px}</span>
          <span class="arc-txt"><h3 class="arc-name">{name}</h3><p class="arc-say">{say}</p></span>
        </li>)}
      </ul>
    </div>
  </div>
</section>
```
- `.arc-pt{position:absolute;left:var(--x);top:var(--y)}`; `.arc-dot` is centred on the
  point (`translate:-50% -50%` via a wrapper so data-r's transform isn't fought — put
  `data-r="fade"` on `.arc-txt` and the dot, not on the positioned li).
- `.arc-dot`: 2.6rem circle, `background:hsl(var(--background))` (masks the line),
  `box-shadow:inset 0 0 0 1px var(--border-hairline)`, icon `hsl(var(--accent))`, 22px.
- Labels placed outward from the arc: `.l` → text right-aligned, to the left of the dot
  (`right:calc(100% + .9rem)` relative to dot, vertically centred); `.r` → mirror; `.t` →
  centred above the dot. Width `max-width:13ch` for say, name nowrap.
  Name: Fraunces `clamp(1rem,1.3vw,1.2rem)`, weight 400, opsz 36. Say: `.82rem`
  muted-foreground. On the two lowest points (165°/15°) labels sit beside, others likewise —
  verify no label collides with the heading block or overflows the wrap at 1024–1440.
- `.arc-head`: `position:absolute; left:50%; bottom:0; translate:-50% 0; width:min(36rem,62%);
  text-align:center` — the heading sits under the dome like a title under a sunrise.

## Motion — one authored moment
When the section reveals, the main arc draws left→right (`stroke-dasharray:1;
stroke-dashoffset:1 → 0`, 1.6s var(--ease)), and each point's dot + label fades in as the
line passes it (`--d` = 200ms + i·180ms). Trigger: `.arc.in` — put `data-r="fade"` on
`.arc` itself so the runtime adds `.in`; the path rule is
`.arc.in .arc-line{stroke-dashoffset:0}`.
- Reduced motion: no draw; everything visible (`@media (prefers-reduced-motion:reduce)
  {.arc-line{stroke-dashoffset:0}}` — also 04-motion.css forces [data-r] visible).
- **JS off:** add to the page's `<noscript slot="head">` block:
  `.arc-line{stroke-dashoffset:0!important}` (the layout's noscript already restores data-r).
- Optional hover (pointer:fine only): hovering a point thickens its dot ring to accent. No
  other hover.

## Phone / tablet (< 900px)
A semicircle with seven outward labels cannot fit 375px. Below 900px:
- The diagram keeps the arc + the seven dots only (labels hidden via `.arc-txt{display:none}`
  inside the diagram), dots 2.1rem, icons 18px; `.arc-head` moves out of the dome: render
  the heading/lede ABOVE the diagram (in markup put `.arc-head` before the svg and position
  it absolutely only ≥900px).
- Below the arc, a compact list `.arc-list` (a second `<ul>` with the same seven, name +
  say, two columns ≥560px, one column below) — visible only < 900px; hidden ≥900px with
  `display:none` (so screen readers on desktop get the positioned list only, on phone the
  compact list only; the in-diagram labels are `display:none` on phone → no duplicate).
- No horizontal scroll at 375.

## Rules
Tokens only; no wedges/fills/numbers/drop shadows; no eyebrow; heading keeps `<em>`;
icons are the existing SVG strings (set width/height 22 for the arc, 18 phone via CSS);
`aria-hidden` on the svg and ticks; the li text is the accessible content.

## Acceptance
- 1440 & 1024: a hairline semicircle with seven icon dots, labels outside the arc, heading
  + lede centred under the dome; nothing overlaps; draw animation plays once on reveal.
- 375: heading, arc with dots, then the compact list; no overflow.
- JS off & reduced motion: arc fully drawn, all text visible.
- `npx astro check` passes.

---
## REVISION after Fable — overrides the sections above where they conflict
1. **One list, not two.** A single `<ul class="arc-pts" role="list">`: absolutely positioned on
   the arc at ≥900px; below 900px a static grid (1 col <560px, 2 cols ≥560px) with icon +
   name + say. On phone the arc shows seven small marks drawn as `<circle>`s inside the
   aria-hidden SVG (visible only <900px). No `.arc-list` duplicate.
2. **Less PowerPoint:** no icon discs on the arc. Each point on the arc is a 7px accent dot
   (`background:hsl(var(--accent))`, with a 3px `hsl(var(--background))` ring via box-shadow so
   the line breaks around it) + a 10px tick toward the centre (in the SVG). The icon (18px,
   accent) sits inline before the Fraunces name, caption-style, inside the label.
3. **End labels (165°/15°) go BELOW the dot, centred** (side class `b`), not beside it — the
   beside position clips at the viewport (`.sec{overflow:clip}`). Sides: `b` for 165/15,
   `l` for 140/115, `t` for 90, `r` for 65/40.
4. **Heading block** `width:min(32rem,48%)`. Inner dashed arc spans 20°–160° (not to the
   baseline): compute its endpoints in the frontmatter with r=62, centre (100,104).
5. **Top label headroom:** `.arc{padding-top:3.5rem}` is wrong with % positioning — instead put
   the diagram in a wrapper with `padding-top:3.5rem` and keep `.arc` itself at exact aspect
   200:108.
6. **Reveal = one sentinel.** First child of `.arc`: `<span class="arc-trip" data-r="fade" aria-hidden="true">`
   absolutely at `top:60%; left:0; width:1px; height:1px`. Remove `data-r` from `.arc` and the
   points. Everything keys off `.arc-trip.in ~ …`:
   - **Draw via clip-path (system precedent `[data-r="clip"]`), not stroke-dashoffset:**
     `.arc-svg{clip-path:inset(0 100% 0 0)}` → `.arc-trip.in ~ .arc-svg{clip-path:inset(0 0 0 0);transition:clip-path 1.6s var(--ease)}`.
   - Points: `.arc-pt{opacity:0}` → `.arc-trip.in ~ .arc-pts .arc-pt{opacity:1;transition:opacity .6s var(--ease) var(--d)}`
     with `--d = 250ms + i·200ms` (left→right, matching the draw).
   - Reduced motion: `@media (prefers-reduced-motion:reduce){.arc-svg{clip-path:none}.arc-pt{opacity:1}}`.
   - **JS off:** add to the page's `<noscript slot="head">`: `.arc-svg{clip-path:none!important}.arc-pt{opacity:1!important}`.
   - Below 900px (static list): `.arc-pt{opacity:1}` always (no stagger needed on the grid).
7. **SVG:** `position:absolute;inset:0;width:100%;height:100%`; stroke widths in viewBox units
   (`.18` main arc, `.14` inner dashed, ticks `.18`), no `vector-effect`, no `pathLength`.
   Strokes: main `hsl(var(--foreground) / .45)`, inner `hsl(var(--foreground) / .22)`.
