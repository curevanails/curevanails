# Plan — "Cure Và promises" as a big-type manifesto (/preview-index)

User picked the Chillhouse direction (reference: docs/plans/usp-refs/3-chillhouse-manifesto.jpg):
one large statement, emphasis carried by type contrast inside the sentence, no icon grid,
no list. Replaces the half-circle diagram (user rejected it). **Do not deploy.**

Files: `src/pages/preview-index.astro` (PROMISES const, remove ARC_* geometry, `#promises`
markup, remove the arc rules from the page's `<noscript slot="head">`), `src/styles/home.css`
(delete the whole arc block at the end, write the manifesto block in its place).

## Copy (every phrase traceable to the existing PROMISES says / PRODUCT.md positioning)
One paragraph, ~45 words, the seven promises are the emphasized phrases (in order):

> We shape **your own nails** and build nothing over them. **Non-toxic**: no acrylics, no
> dip powders. **Waterless**: no shared soaking bowl. A **low-odor** room. Nails, skin and
> lashes in **one visit**, reclined at **zero gravity** — and every choice made
> **with mothers in mind**.

Model it as data so wording stays in one place:
```ts
const MANIFESTO = [
  "We shape ", { k: "nails", t: "your own nails" }, " and build nothing over them. ",
  { k: "toxic", t: "Non-toxic" }, ": no acrylics, no dip powders. ",
  { k: "water", t: "Waterless" }, ": no shared soaking bowl. A ",
  { k: "odor", t: "low-odor" }, " room. Nails, skin and lashes in ",
  { k: "visit", t: "one visit" }, ", reclined at ", { k: "gravity", t: "zero gravity" },
  " — and every choice made ", { k: "mothers", t: "with mothers in mind" }, ".",
];
```
`k` maps to the existing icon SVG strings (keep the seven drawings from PROMISES; re-key
the const as `ICONS: Record<k, string>`, width/height 1em via CSS, stroke-width 1.4).
Drop names/says that are no longer rendered (no dead data).

## Markup
```html
<section class="sec promises" id="promises" aria-labelledby="prH">
  <div class="wrap">
    <h2 class="home-sr" id="prH">Cure Và promises</h2>   ← visually hidden (the page already has .home-sr; verify it is a proper sr-only utility), keeps heading order h1→h2→h3 elsewhere
    <p class="mf" data-r>
      {MANIFESTO.map(part => typeof part === "string" ? part :
        <span class="mf-k"><em>{part.t}</em><span class="mf-ico" aria-hidden="true" set:html={ICONS[part.k]} /></span>)}
    </p>
    <p class="mf-sign" data-r="fade" style="--d:160ms"><span class="mf-rule" aria-hidden="true"></span>cure và</p>
  </div>
</section>
```
- No eyebrow, no numbers, no list. The sign-off is the lowercase wordmark (brand-approved
  form), not a person's name (no attribution without consent).

## Type (the whole design is typography)
- `.mf`: Fraunces (inherit the heading family via the system's display font variable or
  the same stack used by `.h-lg`), weight 300, `font-size:clamp(1.9rem,4.4vw,4.1rem)`,
  `line-height:1.14`, `letter-spacing:-.022em`, `max-width:22ch`… no — at 45 words 22ch is
  too narrow; use `max-width:min(100%,62rem)`, `text-wrap:pretty`, centred block
  (`margin-inline:auto; text-align:center`). Colour `hsl(var(--foreground))`.
  `font-variation-settings:"opsz" 144,"SOFT" 12,"WONK" 0` (matches headings).
- `.mf-k em`: the brand's italic turn — `font-style:italic; color:hsl(var(--accent));
  font-variation-settings:"opsz" 144,"SOFT" 40,"WONK" 1` (same as heading `<em>`).
- Chillhouse-style second contrast layer: the two "label" words that open the short
  sentences (Non-toxic, Waterless) get the same em treatment — no sans caps mixing
  (keeps it in Cure Và's own voice; a caps-sans mix would import Chillhouse's look).
- `.mf-ico`: inline icon after each key phrase, `display:inline-block; width:.62em;
  height:.62em; margin-left:.12em; vertical-align:.05em; color:hsl(var(--accent))`,
  svg 100%. `white-space:nowrap` on `.mf-k` so the icon never wraps alone.
- `.mf-sign`: centred, margin-top clamp(2rem,4vw,3rem), Fraunces 1.1rem, muted-foreground,
  with a 2.5rem hairline rule before it (inline-block, vertical-align middle, margin-right .8rem).
- Section padding: default `.sec`. Ground: default (travertine) — founder (olive) follows,
  manifesto section (ivory) precedes; alternation holds.

## Motion
Only the system reveal (`data-r` on `.mf`, `data-r="fade"` on the sign). No custom
animation (the founder quote below already does word-by-word; don't repeat it).

## Phone
Same paragraph, `clamp` takes it to ~1.9rem at 375 (≈ 6–7 words/line); centred; no
horizontal scroll; icons scale with the text. Check the long phrase "with mothers in mind"
(nowrap) fits 343px at 1.9rem — if not, allow wrap inside `.mf-k` except keep the icon
glued to the last word (wrap the last word + icon in their own nowrap span).

## Remove
ARC_PTS / ARC_INNER / r2 / pol, the arc markup, `.arc*` CSS + media queries, the arc
noscript rules. Leave SHOW_VISIT and other sections untouched.

## Acceptance
- 1440: one large centred statement, seven olive italic phrases each followed by a small
  olive icon, wordmark sign-off; reads in one breath; nothing else in the section.
- 375: no overflow; icons never orphaned on a line.
- Heading order still valid (sr-only h2). JS off: visible (data-r restored by layout).
- `npx astro check` passes.

---
## REVISION after Fable — overrides the sections above
1. **Copy (33 words), final:**
   > We care for *your own nails*. *Non-toxic*: no acrylics, no dip powders. *Waterless* and
   > *low-odor*. Nails, skin and lashes in *one visit*, at *zero gravity*, all chosen
   > *with mothers in mind*.
   MANIFESTO data:
   `["We care for ", {k:"nails",t:"your own nails"}, ". ", {k:"toxic",t:"Non-toxic"}, ": no acrylics, no dip powders. ", {k:"water",t:"Waterless"}, " and ", {k:"odor",t:"low-odor"}, ". Nails, skin and lashes in ", {k:"visit",t:"one visit"}, ", at ", {k:"gravity",t:"zero gravity"}, ", all chosen ", {k:"mothers",t:"with mothers in mind"}, "."]`
2. **Icon BEFORE the phrase**: `<span class="mf-k"><span class="mf-ico" aria-hidden="true" set:html=…/><em>…</em></span>`;
   `.mf-ico{display:inline-block;width:.72em;height:.72em;margin-right:.14em;vertical-align:-.06em;color:hsl(var(--accent))}`;
   `.mf-ico svg{width:100%;height:100%}` and `.mf-ico svg *{vector-effect:non-scaling-stroke;stroke-width:1.25px}`.
   `.mf-k{white-space:nowrap}`. If "with mothers in mind" overflows at 375, allow `.mf-k` to wrap below 420px but keep icon + first word together (wrap icon+"with" in a nowrap span).
3. **No sign-off** (drop `.mf-sign`).
4. `.mf` explicit font stack `Fraunces,"Iowan Old Style",Georgia,serif`, weight 300, variation
   settings as `02-base.css:23-27`; `max-width:24em; margin-inline:auto; text-align:center; text-wrap:balance`.
   `em` only needs `color:hsl(var(--accent))` (base em rule carries the axes).
5. Visually-hidden h2 via `.home-sr` (confirmed real sr-only utility).
