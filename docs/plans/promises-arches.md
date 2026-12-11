# Plan — "Cure Và promises" as a row of arched photographs (/preview-index)

User picked pattern 3 from the Dribbble research (ref: Raseen Ahmed "Gain insights from every
interaction" — arched portrait images in a row, each carrying one point; screenshot in
docs/plans/usp-refs/4-dribbble-benefits-section.jpg, row 3 col 4). Replaces the big-type
manifesto (user: "UI hiện tại không ổn"). **Do not deploy** until the user says so.

Files: `src/pages/preview-index.astro` (ICONS/MANIFESTO → PROMISES data, `#promises` markup),
`src/styles/home.css` (delete the `.mf*` manifesto block at the end, write the arches block).

## Content (same seven promises, vetted earlier)
```ts
const PROMISES = [
  { name: "Natural nails",   say: "Your own nail, shaped.",            img: ["/img/d-nails-a.webp", 1200, 1800, "Bare, natural nails, freshly shaped"] },
  { name: "Non-toxic",       say: "No acrylics, no dip powders.",      img: ["/img/d-serum.webp", 1100, 733, "A dropper of clear serum in soft light"] },
  { name: "Waterless",       say: "No shared soaking bowl.",           img: ["/img/d-linen2.webp", 1200, 931, "Clean folded linen"] },
  { name: "Low odor",        say: "Nothing strong in the air.",        img: ["/img/d-lounge.webp", 1600, 900, "A calm, airy lounge"] },
  { name: "One visit",       say: "Nails, skin and lashes together.",  img: ["/img/d-facial.webp", 1300, 1949, "Skin being treated, close and calm"] },
  { name: "Zero-gravity",    say: "Legs above the heart.",             img: ["/img/d-rest.webp", 1400, 933, "A guest resting with eyes closed"] },
  { name: "Mothers in mind", say: "Chosen with pregnancy in mind.",    img: ["/img/d-hero-hands.webp", 1500, 844, "Hands resting gently, unhurried"] },
] as const;
```
Images: d-nails-a, d-serum, d-linen2, d-hero-hands are not used elsewhere on the page;
d-lounge / d-facial / d-rest are only used by the hidden visit section (SHOW_VISIT=false) —
note in a comment that turning the visit back on reuses three photos. Keep the seven icon
SVGs? **No** — the photographs carry the meaning; drop ICONS (no dead data).

