# Content inventory: every user-visible string on the public site

Snapshot of branch `trial/palette-stone`, taken 2026-12-01. Read-only audit; nothing was changed.

Conventions
- Each item is `file:line` then the exact text, trimmed. Entities (`&rsquo;`, `&amp;`, `&mdash;`) are shown as the characters they render.
- **[PENDING]** marks copy listed in `docs/content-review.md` as awaiting client confirmation, or the same sentence repeated elsewhere (marked `[PENDING-same]`).
- `{...}` is a value computed at render time. Constants: `OPENING_SEASON` = "Spring 2027", `OPENING_DAY` = "March 15, 2027", `OPENING_DAY_DMY` = "15 March 2027" (`src/data/opening.ts:18,21,50`).
- Facts that are `null` in `src/data/studio.ts` render nothing today: street, suite, postal code, both emails, all three social URLs. So no email address and no social icon is visible anywhere right now.
- Line numbers inside inline `<script>` blocks are of the `.astro` file.

---

## 1. /coming-soon (`src/pages/coming-soon.astro`)

### Head, SEO
- `coming-soon.astro:64` `<title>` Cure Và — Opening Spring 2027
- `coming-soon.astro:69` meta description: Cure Và — a waterless nail and skin care spa rooted in natural care and zero-gravity comfort. Opening Spring 2027 at Legacy Village, Sugar House UT.
- `coming-soon.astro:71-72` Seo props: title `Cure Và — Opening Spring 2027`, same description as above (becomes og:title, og:description, twitter:*)
- `Seo.astro:61` og:image:alt: The Cure Và lounge in morning light (default image `/og.jpg`)
- `Seo.astro:53` og:site_name: Cure Và
- `coming-soon.astro:82` JSON-LD WebSite name: Cure Và
- `LocalBusinessLd.astro:37-38` JSON-LD description: A waterless nail and skin care spa rooted in natural care and zero-gravity comfort — an intentionally quiet space to disconnect, reset, and slow down.
- `LocalBusinessLd.astro:44-46` areaServed "Salt Lake City, Utah"; slogan "A new way to experience nail care."; knowsAbout Waterless manicure, Pedicure, Facials, Lash lift, Brow shaping; priceRange `$55–$85`

### Preloader and chrome
- `coming-soon.astro:321` aria-label: Loading
- `coming-soon.astro:325` cure và
- `coming-soon.astro:327` Nail therapy · Sugar House
- `coming-soon.astro:331` cursor label: view
- `coming-soon.astro:335` nav aria-label: Primary
- `coming-soon.astro:337` mark aria-label: Cure Và
- `coming-soon.astro:339` cure và / Nail Therapy

### Hero
- `coming-soon.astro:359` eyebrow: Opening Spring 2027 (shown while countdown is on; otherwise "Legacy Village · Sugar House"). Today (more than 60 days out) the eyebrow reads: Legacy Village · Sugar House
- `coming-soon.astro:347` hero image `/img/e-space.webp`, alt="" (decorative). [PENDING] image is a render (content-review, "Photography")
- `coming-soon.astro:360` h1: A new way to experience nail care is coming.
- `coming-soon.astro:361-362` lede: A waterless nail & skin care spa — natural care, zero-gravity comfort, and a quiet space to slow down.

### Waitlist panel
- `coming-soon.astro:365` h2: Be first to know.
- `coming-soon.astro:366` Join the waitlist and we'll email you when booking opens.
- `coming-soon.astro:366` [PENDING] Look out for special gifts, offers, and little surprises throughout our first year. (shown because `CLAIMS.giftsAndSurprises` is true)
- `coming-soon.astro:369` button label: Join the waitlist
- WaitlistForm strings: see section 13

### Countdown / open day
- `coming-soon.astro:374` aria-label: Countdown to opening (only within 60 days of opening)
- `coming-soon.astro:375-378` Days / Hours / Minutes / Seconds
- `coming-soon.astro:381` March 15, 2027 + Open day (what shows today)

### CTA and footer
- `coming-soon.astro:389` button: Join the founding team
- `coming-soon.astro:396` © {year} Cure Và · The Gallacher Collective
- `coming-soon.astro:398` phone link: +1 801 425 3581
- `coming-soon.astro:399` email link: renders nothing (null) [PENDING: contact addresses]
- `coming-soon.astro:400` address: Legacy Village · Sugar House, UT
- `coming-soon.astro:402` aria-label: Legal
- `coming-soon.astro:403-405` Journal · Privacy · Terms
- `coming-soon.astro:407-419` social icons (aria-label Instagram / TikTok / Facebook): render nothing today [PENDING: hidden until real URLs exist]

### Visitor dialog (first visit per session)
- `coming-soon.astro:425` aria-labelledby askH
- `coming-soon.astro:427` h2: What brings you to Cure Và?
- `coming-soon.astro:428` Waterless, zero-gravity, natural nail and skin care. Point us the right way and we'll take it straight there.
- `coming-soon.astro:432` I'm here to be a guest
- `coming-soon.astro:433` Join the waitlist and be first to know when we open.
- `coming-soon.astro:436` I'm here to join the team
- `coming-soon.astro:437` Explore open positions and come be part of the beginning.
- `coming-soon.astro:442` close button aria-label: Close

---

## 2. /preview-index (`src/pages/preview-index.astro`, noindex)

### Head, SEO
- `preview-index.astro:114` title prop `Cure Và` -> `<title>Cure Và</title>` (VersionH `fullTitle` keeps it bare)
- `preview-index.astro:115` description: Waterless nail and skin care at Legacy Village, Sugar House UT — natural nails, clean products, and a zero-gravity chair. Opening March 15, 2027.
- OG defaults as section 1 (og:image:alt "The Cure Và lounge in morning light")

### Hero
- `preview-index.astro:131` hero image alt="" (e-space.webp, a render) [PENDING]
- `preview-index.astro:133` eyebrow: Opening March 15, 2027
- `preview-index.astro:135-137` h1: Enhance / what's already / beautiful.
- `preview-index.astro:139-140` Nail and skin therapy at Legacy Village, Sugar House — natural nails, clean products, and a chair you can rest in.
- `preview-index.astro:141` button: Join the waitlist
- `preview-index.astro:143` Scroll

### Manifesto
- `preview-index.astro:150` h2: Care that starts with your own nail.
- `preview-index.astro:157` aria-label: Our three words; buttons `158-160` Bare / Natural / Intentional
- `preview-index.astro:163-164` We shape and condition the nail you already have. Nothing is built over it.
- `preview-index.astro:165-166` Clean products, low-odour formulas, and a waterless method from the first step to the last.
- `preview-index.astro:167-168` Linen partitions, light that falls in sheets, and a zero-gravity recline to spend the hour in.
- `preview-index.astro:172` alt: Bare, shaped nails with no colour on them
- `preview-index.astro:173` alt: Eucalyptus stems against a pale wall
- `preview-index.astro:174` alt: A quiet treatment room lit by one window
- `preview-index.astro:175` figcaption: Bare (changes with the word)

### How a visit goes (hidden: `SHOW_VISIT = false`, `preview-index.astro:51`; copy kept in data at 54-59, see /home section 3 for the identical text)

