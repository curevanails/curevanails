# Cure Và logo — symbol (concept E3, "lunula accent")

A lowercase **c** that flows into a **v** in one stroke. The grave accent of
"Và" is drawn as a **lunula**, the pale half-moon at the base of a natural
nail: a nod to natural nail care, set at the angle of a grave accent.

Built by hand from the logo-design-skill workflow
(github.com/kaankiziltug/logo-design-skill; its scripts were not run).
Concept rounds live in `concepts/` (A–C, C1–C3, D1–D3, E1–E4; E3 was chosen).

## Files

| File | Use |
| --- | --- |
| `cureva-symbol.svg` | Master, charcoal `#2D2D2D` (on ivory `#F1ECE2` or travertine `#E3DACA`) |
| `cureva-symbol-black.svg` | One colour, pure black (print, stamps, engraving) |
| `cureva-symbol-white.svg` | Reversed, on charcoal or olive. Stroke thinned 20 → 18 so it does not look heavier on dark |
| `cureva-symbol-olive.svg` | One colour, olive `#565E4A` |
| `cureva-symbol-duo.svg` | Charcoal mark, matte-green lunula `#7E8772` (Pantone 17-0112) |
| `cureva-symbol-small.svg` | Small-size cut: stroke 28, larger lunula. Use below ~48 px |
| `web/favicon.svg` | Small cut on a tight square; charcoal on light tabs, ivory on dark tabs |
| `web/favicon.ico` | 16, 32, 48 px on an ivory rounded tile |
| `web/apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Ivory square, mark at 64 % |
| `web/maskable-512.png` | Mark at 50 % (Android safe zone) |
| `web/app-icon.svg` | Rounded ivory tile for decks and social avatars |

The `web/` files are copied into `public/` and linked from `VersionH.astro`,
`Base.astro` and `coming-soon.astro`; `public/site.webmanifest` lists them.

## Rules

- Clear space: the height of the lunula on every side.
- Minimum size: 24 px for the master, 16 px for the small cut.
- Do not rotate, outline, add effects, or recolour the lunula on its own
  except as in the duo version.
- The marks use stroked paths (round caps). Convert strokes to outlines in a
  vector editor before sending to print vendors that ask for "outlined" art.

## Not done yet

- **Wordmark lockups** (symbol + "cure và" side by side and stacked) need the
  Fraunces letters converted to outlines, which needs the font file and
  `fonttools` (a download, pending approval).
- **The site header** still shows the old ring-and-dot mark next to the wordmark.
- **No trademark clearance** has been done; get a professional search before
  registering or printing at scale.