## Markup
```html
<section class="sec promises" id="promises" aria-labelledby="prH">
  <div class="wrap">
    <div class="head head--split">
      <h2 class="h-lg" id="prH" data-r>Cure Và <em>promises.</em></h2>
      <p class="lede" data-r="fade" style="--d:120ms">Everything here is chosen with your well-being
        in mind, and the well-being of the people caring for you.</p>
    </div>
    <ul class="ar-row" role="list">
      {PROMISES.map((p, i) => (
        <li class="ar" data-r style={`--d:${i * 70}ms`}>
          <div class="ar-fr"><img width height loading="lazy" decoding="async" src alt></div>
          <h3 class="ar-name">{p.name}</h3>
          <p class="ar-say">{p.say}</p>
        </li>
      ))}
    </ul>
  </div>
</section>
```
(`.head.head--split` and `.lede` are existing page patterns — reuse, don't restyle.)

## Visual
- `.ar-row`: desktop ≥1000px `display:grid; grid-template-columns:repeat(7,1fr);
  gap:clamp(.8rem,1.4vw,1.4rem); align-items:start`.
- **Colonnade rhythm**: even items (`:nth-child(even)`) `margin-top:clamp(2rem,4vw,3.5rem)` —
  a gentle up/down wave; use margin, not transform (data-r owns transform).
- `.ar-fr`: `aspect-ratio:3 / 5; border-radius:999px 999px var(--radius-sm) var(--radius-sm);
  overflow:hidden; background:hsl(var(--muted))` (placeholder tone while loading);
  `box-shadow:inset 0 0 0 1px var(--border-hairline)` on a pseudo-element above the img so the
  arch edge stays crisp. img `width:100%;height:100%;object-fit:cover`; per-image
  `object-position` where needed (landscape sources: serum, linen2, lounge, rest, hero-hands —
  pick the subject; e.g. d-rest `object-position:40% 50%`). Coder must check each crop in
  the browser at 1440 and adjust.
- Hover (pointer:fine, reduced-motion off): img `scale:1.04` over `.9s var(--ease)` (the
  separate `scale` property, on the img — not the li).
- `.ar-name`: margin-top 1rem, Fraunces, `clamp(1.02rem,1.25vw,1.2rem)`, weight 400,
  `letter-spacing:0`, `font-variation-settings:"opsz" 36`, `white-space:nowrap` ≥1000px.
- `.ar-say`: `.84rem`, line-height 1.45, muted-foreground, margin-top .3rem, max-width 18ch.
- Text left-aligned under each arch (matches the reference).

## Responsive
- 640–999px: `display:flex; flex-wrap:wrap; justify-content:center; gap:2.2rem 1.2rem`;
  items `flex:0 0 calc(25% - .9rem)` (4 + 3, last row centred); wave off below 1000px.
- <640px: items `flex-basis:calc(50% - .6rem)` (2 per row, the 7th centred); arch aspect 3/4
  so the column isn't too tall; name may wrap.
- No horizontal scroll at 375.

## Remove
ICONS, MANIFESTO, `.mf*` markup and CSS. Keep SHOW_VISIT and other sections untouched.

## Acceptance
- 1440: heading/lede split row, then seven arched photos in a gentle wave, name + one-line
  say under each; crops show the subject; nothing overflows.
- 768: 4 + 3 centred; 375: 2 per row, 7th centred; no overflow.
- Alt text present on all seven; JS off visible; `npx astro check` passes.

---
## REVISION after Fable — overrides the sections above
**Images & alt (honest descriptions, no "guest"/"our room" implications):**
| Promise | Image | Alt | Crop |
|---|---|---|---|
| Natural nails | /img/d-nails-a.webp 1200×1800 | "Natural nails in a sheer pink, hands at rest" | default |
| Non-toxic | /img/d-serum.webp 1100×733 | "A dropper bottle in soft light" | `object-position:75% 50%` |
| Waterless | /img/d-linen.webp 1200×1798 | "Clean linen, softly folded, in daylight" | default |
| Low odor | /img/d-leaf3.webp 1200×1800 | "Eucalyptus stems against a pale wall" | default |
| One visit | /img/d-lash2.webp 1200×829 | "Lashes, eyes closed, mid-treatment" | coder checks crop |
| Zero-gravity | /img/d-rest.webp 1400×933 | "A person resting with their eyes closed" | `object-position:45% 40%` — crop out the logo on the headband |
| Mothers in mind | /img/d-facial.webp 1300×1949 | "Skin being treated, close and calm" | default |
Do NOT use d-lounge (flagged render) or d-hero-hands (same photo as d-nails-a). Keep ≥3
sources new to the page (design.spec.ts:1070 needs >20 unique sources): d-nails-a, d-serum,
d-lash2 are new. Coder: open each image in the browser at 1440 and adjust object-position so
the subject sits inside the arch; if d-lash2 crops badly use d-nails-c and report.

**Desktop grid = 4 + 3, never 7-up:** ≥1000px `.ar-row{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(2.4rem,4vw,3.4rem) clamp(1rem,2vw,1.8rem)}`, items `flex:0 0 calc(25% - 1.4rem)` (≈270px arches at 1440), second row of 3 centred. Wave: within each row, items 2 and 4 of row 1 and item 6 get `margin-top:clamp(1.6rem,3vw,2.6rem)` — implement as `.ar:nth-child(2),.ar:nth-child(4),.ar:nth-child(6){margin-top:…}` (≥1000px only).
640–999px: same flex, `flex-basis:calc(33.333% - 1rem)` (3 + 3 + 1 centred). <640px: 2 per row, 7th centred, arch aspect 3/4.
No `white-space:nowrap` on names. Use `<div class="fr ar-fr">` to inherit the system frame rules; override only radius/aspect/background.
