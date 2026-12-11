# Plan — "Promises" (USP) section on /preview-index + hide "How a visit goes"

Repo: `curevanails/` (Astro 6 + version-h design system). Files touched:
`src/pages/preview-index.astro`, `src/styles/home.css`. Nothing else.

## Context the coder must respect
- PRODUCT.md: **say only what is true today.** The reference image (a polish brand's
  "Sundays Promises": Non-toxic, Vegan, 10-Free, Cruelty-Free, Vitamins, Moisturizing,
  Essential Oils) is a *layout* reference only. "Vegan / 10-Free / Cruelty-free / Vitamins /
  Essential oils" are unverified product claims and are banned. Use only Cure Và's
  documented positioning (PRODUCT.md "Positioning" + existing DIFFERENCE copy).
- Craft floor: no eyebrow/kicker above the heading, no section numbers, no emoji/unicode
  icons (authored SVG, one stroke weight), no gradient text, every colour reads a token
  `hsl(var(--x))` or `var(--border-hairline)` so it re-themes with its ground.
- Page must work with JS off: reveals use the existing `data-r` system (04-motion.css
  already forces `[data-r]` visible under reduced motion / no-JS paths). `data-r` animates
  `transform`, so the arc offset must NOT use transform on the same element — use
  `margin-top` (or put `data-r` on an inner element).
- e2e/truth.spec.ts bans booking links/phrases: no booking CTA in this section.

## 1. Hide "How a visit goes" (temporary, user request)
In `preview-index.astro` frontmatter add:
```ts
/* TEMPORARILY HIDDEN (2026-12-01, client request): the "How a visit goes"
   sideways section. Flip to true to bring it back; markup, VISIT data and
   CSS are kept untouched. */
const SHOW_VISIT = false;
```
Wrap the whole `<section class="ritual" id="ritual">…</section>` in `{SHOW_VISIT && ( … )}`.
Do not delete VISIT or `.ritual` CSS. home.js has no hard dependency on `#ritual`
(verify with grep for `rit` — if it queries `.rit-track` etc., make sure it null-guards;
if it doesn't, add a guard).

## 2. New section — placement & ground
Insert directly after the manifesto section (where the visit used to sit), before founder.
Manifesto is `.on-light`, founder is `.on-olive`, so the new section uses the default
ground (no ground class) — keeps light / default / olive alternation.

```html
<!-- ══ promises — what every visit holds to ══════════════════════════ -->
<section class="sec promises" id="promises" aria-labelledby="prH">
  <div class="wrap">
    <div class="pr-frame">
      <div class="pr-head">
        <h2 class="h-lg" id="prH" data-r>Cure Và <em>promises.</em></h2>
        <p class="lede" data-r="fade" style="--d:100ms">Everything here is chosen with your
          well-being in mind, and the well-being of the people caring for you. You should
          not have to trade your health for beautiful nails.</p>
      </div>
      <ul class="pr-row" aria-label="Our promises">
        {PROMISES.map((p, i) => (
          <li class="pr" style={`--k:${p.k}`}>
            <div class="pr-in" data-r style={`--d:${140 + i * 70}ms`}>
              <span class="pr-ring"><Fragment set:html={p.icon} /></span>
              <h3 class="pr-name">{p.name}</h3>
              <p class="pr-say">{p.say}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </div>
</section>
```

## 3. Content — `PROMISES` const (frontmatter, near DIFFERENCE)
Six items, all traceable to PRODUCT.md positioning / DIFFERENCE copy. `k` = arc depth
(0 = highest, at the ends; 1 = deepest, in the middle) → smile-shaped arc like the reference.

| k | name | say (≤ 6 words) | icon idea |
|---|---|---|---|
| 0   | Non-toxic | No acrylics, no dip powders | flask/bottle with a small leaf |
| .55 | Waterless | No shared soaking bowl | droplet with a diagonal slash |
| .9  | Natural nails | Your own nail, shaped | fingertip outline with nail plate |
| .9  | Low odour | Nothing strong in the air | three soft vertical air waves |
| .55 | Zero-gravity | Legs above the heart | reclined chair silhouette |
| 0   | Pregnancy-safe | Chosen with mothers in mind | sprout / two leaves from a curve |

Icons: inline SVG strings, `viewBox="0 0 48 48"`, `width/height="44"`, `fill="none"`,
`stroke="currentColor"`, `stroke-width="1.2"`, `stroke-linecap="round"`,
`stroke-linejoin="round"`, `aria-hidden="true"`. Thin line-art to match the reference's
hairline feel. Each must read as its subject at 44px.

## 4. CSS — append to `src/styles/home.css` under a header block
```
/* ═══ PROMISES — six commitments on a hairline arc ═════════════════════ */
```
- `.pr-frame`: `position:relative; padding: clamp(3rem,6vw,5rem) 0 clamp(3rem,5vw,4.5rem);`
  The frame line is a `::before` with `inset:0 clamp(0px,7%,6rem)` (desktop), `border:1px
  solid var(--border-hairline)`, `pointer-events:none`, `z-index:0`. The row spans the full
  wrap width, so the two outer items sit **across** the frame's side lines (the reference's
  signature) — their rings get `background:hsl(var(--background))` to mask the line.