### Promises
- `preview-index.astro:212` h2: Cure Và promises.
- `preview-index.astro:213` Everything here is chosen with your well-being in mind, and the well-being of the people caring for you. Calm, clean care, from the first step to the last.
- `preview-index.astro:67-73` ledger (name / line):
  - Non-toxic / No acrylics, no dip powders
  - Waterless / No shared soaking bowl
  - Natural nails / Your own nail, shaped
  - One visit / Nails, skin and lashes together
  - Low odour / Nothing strong in the air
  - Zero-gravity / Legs above the heart
  - Mothers in mind / Chosen with pregnancy in mind
- `preview-index.astro:228` Cure Và · Legacy Village, Sugar House

### Founder
- `preview-index.astro:238` alt: Vy Trinh, founder of Cure Và
- `preview-index.astro:239` alt="" (decorative leaf)
- `preview-index.astro:240` [PENDING] badge: 2026 / Founded in Utah
- `preview-index.astro:243` h2: Where Cure Và started.
- `preview-index.astro:62` quote: "My journey into motherhood inspired CURE VÀ and a healthier approach to nail care. I wanted to create a calm, non-toxic space where clients can relax and our team can feel safe, valued, and supported."
- `preview-index.astro:247` Vy Trinh / Founder, Cure Và

### Waitlist section
- `preview-index.astro:257` h2: Be among the first 100.
- `preview-index.astro:258-260` [PENDING] Booking opens before the doors do. The waitlist hears first, and the first hundred keep founding-member benefits for as long as they stay.
- `preview-index.astro:104-107` [PENDING] benefits:
  - Priority booking before appointments open to the public
  - Founding Member benefits, kept for as long as you stay
  - Preferred pricing on memberships and services
  - An invitation to the pre-opening booking event
- `preview-index.astro:269` h3: Reserve your spot
- `preview-index.astro:270` One email when booking opens. Nothing in between but opening news.
- `preview-index.astro:272` fine print (overrides default): No spam — unsubscribe from any email in one click.
- `preview-index.astro:273` March 15, 2027 Legacy Village, Sugar House UT

### Four things you will notice (`preview-index.astro:77-80`, rendered 282-296)
- `:282` h2: Four things you will notice.
- Comfort / Zero-gravity comfort / An ergonomic zero-gravity chair supports your body for the whole service — legs above the heart, spine unloaded, for as long as the treatment takes. Tags: Legs above heart, Full recline. alt: A zero-gravity recliner in the studio
- Chemistry / Non-toxic by choice / Natural nails, always: no acrylics, no dip powders, no artificial extensions and no strong chemical odours. Cleaner for you, and cleaner for the people who work here. Tags: Natural nails, Low odour, Clean products. alt: Oil worked into the skin from a glass dropper
- Hygiene / Waterless by design / A waterless method throughout: cleaner, more hygienic, and better for the nail over time. Colour holds longer for the same reason. [PENDING-same: "cleaner, more hygienic, and better..."] Tags: Waterless, Longer wear. alt: Clean linen, softly folded, in daylight
- Time / Several treatments, one visit / Nails, skin and lashes can run in the same appointment and the same chair, so an hour and a half covers three things. Tags: Parallel services, One appointment. alt: A sunlit treatment room with daybeds along the windows

### The room and the nail
- `preview-index.astro:304` h2: What is in the air, and what goes on the nail.
- `:305-307` The two questions worth asking if you are pregnant. Move the lens across our room, then take a manicure apart layer by layer.
- `:313` alt: The studio interior, seen in daylight [PENDING: is this the real room?]
- `:322-323` (screen-reader text) Outside the lens, a typical salon: acrylic dust, MMA, dip powder, toluene, formaldehyde, solvent haze.
- `:99-100` floating words: acrylic dust, MMA, dip powder, toluene, formaldehyde, solvent haze
- `:325-326` legend: Inside the lens · our room / Outside · the trade as usual
- `preview-index.astro:189`-adjacent runtime label (`src/scripts/home.js:190-191`) aria-label: A lens over the studio: inside it, our room; outside it, the air of a typical salon. Move it with the pointer or the arrow keys.
- `:333-338` [PENDING] What we use: Organic beeswax · Soy wax · Coconut oils · Hydrating oils · Natural scrubs
- `:344` h3: Six layers go on. Every one has to be safe to breathe.
- `:345-347` A manicure is not one product. It is a stack, applied in order, and each layer is a separate decision about what goes near you for the next hour.
- `:353` aria-label: The six layers, top to bottom
- Layers (`:88-93`), each with Vietnamese subtitle, copy, [PENDING] "Free from" chips:
  - 06 Cuticle oil / Dầu dưỡng da viền móng / Jojoba and vitamin E worked into the nail fold by hand. It is the last thing we do here and the first thing you do at home — the nail is dead, the skin that grows it is not. Free from: Petroleum, Synthetic fragrance, Artificial dye. alt: Cuticle oil worked into the nail fold from a dropper
  - 05 Top coat / Lớp top siêu bóng / chống trạy / Gloss, and the seal that keeps the colour under it from lifting. A manicure that survives three weeks is a manicure you are not back in a chair re-doing — the cheapest way to reduce exposure to any of this. Free from: Formaldehyde resin, TPHP. alt: A single clear drop, held
  - 04 Colour, second pass / Lớp màu (2) / The coat that sets the shade. Two thin passes cure more evenly than one thick one and hold longer, so the colour you leave with is the colour in the bottle. Free from: Camphor, Xylene, Parabens. alt: Colour going on, one thin pass
  - 03 Colour, first pass / Lớp màu (1) / The layer the whole free-from list is really about. Polish is chosen off that list before it is chosen off a colour chart — the three named here are the ones every piece of guidance to pregnant women names first. Free from: Formaldehyde, Toluene, DBP. alt: A colour coat applied at the table
  - 02 Builder / Lớp cốt / gia cố / Strength, built up in a soft gel and cured under light — not mixed in a dish from a liquid and a powder. That single choice is why this room has no monomer smell and no dust hanging in it. Free from: MMA, Liquid monomer, Acrylic dust. alt: Nails shaped, before any colour
  - 01 Base coat / Lớp nền bám dính / The grip layer, and the one that decides how the nail underneath is treated. It bonds colour to the plate, so nothing has to be etched, filed thin or primed with acid to make the colour stay on. Free from: Acid primer, Heavy filing. alt: Bare nails, unpainted
- `:363` label: Free from; `:357` cursor label: See
- `:387-389` h3: If you are pregnant, or bringing a baby with you / Three things decide whether an hour here is a good hour. None of them is the colour.
- `:393-395` What you breathe. No acrylic powder and no liquid monomer means there is no dust to sit in the air and nothing with a smell strong enough to make you want the door open.
- `:396-397` What touches you. Waterless — no shared soaking bowl, and no cuticle cut down to skin that has to heal afterwards.
- `:398-399` How long you sit. Six layers is a short appointment, and you can ask for a pause between any two of them. Tell us and we stop.

### Menu and membership (data: `src/data/menu.ts`, see section 15)
- `:411` h2: Four services, and how they pair.
- `:412-413` Every service is done reclined, and waterless. This is the opening menu; booking opens to the waitlist first.
- `:433` Add to any service · $10 (+ badges LED Light Therapy, Collagen Treatment, Heated Eye Treatment)
- `:439-441` h3: Two or three services, in one recline. / Pair two and save $15. Pair three and save $35. Same chair, same appointment.
- `:446` Duets / Save $15; Trios / Save $35
- `:463-465` h3: Every dollar you pay becomes credit you spend. / Credit spends like cash on any service, and it never expires while your membership is active.
- `:470-472` Cure Và {Essential|Wellness|Restore} / ${price} / month / ${price} of service credit, every month
- `:482` "How it works" list: Pay monthly; Book anything; Pick your free upgrades; Collect your gift (menu.ts:129-132; "Book anything" is NOT relabelled here, unlike /home)
- Service thumbnails alt="" (decorative)

