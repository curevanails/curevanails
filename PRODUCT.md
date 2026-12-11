# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Primary: future guests.** People in and around Sugar House and Salt Lake City, Utah, who want nail and skin care that is clean, low-chemical and calm. Before opening, their job is to understand what Cure Và is and join the waitlist.
- **Secondary: the founding team.** Nail technicians, estheticians, lash and brow specialists and cosmetologists considering a new studio. Their job is to see the roles and apply (`/recruit`, `/recruit/apply`).
- **Internal: the owner's team.** Reviews applicants and the waitlist in the admin console (`/admin`, `/admin/mail`); out of scope for public-site design work.

## Product Purpose
Cure Và is a waterless nail and skin care spa opening March 15, 2027 (`src/data/opening.ts`) at Legacy Village, Sugar House, UT. Until then the site exists to build the waitlist and hire the founding team. Success before opening: waitlist signups, then applications. Booking does not exist yet; every call to action leads to the waitlist.

## Positioning
- Waterless and low-chemical: no shared soaking water, no acrylics, no dip powders, no strong chemical odors.
- Several services in one zero-gravity recline.
- Founded by a nail technician and designed as carefully for the people working in it as for guests: less dust and odor, real training.
- Pregnancy-safe products are a real commitment.

## Operating Context
Pre-launch. The root redirects to `/coming-soon`; `/getready` and `/waitlist` are variants that canonical to it. `/early-access` and `/preview-index` preview the full homepage and are `noindex`. A Journal (EmDash posts) exists but is empty. Visitors arrive mostly from social links and search for nail salons in Sugar House.

## Capabilities and Constraints
- Astro on Cloudflare Workers, server-rendered; EmDash CMS for the Journal. Waitlist form posts to `/api/waitlist` (D1); applications post to `/api/recruit` (D1 + R2).
- Booking (Mangomint) is not wired while the studio is closed; no page may offer booking.
- Pages must work with JavaScript off. One external stylesheet (Google Fonts); `/recruit/apply` may load Turnstile.
- The visual system (version H) is copied byte for byte from the sibling `cureva-ui` repo: system-level CSS changes are made there and re-copied (see CLAUDE.md and `design/version-h/PORTING.md`).
- E2E display tests in `e2e/design.spec.ts` pin many layout and contrast behaviours.

## Brand Commitments
- Name: "Cure Và" (wordmark set lowercase, "cure và"). Some copy writes "CURE VÀ" or "CureVà"; not yet reconciled.
- Interior and brand work credited to The Gallacher Collective.
- The 28 brand photographs in `public/img/` are the only imagery.

## Evidence on Hand
- Real: the opening date and location, the phone number (+1 801 425 3581), opening hours, the four roles and their opening counts (`src/data/roles.ts`), the founder's story on `/recruit`, and the menu: the four services, their prices and times, the Duets and Trios bundles, the $10 enhancements, and the three membership tiers (`src/data/menu.ts`, copied from the client's "CURE Va – MENU AND MEMBERSHIP" PDF).
- **Not evidence (do not rely on, repeat or extend):** the anonymous "founding nail artist" quote, the "Daniela & Tom Reyes" testimonial, the partner/brand list, the journal post titles on `/early-access`, the "what we use" ingredient chips and every "free from" chip on `/preview-index` (claims about products nobody has checked against the stocked brands), and any "10% off your first service" promise (removed until the client confirms it). Flag where they still display.
- No reviews, customer counts, press or awards exist yet.
- Contact addresses `@cureva.co` have no mail server; owner decision pending.

## Product Principles
1. The waitlist is the guest's one action until booking opens.
2. Say only what is true today: the studio is not open yet.
3. Calm over persuasion; the room and the care are the argument.
4. Respect the people who do the work: hiring is a first-class door, not a footer link.

## Accessibility & Inclusion
WCAG 2.1 AA as the floor. Inclusive and pregnancy-safe service is part of the offer; content must work with JavaScript off and on small phones.