- `.pr-head`: centered, `text-align:center`, `max-width:60ch`, `margin-inline:auto`,
  `position:relative; z-index:1`, gap 1.1rem; `.lede` centered (`margin-inline:auto`).
  Space above heading > below.
- `.pr-row`: `list-style:none; margin:clamp(2.6rem,5vw,4rem) 0 0; padding:0;
  display:grid; grid-template-columns:repeat(6,1fr); gap:clamp(.6rem,1.6vw,1.6rem);
  position:relative; z-index:1`.
- `.pr` (desktop ≥ 900px): `margin-top: calc(var(--k) * clamp(2.5rem,6vw,5.5rem))` → arc.
- `.pr-in`: grid, `justify-items:center`, `text-align:center`, gap .9rem.
- `.pr-ring`: `width/height: clamp(4.6rem,6.4vw,6rem)`; `border-radius:50%`; grid centre;
  `border:1px solid var(--border-hairline)`; `background:hsl(var(--background))`;
  `color:hsl(var(--foreground))`; svg sized ~46% of the ring. Optional: on `.pr-in.in`,
  ring border transitions to `hsl(var(--accent) / .7)` with the stagger delay — subtle,
  one authored moment; wrap in `prefers-reduced-motion:no-preference`.
- `.pr-name`: inherit display serif from h3 base, `font-size:clamp(1.02rem,1.25vw,1.2rem)`,
  `line-height:1.2`, `font-weight` per system.
- `.pr-say`: `font-size:.86rem; line-height:1.45; color:hsl(var(--muted-foreground));
  max-width:16ch`.
- `.on-light` / `.on-olive` need nothing extra (tokens re-theme).
- **< 900px**: arc off (`margin-top:0`), `grid-template-columns:repeat(3,1fr)`,
  row-gap 2.2rem; frame `inset:0`.
- **< 560px**: `repeat(2,1fr)`; ring 4.4rem. No horizontal scroll at 375px.

## 5. Acceptance
- `/preview-index` shows the promises section between manifesto and founder; the visit
  section is gone; no console errors.
- 1440px: six rings on a smile arc, outer two crossing the frame lines, masked cleanly.
- 768px: 3×2, 375px: 2×3, nothing overflows.
- Text contrast ≥ 4.5:1 for `.pr-say` on the default ground.
- `pnpm typecheck` passes.

## 6. AMENDMENTS after Fable verification (these override §2–§4 where they conflict)
1. **Seven items, centre peak.** Add a 7th item in the middle: name "One visit", say
   "Nails, skin and lashes together", icon = three overlapping small circles.
   Order & k: Non-toxic 0 · Waterless .5 · Natural nails .85 · One visit 1 · Low odour .85 ·
   Zero-gravity .5 · Mothers in mind 0. Desktop grid `repeat(7,1fr)`.
2. **Soften the pregnancy claim:** name "Mothers in mind", say "Chosen with pregnancy in mind"
   (sprout icon). Lede becomes: "Everything here is chosen with your well-being in mind, and
   the well-being of the people caring for you. Calm, clean care, from the first step to the
   last." (no "trade your health").
3. **Frame line must not strike labels:** mask `.pr-name` and `.pr-say` too —
   `background:hsl(var(--background)); padding-inline:.5em;` (and the ring as planned).
4. **Below 900px:** `.pr-row{display:flex;flex-wrap:wrap;justify-content:center}` with
   `.pr{flex:0 0 calc(33.333% - gap)}` (3 per row) and below 560px 2 per row (`50% - gap`),
   so the odd item centres. Arc off.
5. **`.pr-name` legibility:** `letter-spacing:0; font-variation-settings:"opsz" 24;`
   weight 400 (h3 base is Fraunces 300 / opsz 144 — too thin at 1rem). Keep the `<em>`-free label.
6. **Semantics:** `<ul class="pr-row" role="list">`, drop its aria-label.
7. Update the reading-order comment at the top of preview-index.astro (lines ~19–21):
   "hero → manifesto → promises → founder → WAITLIST …" and note the visit is hidden by SHOW_VISIT.
8. No new noscript rule needed (VersionH.astro's noscript already restores [data-r]).
   No home.js guard needed (verified: nothing queries #ritual / .rit-*).