### Careers
- `:496` h2: We're building the team now.
- `:497-500` We're creating the kind of beauty studio we always wished existed — not just for our clients, but for the professionals who care for them. We're looking to connect with nail technicians and estheticians.
- `:502` Training / In the techniques and the service experience Cure Và is built on.
- `:503` A cleaner environment / The same air our clients get, for the whole shift.
- `:504` Comfort by design / From the zero-gravity setup to the service model, built for the person working as much as the person resting.
- `:506-507` See the open roles / Apply now
- `:510` alt: A technician at work; `:511` alt: Linen, folded and lit

### Closing strip, FAB
- `:519` h2: Opening March 15, 2027.
- `:520` Legacy Village, Sugar House. The waitlist books first.
- `:521` Join the waitlist
- `:525` floating button: Join the waitlist

---

## 3. /home (`src/pages/home.astro`; also served at `/` when `HOME_MODE=home`)

Differs from /preview-index: no promises section, no founder badge year, "How a visit goes" is shown, waitlist offers no first-100 list, FAQ and Location are included, second waitlist form.

### Head, SEO
- `home.astro:89` title prop: Waterless nail & skin care in Sugar House -> `<title>Waterless nail & skin care in Sugar House — Cure Và</title>` (51 chars)
- `home.astro:90` description: Waterless nail and skin care at Legacy Village, Sugar House UT — natural nails, clean products, and a zero-gravity chair. Opening March 15, 2027.
- noindex while `HOME_MODE` is off; also `Disallow: /home` in robots.txt

### Hero
- `home.astro:107` alt="" (e-space.webp) [PENDING: render]
- `home.astro:109` Opening March 15, 2027
- `home.astro:111-113` Enhance / what's already / beautiful.
- `home.astro:115-116` Nail and skin therapy at Legacy Village, Sugar House — natural nails, clean products, and a chair you can rest in.
- `home.astro:118` form button: Join the waitlist (source home-hero)

### Manifesto (identical to preview-index)
- `home.astro:127` Care that starts with your own nail.
- `:134` aria-label Our three words; `:135-137` Bare / Natural / Intentional
- `:140-141` We shape and condition the nail you already have. Nothing is built over it.
- `:142-143` Clean products, low-odour formulas, and a waterless method from the first step to the last.
- `:144-145` Linen partitions, light that falls in sheets, and a zero-gravity recline to spend the hour in.
- `:149` alt: Bare, shaped nails with no colour on them; `:150` alt: Eucalyptus stems against a pale wall; `:151` alt: A quiet treatment room lit by one window; `:152` caption Bare

### How a visit goes
- `home.astro:162` h2: How a visit goes.
- `home.astro:163` Swipe → / Scroll sideways →
- `home.astro:165` aria-label: The visit, in six steps
- `home.astro:51-56` six steps (heading / copy / tag / alt):
  - Come straight in. / A front room facing the window and the greenery, and the person who will do your service meets you in it. / Front room / A low-lit lounge with a single plant
  - The chair does the holding. / It takes your legs above your heart and lets your back go. Nothing in the hour asks you to sit up again. / Full recline / A person resting with their eyes closed
  - Your own nail, shaped. / Done dry and warm the whole way through, on the nail you walked in with. / 45 min / A technician shaping a natural nail
  - Skin, at the same time. / Your face is worked on while your hands are. You do not sit up and you do not change rooms. / 60 min / Skin being treated, close and calm
  - A lift and a tint. / Eyes closed for the last stretch of it, and then nothing to do to them for weeks. / 45–60 min / Lashes lifted and tinted, eyes closed
  - Nothing to wash off. / You go back to your day straight from the chair. / Done / A finished, bare manicure

### Founder
- `home.astro:186` alt: Vy Trinh, founder of Cure Và; `:187` alt=""
- `home.astro:188` badge: Utah / Where it began (differs from preview-index "2026 / Founded in Utah")
- `home.astro:191` Where Cure Và started.
- `home.astro:59` quote: "My journey into motherhood inspired Cure Và and a healthier approach to nail care. I wanted to create a calm, non-toxic space where clients can relax and our team can feel safe, valued, and supported."
- `home.astro:195` Vy Trinh / Founder, Cure Và

### Four things you will notice (`home.astro:62-65`)
- `:205` h2: Four things you will notice.
- Same four cards as preview-index (copy and alts identical; "kind" eyebrow not rendered here). [PENDING-same] on "cleaner, more hygienic, and better for the nail over time" (home.astro:64)

### The room and the nail
- `home.astro:226` h2: What is in the air, and what goes on the nail.
- `:227-229` lede identical to preview-index
- `:235` alt: The studio interior, seen in daylight [PENDING]
- `:244-245` sr text; `:247-248` legend Inside the lens · our room / Outside · the trade as usual
- `:253-254` "What we use" chips: render nothing (`WHAT_WE_USE` is empty) -- correct
- `:261` h3: Six layers go on. Every one is a choice. (differs from preview-index "has to be safe to breathe")
- `:262-264` A manicure is not one product... (same as preview-index)
- Six layers (`home.astro:69-74`): same names, Vietnamese subtitles, alts as preview-index. Layer 03 copy differs ("A polish is worth choosing for what is in the bottle before it is chosen off a colour chart."); no "Free from" chips (`FREE_FROM` empty) -- correct
- `:306-318` pregnancy block identical to preview-index

### Menu and membership
- `:330` Four services, and how they pair. / `:331-332` Every service is done reclined, and waterless. This is the opening menu; booking opens to the waitlist first.
- `:352` Add to any service · $10; `:359-360` Pair two and save $15. Pair three and save $35. Same chair, same appointment.
- `:382-384` identical to preview-index
- `:48` "Book anything" relabelled "Spend it on anything"; other three steps unchanged

### Waitlist (second form)
- `home.astro:415` h2: Hear it first.
- `:416-417` Booking opens to the waitlist first, and we email you the date. (+ `OFFER.waitlistPromise`, null)
- `:420` h3: Join the waitlist
- `:421` One email when the date is set. Nothing in between but opening news.
- `:423` March 15, 2027 Legacy Village, Sugar House UT

### FAQ (`src/components/vh/Faq.astro`, `src/data/faq.ts`)
- `Faq.astro:34` "Quick answers" (shown when fewer than 3 approved items; today 2)
- `faq.ts:20-21` Is gel available? / Yes. Gel is available at no extra charge.
- `faq.ts:32-33` When and how does booking open? / Booking opens to the waitlist first, and we email you the date.
- Held, NOT shown (unapproved): colour wear, hygiene, products, pregnancy/nursing, children, parking/accessibility (faq.ts:24-29)
- `Faq.astro:51` "Questions, answered." (used only when 3+ approved)

### Location
- `Location.astro:19-33`: renders nothing (street is null). When live: "Find us in Sugar House.", Parking, Entrance, Get directions

### Careers
- `home.astro:435` We're building the team now.
- `:436-439` We're creating the kind of beauty studio we always wished existed — not just for our clients, but for the professionals who care for them. We're looking to connect with nail technicians and estheticians.
- `:441-443` Training / In the techniques and the service experience Cure Và is built on.; A cleaner environment / The same air our clients get, for the whole shift.; Comfort by design / From the zero-gravity setup to the service model, built for the person working as much as the person resting.
- `:445-446` See the open roles → / Apply now
- `:449` alt: A technician at work; `:450` alt: Linen, folded and lit

