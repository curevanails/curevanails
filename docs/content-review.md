# Copy waiting for the client's confirmation

Collected during the November 2026 layout and audit pass. Every line below is
on the site today and makes a claim nobody has confirmed. None of it was
changed: the client asked to review it first. Answer each one with **keep**,
**change to …**, or **remove**.

The rule behind this list is PRODUCT.md's principle 2: *say only what is true
today; the studio is not open yet.*

## Promises to people who join the waitlist

| Where | The copy | The question |
|---|---|---|
| `/getready`, `/waitlist`, `/preview-index` waitlist section | "The first 100 subscribers will receive: Priority booking before appointments open to the public · Founding Member benefits, kept for as long as you stay · Preferred pricing on memberships and services · Access to the pre-opening booking event" | Are all four real, and is it really limited to the first 100? "Priority booking" and "booking event" mention booking, which does not exist yet. |
| `/preview-index` waitlist section | "The first hundred keep founding-member benefits for as long as they stay." | Same promise, restated. Keep only if the list above is confirmed. |
| The waitlist form on `/getready` and `/waitlist` (small print) | "No spam — just opening news, priority booking, and your founding-member invitation." | Same question about priority booking and a founding-member invitation. (no longer shown — 2026-12-01) |
| `/coming-soon` waitlist panel | "…look out for special gifts, offers, and little surprises throughout our first year." and "a few Cure Và surprises along the way" | Are gifts and offers planned? |
| Removed earlier, not on the site | "10% off your first service" | Was this a real offer? If yes, it can come back. The menu PDF only has "10% off retail" for Essential members. |

## Hiring

| Where | The copy | The question |
|---|---|---|
| `/coming-soon` | "We're hiring Nail Technicians, Estheticians & Hosts" | "Hosts" is not one of the four open roles (Nail Technician, Esthetician, Lash & Brow Specialist, Cosmetologist). Hiring hosts too, or change the line? (no longer shown — 2026-12-01) |
| `/recruit` | The quote "I've worked in salons for twelve years. This is the first one designed as carefully for the people working in it as the people visiting." — "A founding nail artist" | Who said this? An anonymous quote reads as invented. Name the person (with their consent) or remove it. |
| `/getready` careers section | "We'll personally reach out when interview scheduling begins this fall." | It is mid-November. Has scheduling begun, or should this give a new time? |
| `/waitlist` careers section | "Fair pay, a humane pace, and a real say in how we do things." | Confirm, or soften. |

## The studio and its products

| Where | The copy | The question |
|---|---|---|
| `/waitlist` hero | "A private, gender-inclusive nail & skin care spa" | Is the space private (suites) or open with linen partitions, as `/preview-index` says? Is "gender-inclusive" how the owner wants to describe it? |
| `/preview-index`, the room and the nail | "What we use: Organic beeswax · Soy wax · Coconut oils · Hydrating oils · Natural scrubs" | These are claims about products. Confirm against what is actually stocked. |
| `/preview-index`, the six layers | Every "Free from" chip (Petroleum, Synthetic fragrance, Artificial dye, Formaldehyde resin, TPHP, Camphor, Xylene, Parabens, Formaldehyde, Toluene, DBP, MMA, Liquid monomer, Acrylic dust, Acid primer, Heavy filing) | Drawn from general trade guidance, not checked against the brands in the studio. Confirm each layer's list, or the chips come out. |
| `/preview-index`, founder portrait | Badge "2026 · Founded in Utah" | Is 2026 the founding year? |
| `/getready`, `/waitlist`, `/preview-index` | "cleaner, more hygienic, and better for long-term nail health" | A health claim. Fine as the studio's own view; confirm the wording. |

## Contact details

| Where | The copy | The question |
|---|---|---|
| Every page footer, and `/coming-soon`'s structured data | hello@cureva.co, careers@cureva.co | The `cureva.co` domain has no mail server, so these addresses bounce. Which addresses should the site show? |
| `/coming-soon` footer | Instagram, TikTok and Facebook icons linked to nothing (`#`) | **Hidden for now** (the list renders nothing; markup kept as a TODO in `coming-soon.astro`). What are the real profile links? They come back once we have them. **Update 2026-12-01:** Instagram is now live (`@cureva.utah.nails`); TikTok and Facebook still have no profile. |

## Added 2026-12-01 (homepage `/home`)

| Where | The copy | The question |
|---|---|---|
| `/home` "How a visit goes", the room description (`home.astro` ~51-56) | Description of the room and what a visit looks like | Describes a space that does not exist yet as if it did. Confirm it matches the planned studio. |
| `/home` (`home.astro` ~70) | "the cheapest way to reduce exposure" | A health/safety claim. Confirm the wording or soften. |
| `/home` pregnancy block (`home.astro` ~306-318) | "If you are pregnant, or bringing a baby with you" and its three points | Guidance touching on health in pregnancy. Needs the owner's (and ideally a professional's) review. |

## Journal copy (CMS content)

These live in the CMS, not in the code: edit them at `/_emdash/admin` → Posts.

| Where | The copy | The question |
|---|---|---|
| Journal post "Nail care during pregnancy" (its excerpt, shown on `/posts`, cards and search) | "Expecting guests ask us more questions than anyone" | The studio has no guests yet. Reword as an intention (e.g. "Expecting guests tend to have the most questions"), or confirm it refers to the owner's past clients. |
| Journal post "What a waterless manicure actually changes" | "…one of the questions we are asked most often" | Same issue: asked by whom, before opening? Reword, or attribute to the owner's previous work. |

## Photography presented as the studio

| Where | The image | The question |
|---|---|---|
| Homepage lens "Inside the lens · our room", and the `/getready` hero ("The studio interior in morning light") | `d-hero-room.webp` | Both present this as *our* room. Is it the Legacy Village studio? |
| `/recruit` hero ("The studio lounge in daylight") | `d-lounge.webp` — dark walnut interior | A different room from the one above, also captioned as the studio. Which photo is the Legacy Village room? |
| Homepage | `e-space.webp` — a render | A render shown alongside photographs. Is it the planned studio? If not, caption it as mood, or replace. |
| | All three | Tell us which one is the real room; the others either get captioned as mood/inspiration or are replaced. |
| `/waitlist` hero | `d-hero-drop.webp` — a saturated green leaf with a drop | It sits outside the stone palette and says nothing about the studio. Confirm or replace. |
| Journal post hero (CMS media) | The painting used as the featured image | Confirm it is licensed and on-brand, or replace it in `/_emdash/admin` → Media. |