### Close, FAB
- `:458` Opening March 15, 2027. / `:459` Legacy Village, Sugar House. The waitlist hears first. / `:460` Join the waitlist →
- `:464` floating button: Join the waitlist

---

## 4. /getready (`src/pages/getready.astro`)

### Head, SEO
- `getready.astro:80` title prop: Get ready -> `<title>Get ready — Cure Và</title>`
- `getready.astro:81` description: Cure Và — a waterless nail and skin care spa opening Spring 2027 at Legacy Village, Sugar House. Join the waitlist.
- `getready.astro:84` canonical -> /coming-soon (not noindex)

### Hero
- `:91` Opening Spring 2027
- `:92-93` h1: Enhance what's already beautiful.
- `:94-96` We're creating the kind of space we always wished existed — a calm, non-toxic space focused on healthy nails, radiant skin, and naturally enhanced beauty.
- `:97-99` From waterless nail care to customized facials and lash lifts, every service is designed to help you look polished, refreshed, and completely yourself.
- `:101-102` Join the waitlist / The Cure Và difference
- `:105-106` chips: Calm & non-toxic · Waterless by design
- `:110-111` alt: The studio interior in morning light [PENDING: is this the real room?]

### Waitlist
- `:120-121` h2: Be among the first to experience Cure Và.
- `:123-124` [PENDING] The first 100 subscribers will receive:
- `offer.ts:13-16` [PENDING] list: Priority booking before appointments open to the public / Founding Member benefits / Preferred pricing on memberships and services / Access to our pre-opening booking event
- `:133` h3: Reserve your spot
- `:134` Leave your email and we'll be in touch before we open.
- `:137` button: Join the waitlist; fine print (offer.ts:18): No spam. Opening news only, and one-click unsubscribe from any email. + link "How we use your email"

### Difference (`getready.astro:31-47`)
- `:148` The Cure Và difference
- 01 Zero-gravity comfort / Leave the traditional salon chair behind. Relax in an ergonomic zero-gravity chair designed to support your body while you enjoy your service.
- 02 Waterless by design / No shared soaking basins. Our waterless approach is cleaner, more hygienic, and better for long-term nail health. [PENDING]
- 03 Beauty that fits your schedule / Enjoy multiple services during the same appointment — from nail care and facials to lash lifts and more — so you can make the most of your time.

### Careers
- `:169` alt: A technician applying polish
- `:171` h2: Grow with us from day one.
- `:172-174` We're creating the kind of nail & skin care spa we always wished existed — not just for our guests, but for the professionals who care for them.
- `:175-176` Opening in Sugar House in Spring 2027, we're looking to connect with:
- `:178-179` chips: Nail Technicians · Estheticians
- `:183` Why grow with us?
- `:51-61` Training / You'll receive training in the unique techniques and service experience that make Cure Và different from a traditional salon.; A cleaner environment / No acrylics, no dip powders, and no strong chemical odors. Our focus is on clean products and long-term wellness.; Designed with comfort in mind / From our specialized zero-gravity setup to our thoughtful service model, every detail is designed to create a more comfortable experience for both clients and professionals.
- `:190-191` Apply now / See open roles
- `:193-194` [PENDING] Leave your information and we'll personally reach out when interview scheduling begins this fall.

---

## 5. /waitlist (`src/pages/waitlist.astro`)

### Head, SEO
- `waitlist.astro:64` title prop: Waiting list -> `<title>Waiting list — Cure Và</title>`
- `waitlist.astro:65` description: A waterless nail and skin care spa. Cure Và opens Spring 2027 at Legacy Village, Sugar House — join the waitlist.

### Hero
- `:75` Opening Spring 2027
- `:76-77` h1: Enhance what's already beautiful.
- `:78-80` [PENDING] A private, gender-inclusive nail & skin care spa built around stillness — and the signature Zero-Gravity experience.
- `:81-82` Opening Spring 2027 at Legacy Village.
- `:84-85` Join the waitlist / The Cure Và difference
- `:90` alt: A drop of serum caught in the light [PENDING: image outside palette]

### Waitlist
- `:99` h2: Be first through the door
- `:100-101` Be among the first to experience Cure Và. [PENDING] The first 100 subscribers will receive:
- perks list (offer.ts) [PENDING] as in section 4
- `:107` [PENDING] Only the first 100 subscribers get founding perks
- `:114` h3: Reserve your spot
- `:115` Founding-member access, before anyone else. (when perks exist; else "Leave your email and we'll be in touch before we open.") [PENDING]
- `:118` Join the waitlist; fine print as in section 4

### Difference
- `:128` The Cure Và difference; three cards identical to /getready (`waitlist.astro:30-46`)

### Careers
- `:148` alt: A technician at work
- `:150` h2: Why grow with us?
- `:151-153` [PENDING] We're building the founding team of a calmer kind of nail & skin care spa. Fair pay, a humane pace, and a real say in how we do things.
- `:155-156` Apply now / See open roles

---

## 6. /recruit (`src/pages/recruit.astro`)

### Head, SEO
- `recruit.astro:86` title Careers -> `<title>Careers — Cure Và</title>`
- `recruit.astro:87` description: Cure Và is building its founding team in Sugar House — nail technicians, estheticians, lash & brow specialists and cosmetologists. Opening Spring 2027.
- JSON-LD JobPostings `recruit.astro:46-49` (visible to Google): descriptions e.g. "Natural-nail work in a waterless studio...", "Lash and brow work for a studio that favours natural enhancement..."; `POSTED = "2026-08-01"` (line 42); validThrough = 2027-03-15

### Hero
- `:100` Careers · Sugar House · Spring 2027
- `:101` h1: Come build something unique.
- `:107-108` We're creating a different kind of nail & skin care spa — a thoughtful place for guests and professionals alike.
- `:110-113` chips: Nail Technicians · Estheticians · Lash & Brow Specialists · Cosmetologists
- `:116-117` Apply now / See the open roles
- `:123` alt: The studio lounge in daylight [PENDING: d-lounge.webp, different room]

### Why we exist
- `:132-133` h2: Built for the people who do the work.
- `:136-138` During my pregnancy with my first baby, I started looking at my work as a nail technician differently. I became more aware of the products, dust, sanitation, and overall environment that come with the work.
- `:139-141` That led to a simple idea: create a different kind of nail care spa — one that considers both guests and the professionals who care for them.
- `:142-144` Thoughtful products. Natural nail care. High standards of cleanliness and sanitation. Less dust and odor. A more comfortable way to work.

### A studio built for the people in it
- `:153-154` h2: A studio built for the people in it
- `:158-161` Training / You'll receive training in the unique techniques and service experience that make Cure Và different from a traditional salon.
- `:164-166` A cleaner environment / No acrylics, no dip powders, and no strong chemical odors. Our focus is on clean products and long-term wellness.
- `:169-172` Designed with comfort in mind / From our specialized zero-gravity setup to our thoughtful service model, every detail is designed to create a more comfortable experience for both clients and professionals.

### Pull quote
- `:180` aria-label: From a founding nail artist
- `:182-184` [PENDING] "I've worked in salons for twelve years. This is the first one designed as carefully for the people working in it as the people visiting."
- `:185` [PENDING] A founding nail artist · On joining early

### Roles
- `:194-195` h2: Four roles, opening Spring 2027
- `:196-197` 6 founding-team openings in Sugar House. We'd love to connect early.
- RoleAccordion (section 14)
- `:203-204` Not quite your title but this feels like your kind of place? Tell us anyway — we'd love to meet you.
- `:205` Apply now

---

## 7. /recruit/apply (`src/pages/recruit/apply.astro`)

### Head, SEO
- `apply.astro:30` title Career Application -> `<title>Career Application — Cure Và</title>`
- `apply.astro:31` description: Apply to join the Cure Và founding team in Sugar House — nail technicians, estheticians, lash & brow specialists and cosmetologists.

### Form
- `:83` ↓ See the open roles
- `:84` h1: Career application
- `:85` Nail · Esthetics · Lash & Brow · Cosmetology — tell us a little about yourself.
- `:93` * Required
- Section "Contact information" (`:99`): First Name * (`:102`); Last Name * (`:103`); Email Address (optional) (`:107`, placeholder `name@example.com`, `:109`); Phone Number * (`:113`, placeholder `(801) 000-0000`, `:115`)
- Section "Professional information" (`:125`):
  - `:136` Which position(s) are you interested in? * (required) (select all that apply)
  - `:138-141` Nail Technician; Esthetician; Lash & Brow Specialist; Cosmetologist
  - `:147` What is your current status? *
  - `:149-151` Licensed in Utah; Currently attending beauty school; Transferring my license to Utah
  - `:157` Expected Graduation Date (if applicable); `:160` placeholder: Month / Year; `:163` button aria-label: Choose month and year; `:167` Type MM/YYYY, or pick a month.
  - `:183` popover aria-label: Choose a graduation month; `:185` Previous year; `:190` Next year; months Jan..Dec (`:196`); `:201` Clear; `:202` This month
  - `:208` Which best describes you? *
  - `:210-211` I'm currently in beauty school or recently graduated.; I've worked in a salon or spa before.
  - `:217` What type of position are you looking for? *; `:219-220` Full-time; Part-time
- Section "Portfolio" (`:230`):
  - `:237` Upload your Resume (optional); `:238` Drag and drop or click to browse (PDF, Word); `:240` aria-label: Résumé file
  - `:244` OR
  - `:247` Instagram Portfolio / Facebook / LinkedIn; `:248` placeholder: @yourhandle or a profile link
- Section "Short question" (`:256`): `:260` Why would you like to work at Cure Và?; `:261` placeholder: 2–3 sentences is perfect…
- `:271` I agree to be contacted about future career opportunities at Cure Và. (optional)
- `:287` button: Submit Application; `apply.astro:1144` while sending: Submitting…
- `:291-292` Your data is securely processed and reviewed only by our hiring team. + link "How we use your details"

### Validation and errors (inline script)
- `apply.astro:888-891` Choose at least one position. / Choose your current status. / Choose the one that describes you. / Choose full-time or part-time.
- `:936` First name is required. / Enter your first name — letters only.
- `:937` Last name is required. / Enter your last name — letters only.
- `:939` Enter a valid email address, e.g. jane@example.com.
- `:941-943` Phone number is required. / Phone number can't contain letters. / Enter a 10-digit US phone number.
- `:945` Use the Month / Year format, e.g. 05/2027.
- `:652` The human check could not load. Please reload the page, or try again on a different network (mobile data usually works).
- `:1115` Please complete the human check above.
- `:1116` Please complete the highlighted fields ({n} remaining).
- `:1175` fallback: Please review the highlighted fields and try again.
- `:1178` Network error. Please check your connection and try again.
- Server (`src/pages/api/recruit.ts`): :143 Too many submissions from this network. Please try again later.; :154 Expected multipart form data.; :266 Failed to store the uploaded file.; :313 Failed to save application.; turnstile.ts:62,80 Please complete the human check.
- Résumé wrong type/over 10 MB: `apply.astro:1007-1009` only adds a red outline (`.drop.err`, :562); no text

### Thank-you card (`apply.astro:306-315`)
- Thank you, friend. (name replaced after submit)
- Your application is in. We'll review your application and be in touch soon. Have a wonderful day.
- Back to careers / Visit the lounge (links to /coming-soon)

### Roles section (`apply.astro:322-332`)
- h2: Who we're hiring for Spring 2027
- 6 founding-team openings in Sugar House — the application above covers every role.
- RoleAccordion with "Apply for this role →" pointing at `#form`

---

## 8. /privacy (`src/pages/privacy.astro`)

- `privacy.astro:34` title Privacy -> `<title>Privacy — Cure Và</title>`
- `:35` description: What Cure Và collects when you join the waitlist, apply for a job or visit this site, where it is stored, and how to ask us to delete it.
- `:41` h1: Privacy
- `:43` Draft pending legal review (shown because `legalName` is null)
- `:44` Last updated 29 November 2026
- `:47-48` We keep this short on purpose. Below is what this site collects, where it is stored, who can see it, and how to get it removed.
- `:21-29` TOC: The waitlist; Referral links; Job applications; Email we send; Visit counts; The one cookie; Other services; How long we keep things; Asking us to delete your data
- Sections (headings, then body at the lines shown): The waitlist (`:60-63`); Referral links (`:67-68`); Job applications (`:72-74`); Email we send (`:78-81`); Visit counts (`:85-87`); The one cookie (`:91-92`); Other services your browser contacts (`:96-102`; the TOC calls this "Other services"); How long we keep things (`:106-114`, "Proposed, not yet automatic:"); Asking us to delete your data (`:118-123`)
- Key sentences: `:61` When you join, we store your email address. You can also give us a first name, what you are interested in, and a ZIP code. Those three are optional. A phone number is optional too, on the forms that ask for one. / `:73` ...your licence status, expected graduation month... / `:92` ...recognize you as the person who just signed up. / `:100` ...(for example, five signups in ten minutes). / `:122` Call or text +1 801 425 3581 and tell us what you want removed. (no email shown while `hello` is null)

## 9. /terms (`src/pages/terms.astro`)

- `terms.astro:18` title Terms -> `<title>Terms — Cure Và</title>`
- `:19` description: The terms for using the Cure Và website: no booking or payment yet, pre-opening details may change, and Utah law applies.
- `:25` h1 Terms; `:27` Draft pending legal review; `:28` Last updated 29 November 2026
- `:31-33` These are the plain terms for using this website. How we handle your information is on the privacy page.
- Sections: Using the site (`:38`), No booking or payment yet (`:43`: The studio has not opened. You cannot book an appointment or pay for anything on this site. Joining the waitlist is free and does not reserve a time, a price or a place.), Details may change before we open (`:48`), Applying for a job (`:53`), Our content (`:58`), Liability and governing law (`:63`), Questions (`:68-72`: Call or text +1 801 425 3581.)

## 10. 404 (`src/pages/404.astro`, uses `Base.astro`, not VersionH)

- `404.astro:5` title Page not found -> `<title>Page not found — {CMS site title}</title>`; noindex, follow; no description
- `:7` h1: Not here.
- `:8` The page you're looking for doesn't exist, or has moved.
- `:9` Join the waitlist (-> /coming-soon#waitlist)
- `:10` Read the Journal (-> /posts)
- Chrome: `Base.astro` supplies its own nav and footer (e.g. `Base.astro:375` © {year} Cure Và All rights reserved.); not inventoried here beyond that line

---

## 11. Shared chrome: `src/layouts/VersionH.astro`

- `:57` default description: Cure Và — a waterless nail and skin care spa at Legacy Village, Sugar House UT. Opening Spring 2027. (100 chars)
- `:14` `<title>` rule: `{title} — Cure Và` (unless title is exactly "Cure Và")
- `:21-27` NAV labels: The studio (/coming-soon), Careers, Apply, Journal (when enabled), Search. Bar shows the first three.
- `:4,8` nav button: Apply now (on /recruit*) else Join the waitlist
- `:169` Skip to content
- `:175,179,181` preloader: Loading / cure và / Nail therapy · Sugar House
- `:206` cursor label: view
- `:211` aria-label: Cure Và — home; `:213` cure và / Nail Therapy
- `:223` Menu (burger); `:231` panel aria-label: Menu; `:234` aria-label: Sections
- `:244` alt: Two hands resting, nails bare and shaped
- `:246-248` panel meta: Opening Spring 2027; Where Legacy Village, Sugar House UT; Call +1 801 425 3581
- `:266-267` Waterless nail and skin care, rooted in natural care and zero-gravity comfort.
- `:270` Studio; `:271` address lines: Legacy Village / Sugar House, UT; `:273` Hours from 15 March 2027: Mon–Sat, 9:00 AM – 7:00 PM
- `:272,288-289` hello and careers emails: render nothing (null) [PENDING]
- `:276-281` Explore: Careers, Apply, Journal, Search; `:285` Contact: phone, (emails), (socials: none today) [PENDING]; `:297` Apply now
- `:306` © {year} Cure Và. All rights reserved.
- `:307-308` Journal, Search, Opening (-> /coming-soon), Privacy, Terms
- `Seo.astro:61` og:image:alt: The Cure Và lounge in morning light

## 12. /posts and /search (not in requested list; noted because chrome links to them)
- `search.astro:37` description: Search the Cure Và journal — notes on waterless nail care, natural products, and the spa we are opening in Sugar House in Spring 2027.
- Journal is empty (PRODUCT.md) but linked from the footer, menu, 404 and /coming-soon footer.

---

## 13. `src/components/vh/WaitlistForm.astro`, `ProfileStep.astro`, `ShareLink.astro`

### WaitlistForm
- `:113` sr label: Email address
- `:115` placeholder: Enter your email address
- `:117` button: Join the waitlist (default; overridden per page via `label`)
- `:100` success (already): You're already on the list — we'll be in touch.
- `:102` success (profile saved): Saved — thank you.
- `:103` success (new): Check your inbox — your welcome email is on its way.
- `:139` error (server, no-JS): We couldn't save that address. Check it and try again.
- `:139` error (check, no-JS): We couldn't run the quick human check — it needs JavaScript. Turn it on and try again, or call us on +1 801 425 3581.
- `:147` fine print: {OFFER.finePrint} How we use your email. (default "No spam. Opening news only, and one-click unsubscribe from any email.")
- `:286` Email address is required. / Enter a valid email address.
- `:307` Please complete the human check.
- `:308` The human check could not load. Please reload the page, try again on a different network, or call us on +1 801 425 3581.
- `:355-356` You're already on the list — we'll be in touch. / Check your inbox — your welcome email is on its way.
- `:372` Something went wrong. Please try again.
- `:384` Network error. Please try again.
- `:241` Enter a 5-digit ZIP code.
- `:263` Saved — thank you.
- `:269` We couldn't save that. Try again.
- `:273` Network error. Please try again.
- Server (`api/waitlist.ts`): :172 Too many signups from this network. Please try again later.; :185 Could not read the submission.; :336 Failed to save your spot.
### ProfileStep
- `:25` Tell us a little more; `:26` Optional. It helps us plan what to open with.; `:28` We couldn't save that. Check it and try again.; `:30` First name; `:35` What interests you; options (`waitlist-db.ts:70-75`): Nails, Skin, Lashes, Membership, Expecting, Gifting; `:46` ZIP code; `:51` Save; `:52` Skip
### ShareLink
- `:28` Share your link; `:29` Know someone who'd like this? Send them your link.; `:32` sr: Your link; `:36` Copy; `:41` Text; `:43` WhatsApp; `:45` Email (mailto subject "Cure Và"); `:101` Copied / Press and hold to copy; `:102` Link copied. / Select the link and copy it.
- `OFFER.referralReward` is null, so no reward text shows

## 14. `src/components/vh/RoleAccordion.astro` and `src/data/roles.ts`
- `RoleAccordion.astro:38` Apply for this role →
- `roles.ts:75` meta: "{n} opening(s) · Full-time / Part-time"
- Nail Technician (2): We're looking for someone who takes pride in their work, enjoys creating meaningful connections with clients, and wants to grow with a team that's redefining the salon experience. Points: Licensed (or eligible for Utah licensure); Kind, dependable, and detail-oriented; Excited to learn and grow with us (`roles.ts:25-33`)
- Esthetician (2): We're looking for someone who genuinely enjoys helping others feel confident, values a calm and welcoming environment, and wants to be part of building something special from the beginning. Points: Licensed (or eligible for Utah licensure); Warm, caring, and professional; Passionate about continuous learning (`roles.ts:36-44`)
- Lash & Brow Specialist (1): We're looking for someone who appreciates natural beauty, pays attention to the little details, and enjoys building lasting relationships with every client. Points: Licensed (or eligible for Utah licensure); Patient, reliable, and detail-oriented; Committed to delivering a thoughtful experience (`roles.ts:47-55`)
- Cosmetologist (1): We're looking for someone who enjoys working with people, embraces learning new techniques, and wants to help shape the culture of a growing wellness-focused studio. Points: Licensed (or eligible for Utah licensure); Positive, adaptable, and team-oriented; Interested in growing with Cure Và (`roles.ts:58-66`)

## 15. Data files that feed copy
- `studio.ts:18` name "Cure Và"; `:21` phone +1 801 425 3581; `:29-39` venue Legacy Village, locality Salt Lake City, neighbourhood Sugar House, region UT; `:50-52` hours Monday-Saturday 09:00-19:00; emails, street, socials all null; `:94-104` CLAIMS (hostsRole, anonQuote, interviewSeason, giftsAndSurprises, all true)
- `offer.ts:9-25` waitlistPromise null; benefits (4 items, [PENDING]); finePrint "No spam. Opening news only, and one-click unsubscribe from any email."; foundingCap null; referralReward null; bookingOpensDate null
- `opening.ts:12,18,21,50` OPENING 2027-03-15T09:00:00Z; Spring 2027; March 15, 2027; 15 March 2027 (en-GB)
- `faq.ts` as in section 3
- `menu.ts:23-55` Signature Manicure 45 min $55; Zero-Gravity Pedicure 60 min $85; Lash Lift & Tint 45–60 min $85; Signature Facial 60 min $85 (each with an "includes" sentence)
- `menu.ts:65-70` Duets (save $15): The Glow & Recline (Facial + Pedi, 90 min, $155); The Polished Radiance (Manicure + Facial, 60–75 min, $125); The Lash & Recline (Pedi + Lash, 90 min, $155); The Pure Lift (Facial + Lash, 120 min, $155)
- `menu.ts:74-87` Trios (save $35): The Head-to-Toe ($220, 90–120 min); The Complete Renewal ($190, 90–120 min)
- `menu.ts:91` Enhancements $10: LED Light Therapy, Collagen Treatment, Heated Eye Treatment
- `menu.ts:103-125` Essential $55 (1 free add-on; 10% off retail; mini box every 3 months); Wellness $85 (2; 20%; signature box); Restore $155 (3; 25%; VIP box)
- `menu.ts:128-133` Pay monthly; Book anything; Pick your free upgrades; Collect your gift
- `roles.ts` as in section 14; `products.ts` both lists empty (nothing renders)

---

## Observed issues

Ordered by importance within each group. "Pending" means also in content-review.md.

### A. Claims the studio cannot make yet, or that imply it is open (PRODUCT.md principle 2)
1. `preview-index.astro:258` "Booking opens before the doors do." and `:520` "The waitlist books first." and `:104,107` "Priority booking" / "pre-opening booking event", `offer.ts:13,16` same. PRODUCT.md says no page may offer or imply booking. Pending (benefits); the two closing lines are not in content-review.md.
2. `home.astro:51-56` "How a visit goes" is live on /home (it is hidden on /preview-index) and describes the room and service as if real: "A front room facing the window and the greenery", "Done dry and warm the whole way through". Not in content-review.md.
3. `home.astro:128-145`/`preview-index.astro:167` "Linen partitions" contradicts `waitlist.astro:78` "A private ... spa" (pending question, but the two live pages now disagree on whether the space is private or open).
4. `home.astro:441-443`, `preview-index.astro:497-503` "The same air our clients get, for the whole shift" and "our clients" imply existing clients; `getready.astro:172` says "guests". Also `preview-index.astro:62`/`home.astro:59` quote says "clients can relax". Not in content-review.md.
5. `recruit/apply.astro:313` button "Visit the lounge" implies a lounge exists to visit; it links to /coming-soon.
6. `home.astro:63-64`, `preview-index.astro:79` "Colour holds longer for the same reason" and tag "Longer wear" are product-performance claims not on the pending list. Also `home.astro:70` "the cheapest way to reduce exposure to any of this" and `:244-245` "Outside the lens, a typical salon: acrylic dust, MMA..." (disparaging the trade) are unreviewed. `preview-index.astro:91` "guidance to pregnant women names first" is a health claim.
7. `preview-index.astro:73` "Mothers in mind / Chosen with pregnancy in mind" and `home.astro:306-318` pregnancy block ("Three things decide whether an hour here is a good hour") make pregnancy-safety claims; PRODUCT.md calls it a real commitment but `faq.ts:27` keeps the pregnancy answer unapproved (BLK-07, no medical claim). Inconsistent standard.
8. `apply.astro:291` "Your data is securely processed and reviewed only by our hiring team." is a security promise; the admin console and email alerts also touch it (`privacy.astro:74`).
9. `coming-soon.astro:366` gifts/offers line, `getready.astro:194` "this fall", `waitlist.astro:78,152`, `recruit.astro:182-185`, `preview-index.astro:240`, `:334-338`, `:88-93` are all pending and still live.
10. `recruit.astro:196` "6 founding-team openings" is a count of open positions shown next to "Four roles"; fine, but `coming-soon`/`getready.astro:178-179`/`home.astro:439`/`preview-index.astro:500` list only nail technicians and estheticians while /recruit lists four roles. Role lists disagree by page.

### B. Stale time references (today is 2026-12-01)
11. `getready.astro:194` "interview scheduling begins this fall": fall ends 21 Dec; effectively stale (pending). `studio.ts:100` flag.
12. `recruit.astro:42` `POSTED = "2026-08-01"` (a hard-coded datePosted that predates the content review) and `:43` validThrough = opening date: Google will drop the postings on the day the studio opens, though hiring may continue.
13. `privacy.astro:19`, `terms.astro:14` "29 November 2026" is hard-coded in `D Month YYYY` order; the rest of the site uses `March 15, 2027`.
14. `opening.ts:12` OPENING = `2027-03-15T09:00:00Z` is 3:00 AM Mountain time; the countdown (`coming-soon.astro:374`) will hit zero six hours early in local terms. (Countdown appears only within 60 days, from 14 Jan 2027.)
15. `opening.ts:50` `OPENING_DAY_DMY` "15 March 2027" (footer, `VersionH.astro:273`) vs `OPENING_DAY` "March 15, 2027" elsewhere: two date formats on the same page.
16. `coming-soon.astro:357` and PRODUCT.md note that "Spring 2027" and "March 15, 2027" appear side by side on different pages; /home and /preview-index say March 15, /coming-soon, /getready, /waitlist, /recruit, /apply, the footer panel and `<meta>` say Spring 2027.

### C. Brand spelling
17. `preview-index.astro:62` quote reads "CURE VÀ" (home.astro:59 reads "Cure Và"): the one place the all-caps form shows. Also comments `getready.astro:8-9` only.
18. `coming-soon.astro:325`, `VersionH.astro:179,213,265` use the lowercase wordmark "cure và" (intended); `Seo.astro:61` etc. fine. Tagline inconsistency: preloader "Nail therapy · Sugar House" (`:327`, `VersionH.astro:181`) vs mark "Nail Therapy" (`:339`, `:213`).
19. No `Cure Va` (no diacritic) or `CureVà` found in public copy.

### D. Inconsistent facts
20. Waitlist offer text varies: `getready.astro:123` "first 100 subscribers will receive"; `waitlist.astro:107` "Only the first 100 subscribers get founding perks"; `preview-index.astro:257` "Be among the first 100", ":259" "the first hundred keep founding-member benefits"; `home.astro` shows none. Benefit wording differs between `offer.ts:14` ("Founding Member benefits") and `preview-index.astro:105` ("..., kept for as long as you stay"), and `offer.ts:16` "Access to our pre-opening booking event" vs `preview-index.astro:107` "An invitation to the pre-opening booking event".
21. Fine print differs: `offer.ts:18` "No spam. Opening news only, and one-click unsubscribe from any email." vs `preview-index.astro:272` "No spam — unsubscribe from any email in one click." (content-review.md still describes an older small print "No spam — just opening news, priority booking, and your founding-member invitation", which the code no longer contains: the review doc is out of date here).
22. Founder badge: `preview-index.astro:240` "2026 / Founded in Utah" (pending) vs `home.astro:188` "Utah / Where it began".
23. Founder voice: `recruit.astro:136` first person "my pregnancy with my first baby" is unattributed on /recruit (the quote on /home attributes the founder by name); the "founding nail artist" quote (`:182`) could be read as the same person.
24. Hero line: `coming-soon.astro:360` "A new way to experience nail care is coming." vs `getready/waitlist/home` "Enhance what's already beautiful." (two taglines across holding pages; `LocalBusinessLd.astro:46` slogan is the first).
25. Phone: consistent everywhere (+1 801 425 3581). Address: `Legacy Village, Sugar House UT` (no comma; `home.astro:423`, `preview-index.astro:273`, `VersionH.astro:247`, meta descriptions) vs `Sugar House, UT` (`studioAddressLines`, footer, coming-soon:400). Hours appear only in the footer (Mon-Sat 9-7) and are not on any page body.
26. Role names consistent: Nail Technician / Esthetician / Lash & Brow Specialist / Cosmetologist; internal value `lash_artist` (`apply.astro:140`) is not visible. Pluralisation varies in chips ("Nail Technicians" vs "nail technicians").
27. Page names: nav "The studio" -> /coming-soon, footer "Opening" -> /coming-soon, page titles "Get ready" / "Waiting list"; `VersionH.astro:22` "The studio" label points at the holding page.
28. Service names consistent between `menu.ts` and `LocalBusinessLd` (`knowsAbout` says "Brow shaping" but no brow service is on the menu; /recruit hires a Lash & Brow Specialist).
29. "Instagram Portfolio / Facebook / LinkedIn" (`apply.astro:247`) vs placeholder "@yourhandle or a profile link" (`:248`).

### E. Duplicate or near-duplicate copy
30. /getready and /waitlist are near-duplicates of each other and of /coming-soon (same offer, same three difference cards `getready.astro:31-47` / `waitlist.astro:30-46`, same hero line). Noted in `waitlist.astro:13-17` and not resolved.
31. `waitlist.astro:99-107`: h2 "Be first through the door", lede "Be among the first to experience Cure Và.", "The first 100 subscribers will receive:", then "Only the first 100 subscribers get founding perks": the 100 promise appears twice in one block and "first" five times.
32. `getready.astro:94` "We're creating the kind of space we always wished existed" and `:172` "We're creating the kind of nail & skin care spa we always wished existed" on one page; `home.astro:436`/`preview-index.astro:497` repeat the idea a third time ("beauty studio").
33. `getready.astro:101`/`hero` and `:137` and `VersionH` bar button: "Join the waitlist" is the label on 3-4 controls per page (hero, bar, form, FAB); fine for one action but the bar button is also the FAB on /home and /preview-index.
34. `getready.astro:51-61` GROW cards are the same three paragraphs as `recruit.astro:158-172` and similar to `home.astro:441-443` (shortened).
35. `home.astro:165-166`, `:142`, `:63`: "no acrylics, no dip powders" repeated in promises, manifesto, difference, careers and layers on one page.
36. `home.astro:416`/`:421` "Booking opens to the waitlist first, and we email you the date." duplicates FAQ answer `faq.ts:33`, which also shows on /home (and `:332` says it a third time).

### F. Wordy or long passages
37. `preview-index.astro:91`/`home.astro:72` layer 03 and 05 paragraphs (3 sentences with em-dash asides); `home.astro:73` layer 02; `privacy.astro:73-74`, `:86` (75 words, one paragraph).
38. `getready.astro:94-99` two ledes of 30+ words before the first button.
39. `home.astro:306-318` pregnancy note: three long bullets under a heading.
40. `preview-index.astro:213` 33-word lede.

### G. SEO / meta
41. `getready.astro:80` title "Get ready — Cure Và" and `waitlist.astro:64` "Waiting list — Cure Và" are weak, non-descriptive; both have a canonical to /coming-soon but no noindex (they are in the sitemap? check `site-map.xml.ts`). `404.astro:5` has no description.
42. `preview-index.astro:114` title is just "Cure Và" (7 chars).
43. `home.astro:89` title is 51 chars (OK, <60). All descriptions are 100-151 chars (all <160). Longest: `recruit.astro:87` 151, `coming-soon.astro:69` 148, `home.astro:90` 145.
44. `coming-soon.astro:69` `<meta name="description">` is set directly and again via `<Seo>`; Seo does not emit a second description tag (only og:description), so no duplicate tag, but the string is written twice in the file and can drift.
45. `Seo.astro:61` og:image:alt "The Cure Và lounge in morning light" is the default for every page: it asserts a lounge exists and differs from the real `/og.jpg` content (unverified). `og.jpg` is the only share image for all pages.
46. `public/robots.txt` `Disallow: /home` plus the `x-robots-tag: noindex` header on /home: a disallowed URL cannot be crawled so the noindex is never read; pick one.
47. `recruit.astro:42` JobPosting description text differs from the visible role copy in `roles.ts` (e.g. Esthetician: "Facials and skin therapy delivered reclined, alongside nail care").

### H. Alt text
48. `coming-soon.astro:347`, `home.astro:107`, `preview-index.astro:131` hero image alt="" while `aria-hidden` wraps it: fine as decorative, but the same render image (e-space.webp) is an important part of the page's message and is unlabelled.
49. `getready.astro:111` "The studio interior in morning light" vs `home.astro:235`/`preview-index.astro:313` "The studio interior, seen in daylight" vs `recruit.astro:123` "The studio lounge in daylight" vs `Seo.astro:61` "lounge in morning light": three descriptions of what may be different rooms (pending).
50. Generic alts: `getready.astro:169` "A technician applying polish", `waitlist.astro:148` "A technician at work", `home.astro:449` "A technician at work", `home.astro:450` "Linen, folded and lit" (decorative-ish; acceptable but thin). `waitlist.astro:90` "A drop of serum caught in the light" while a serum is not a service.
51. `home.astro:150` Eucalyptus image alt does not tie to content. Service thumbnails `home.astro:344`/`:407` alt="" (decorative, fine).
52. `apply.astro:240` file input has aria-label "Résumé file" while the visible label is "Upload your Resume": accent mismatch.

### I. Spelling (US vs UK) and typography
53. British forms on public pages: `home.astro:63,64,65,70-73` and `preview-index.astro:78,79,165,89-91` "colour", "odours", "odour", `recruit.astro:48` "favours", `studio.ts:38` "neighbourhood" (internal). American forms elsewhere: `getready.astro:56`, `recruit.astro:143,165` "odors"; `privacy.astro:92` "recognize"; `apply.astro:149-151` "license". Mixed: `privacy.astro:73` "licence status" vs `apply.astro:151` "license". Pick one (the studio is in Utah: US).
54. Straight apostrophes in `roles.ts:28,39,50,61`, `apply.astro:210,211,310,936,942`, `home.astro:59`-adjacent strings versus curly (`&rsquo;`) in most page copy (e.g. `coming-soon.astro:366`, `getready.astro:94`). Inconsistent typographic apostrophes.
55. `apply.astro:102-103,107,113` Title Case labels ("First Name", "Email Address", "Phone Number", "Submit Application", "Expected Graduation Date") vs sentence case headings ("Contact information"); `apply.astro:30` title "Career Application" vs h1 "Career application"; `apply.astro:237` "Resume" vs "résumé" in privacy.
56. Em-dash density: nearly every paragraph uses " — "; the privacy and terms pages do not, so voice shifts.

### J. Stray files and routes
57. `src/pages/aitlist.astro` is a 0-byte file (created 29 Nov). Astro serves it as `/aitlist`: an empty route (likely a misnamed `waitlist.astro`). Delete it. It is not in robots.txt and may return an empty 200 or an error depending on the adapter.
58. `src/pages/early-access.astro` is a 301 redirect to /preview-index (retired); fine, but the redirect target is noindex and robots-disallowed.
59. `CLAIMS.hostsRole` (`studio.ts:97`) is defined but unused: the "Hosts" hiring line mentioned in content-review.md is no longer on /coming-soon. The review doc is out of date there.
60. `SHOW_VISIT = false` (`preview-index.astro:51`) hides "How a visit goes" on /preview-index while /home ships it, so the two "homepage" pages diverge by design drift.
61. `home.astro:47-48` relabels "Book anything" to "Spend it on anything" but `menu.ts:130` and `/preview-index` (`:482`) still show "Book anything" (booking does not exist yet).
62. `404.astro` links to "Read the Journal" (/posts) though the Journal is empty (PRODUCT.md); also in the footer and menu.
63. Footer "Contact" and `/coming-soon` show no email at all today (both null), so privacy/terms fall back to "Call or text"; consistent, but "Call or text" assumes the number accepts SMS (unverified).
