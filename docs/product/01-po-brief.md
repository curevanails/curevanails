# Cure Và — Product Owner brief (01)

Written 29 November 2026, 106 days before opening (15 March 2027).
Scope: what must be true for a successful release of the public site, soon.
No code was changed and no form was submitted to produce this brief.

How to read the evidence labels used below:

- **Observed** — I saw it in the repo, the dev server (`localhost:4321`) or production (`curevanails.com`) today.
- **Sourced** — from a public page, linked.
- **Assumption** — my estimate; the reasoning is given so it can be challenged.
- **Not verified** — I looked and could not confirm it.

---

## 1. Product summary and positioning

Cure Và is a five-chair, waterless, low-odour nail and skin care spa opening 15 March 2027 at Legacy Village, Sugar House. Every service (manicure $55, zero-gravity pedicure $85, lash lift and tint $85, facial $85) is done reclined, on the natural nail, with no acrylic, no dip powder and no shared soaking water; two or three services can run in the same appointment. It was founded by a nail technician, Vy Trinh, whose pregnancy changed how she saw the work, and it is designed as carefully for the people working in it as for guests. In Salt Lake City nobody else combines waterless, natural-nail-only, reclined multi-service and a credit-based membership; the nearest competitor on method (Soleil Nail Studio, downtown) sells low-odour luxury and nail art, not pregnancy-conscious care, and has no membership.

**The one thing the site must do before opening:** turn a local visitor into a confirmed waitlist member who knows what Cure Và is, what it costs, and what happens next — and give that member a reason and a way to bring one more person.

**The one thing the site must do after opening:** get a visitor from any page to a confirmed Mangomint booking (or membership purchase) in as few steps as possible, and bring them back.

Second door, both phases: a licensed technician can understand the job and apply in one sitting on a phone.

---

## 2. Target users and jobs-to-be-done

### Guests

| Segment | Who | Job before opening | Job after opening | What makes them hesitate |
|---|---|---|---|---|
| **G1. The Sugar House regular** | Women 25–45 living or working within about 15 minutes; already pay $50–90 for gel manicures every 3–4 weeks. Sugar House has roughly 33–36k residents, median age about 33, median household income reported between $98k and $131k depending on source ([Point2Homes](https://www.point2homes.com/US/Neighborhood/UT/Salt-Lake-City/Sugar-House-Demographics.html), [CommercialCafe](https://www.commercialcafe.com/demographics/us/ut/salt-lake-city/sugar-house/)). | "Tell me if this is better than my current salon, what it costs, and let me get in early." | "Book a manicure for Thursday without calling. Decide if the membership pays for itself." | No prices, no address, no photos of the real room, no reviews. Fear that "no acrylic, no dip" means "no long-lasting colour". |
| **G2. The expecting or new mother** | Pregnant, trying, or nursing; often referred by a midwife, doula, prenatal yoga teacher or friend. The founder's own story. | "Tell me exactly what is and isn't in the room and on the nail, in words I can check, and whether I can lie back comfortably." | "Book a slot where I can recline, pause, and maybe bring the baby." | Vague "non-toxic" language. She has read that smell is not a safety test and that labels like "10-free" are marketing terms ([Mount Sinai](https://www.mountsinai.org/files/MSHealth/Assets/HS/Patient-Care/Service-Areas/Occupational-Medicine/NailSalonforphysicians.pdf), [MotherToBaby](https://mothertobaby.org/fact-sheets/working-nail-salon-pregnancy/)). Unverified claims lose her. |
| **G3. The clean-beauty and self-care member** | Buys clean skincare, has a facial or lash routine, likes a predictable monthly ritual; includes gift buyers. | "Is the membership a good deal and can I lock in founding terms?" | "Join a tier, spend credit across nails, skin and lashes, pick up the quarterly box." | Membership rules she can't find: rollover, cancellation, pause, what "founding" actually gives. |

### Candidates

| Segment | Who | Job | What makes them hesitate |
|---|---|---|---|
| **C1. Licensed technician or esthetician** | Utah-licensed (or transferring) nail technicians, estheticians, lash and brow specialists, cosmetologists. Six openings (2 + 2 + 1 + 1, `src/data/roles.ts`). | "Is this a real, better job — pay model, hours, training, start date — and can I apply from my phone in five minutes?" | The site says nothing about pay structure, schedule, benefits, or when interviews happen. An anonymous testimonial. Contact email that bounces. |
| **C2. Student or recent graduate** | In beauty school or newly licensed; Utah requires a state-approved programme and the NIC exams ([Utah DOPL](https://commerce.utah.gov/dopl/cosmetology/apply-for-a-license/nail-technician/)). | "Will they train me, and is it worth applying before I'm licensed?" | Unclear whether "all experience levels welcome" (holding page) is true for every role. |

---

## 3. Market findings

### 3.1 Competitors

Review counts and Instagram follower counts could not be read reliably through search and are marked **not verified**; someone should take them from Google Maps and Instagram directly before this table is used in a deck.

| Name | Positioning | Price points | Booking | Membership | Reviews / IG |
|---|---|---|---|---|---|
| **Soleil Nail Studio** — 254 E 100 S, downtown SLC | "Luxury, Low-Odor Nail Care"; waterless steam pedicures as the signature, Gel-X, builder gel, hand-painted art; "organic", "hospital-grade" cleaning ([site](https://www.soleilnailstudio.com/), [City Cast](https://saltlake.citycast.fm/best/best-pedicures-salt-lake)). **Closest competitor on method.** | Not published on the site; book or call | Boulevard (`blvd.app/@soleilnailstudio`) | None; bridal packages, e-gift cards | IG @soleil.nailstudio; counts not verified |
| **Hunty Nail Bar** — 1311 S 900 E (9th & 9th) | Design-led nail bar and school | Basic manicure from about $65 ([Atly](https://www.atly.com/location/Hunty-Nail-Bar-School)) | Online (system not verified) | Not found | Not verified |
| **Sugarhouse Nail Co. / Sugarhouse Nail Bar** — 2120 S 700 E | Full-service: acrylic, dip, Gel-X, hard gel, waxing ([directory](https://www.recommended.app/directory/sugarhouse-nail-co-salt-lake-city)) | Not published; a directory lists 10% off services over $25 ([ThreeBestRated](https://threebestrated.com/nail-salons-in-salt-lake-city-ut)) | Not verified | None found | Not verified |
| **Gem Nails** — 1295 Miller Ave, Sugar House | Conventional salon, dip and nail art | Builder gel $50, gel pedicure $46 ([MapQuest](https://www.mapquest.com/us/utah/gem-nails-549200492), [Fresha](https://www.fresha.com/lp/en/tt/dip-powder-nails/in/us-salt-lake-city/sugar-house)) | Fresha | None | Not verified |
| **M Vince Nail Spa** — Sugar House Commons | Conventional walk-in nail spa | Not found | Walk-in / phone | None found | Not verified |
| **Coco Art & Spa** — 9th & 9th | Resort-style nail spa ([City Cast](https://saltlake.citycast.fm/best/best-pedicures-salt-lake)) | Not found | Site | Not found | Not verified |
| **The Grand Spa** (Grand America) | Hotel spa; "grand pedicure" with enzyme peel; resident discounts Mon–Thu | Hotel-spa pricing | Hotel | No | — |
| **Lash and facial comparables** near Sugar House | Poppy Wild Beauty, Salon LaMont, Reflections | Lash lift and tint $60–90; facials average about $75 ([Fresha](https://www.fresha.com/lp/en/tt/lash-lifts/in/us-salt-lake-city), [Fresha facials](https://www.fresha.com/lp/en/tt/facials/in/us-salt-lake-city)) | Fresha | — | — |

**Where Cure Và's prices sit.** A gel manicure in Salt Lake City runs about $50, with gel combos and upgrades at $60–90 ([Fresha](https://www.fresha.com/lp/en/tt/gel-nails/in/us-salt-lake-city), [Groupon](https://www.groupon.com/local/salt-lake-city/nail-salons)). At $55 with gel included, the Signature Manicure is priced at the market, not above it — a strength the live site currently hides, because prices appear only on a `noindex` preview page. The $85 pedicure, facial and lash services sit at the upper end of local ranges and need the zero-gravity, 60-minute and "choose your focus" story to justify them.

**National reference points (membership and method).**

| Brand | Model | Number |
|---|---|---|
| GlossLab | Unlimited membership, hygiene-first, waterless | $160/month, $135 first-timer in store ([GlossLab](https://www.glosslab.com/memberships)) |
| EARTH Nail Spa, Dallas | Unlimited membership; founders' price before opening | $99 founders vs $129; press release claims 2,500 memberships sold and a 4,000-person waitlist before a March 2026 opening — self-reported ([Newswire](https://www.newswire.com/news/dallas-nail-spa-draws-large-crowds-following-launch-of-unlimited-22757225)) |
| Varnish Lane | Waterless manicures and pedicures, 9-free polish, about eight locations ([Fox 5 Atlanta](https://www.fox5atlanta.com/news/waterless-nail-care-service-now-available-in-atlanta)) | A waterless DC salon membership was listed at $135/month ([Washingtonian](https://washingtonian.com/2022/09/26/5-salon-spa-and-beauty-memberships-around-dc/)) |
| VIO Med Spa | Capped founding tier | 150 founding memberships per location ([American Spa](https://www.americanspa.com/medical-spa/vio-med-spa-launches-clubvio)) |

Cure Và's credit model ($55 / $85 / $155 banked dollar for dollar) is lower-risk for the guest than "unlimited" and unusual for nails; it reads more like a med-spa bank. It needs one worked example on the page ("Essential pays for one manicure a month and adds a free $10 enhancement") because nobody locally has taught the market this model.

### 3.2 Trends

- **Waterless is established nationally and nearly absent locally.** Chains built on it exist in DC, Atlanta, Charlotte, New York and Dallas; in Salt Lake City the only studio found advertising it is Soleil. No Salt Lake City salon was found claiming "non-toxic" or pregnancy-conscious care as its position. This is an open lane, and also a search term almost nobody is competing for.
- **"Clean" is growing, and the labels are soft.** Demand for 5-free through 21-free polish is rising ([Mordor Intelligence](https://www.mordorintelligence.com/industry-reports/nail-care-market), [Fortune Business Insights](https://www.fortunebusinessinsights.com/pt/nailpolish-market-110578)); the trade press describes "skinification" of nails and a bare-nail look ([Cosmetics Business](https://cosmeticsbusiness.com/the-naked-nail-trend-how-skinification-is-reshaping)). But "non-toxic" and "N-free" have no regulatory definition, and medical guidance says smell is not a safety test and that ventilation and reduced exposure are what matter ([Mount Sinai](https://www.mountsinai.org/files/MSHealth/Assets/HS/Patient-Care/Service-Areas/Occupational-Medicine/NailSalonforphysicians.pdf)). **Implication:** name the brands and the specific exclusions, describe the room's ventilation, and never write "safe in pregnancy" as a medical claim. General guidance for clients is that manicures and pedicures are usually fine in pregnancy, with shared foot baths and broken skin as the main risk ([Healthline](https://www.healthline.com/health/pregnancy/can-you-get-nails-done)) — which is exactly what waterless removes. That is the honest, checkable version of the pregnancy story.
- **Technician health is a real hiring argument.** NIOSH reports elevated risks for nail technicians in early pregnancy ([CDC/NIOSH](https://www.cdc.gov/niosh/nail-technicians/about/)). "The same air our clients get, for the whole shift" is a differentiator no local employer is making.
- **Memberships work.** Salons with membership programmes grew revenue 8% against 2% without, per a 2026 vendor benchmark ([Zenoti](https://www.zenoti.com/thecheckin/salon-service-packages-pricing)); founding tiers sold before opening are now a standard playbook ([LIT Method presale guide](https://www.litmethod.com/pages/pre-sales-membership-strategy)).
- **Zero-gravity** appears in equipment marketing and a handful of studios (a Texas studio in 2022; one Salt Lake City booking page lists a "Zero Gravity Steam Pedicure" — studio not verified). It is a differentiator people do not search for by name; it has to be shown in a photograph or short video, not explained.

### 3.3 What wins locally

1. **Reviews and a real Google profile decide.** 97% of consumers read reviews for local businesses, 71% on Google, 37% on Instagram and 29% on TikTok; 54% visit the website after a good review; 47% think fewer than 20 reviews is not enough ([BrightLocal 2026](https://www.brightlocal.com/research/local-consumer-review-survey/), [DesignRush summary](https://news.designrush.com/small-business-website-after-good-review)). Cure Và has none of these yet, so before opening the site must carry trust on its own: founder, address, prices, real photographs, named products, a working contact.
2. **Google Business Profile can exist before opening — and the window opens in two weeks.** Google allows an opening date up to a year ahead and shows the listing publicly from 90 days before it ([Google Business Profile help](https://support.google.com/business/answer/9174409?hl=en)). Ninety days before 15 March 2027 is **15 December 2026**. Verification can take five or more business days, so the profile needs creating now, with the opening date set before verification.
3. **Waitlists convert on warm traffic and a concrete reward.** Published benchmarks range widely: about 5–10% for coming-soon pages ([SeedProd](https://www.seedprod.com/coming-soon-page-conversion-rate/)), a median near 11% of visitors, 25–45% on warm traffic and 3–10% on paid ([LaunchList](https://app.getlaunchlist.com/tools/waitlist-benchmark)). All are vendor figures; treat them as ranges. The pattern that repeats in successful openings is a capped founding tier, a named benefit, and pre-booking priority ([VIO](https://www.americanspa.com/medical-spa/vio-med-spa-launches-clubvio), [EARTH](https://www.newswire.com/news/dallas-nail-spa-draws-large-crowds-following-launch-of-unlimited-22757225)).
4. **Publish prices.** Soleil and most local competitors do not; Cure Và's are fair. Publishing them is a cheap advantage.
5. **Instagram is the shop window for this category** and Cure Và has no linked profile at all (icons are hidden because the links were `#`). No Cure Và social profile turned up in search (**not verified** that none exists).

---

## 4. Current product assessment

### 4.1 What the site does today (observed)

- `/` redirects to `/coming-soon`: headline, one paragraph, an email-only waitlist form (Turnstile-protected, rate-limited, works with JavaScript off), the opening date, a hiring line, and a first-visit dialog asking "guest or team?".
- `/getready` and `/waitlist` are two more waitlist pages, both canonical to `/coming-soon`, each with different copy and different promises.
- `/preview-index` is the full future homepage: visit walk-through, founder, menu with prices, duets and trios, membership tiers, pregnancy section, hiring. It is `noindex` and blocked in `robots.txt`.
- `/recruit` and `/recruit/apply`: careers page with `JobPosting` structured data, and a complete application form (résumé upload to R2, D1 record, admin dashboard, thank-you email).
- Waitlist signups are stored in D1 with a `source` label, deduplicated, and sent a welcome email; an admin console lists them; a campaign system with templates, scheduling, suppression and one-click unsubscribe exists on the admin Worker.
- A Journal with 10 posts exists in the dev database.
- Quality gates: Playwright suite in Chromium and WebKit, last run **passed**; the homepage preview at 375 px has no horizontal overflow, one `h1`, alt text on all 35 images, lazy loading on 34.

### 4.2 What is missing or blocking release

**A. Defects (observed)**

| # | Finding | Where | Severity |
|---|---|---|---|
| A1 | Production Journal is EmDash's default: title "Journal — My Blog", "0 articles", footer tagline "Thoughts on building for the web", menu "Home / About". Dev has 10 posts and the right title. Production is behind dev, and unseeded. | `curevanails.com/posts` | High — public, indexed, in the sitemap |
| A2 | The seeded welcome email is from an earlier brand: "CureVà", "premium beauty & wellness lounge", "before our **September 2026** launch", "an early-bird perk", blue palette, DM Sans. The opening and discount templates promise "priority booking" and an "early-bird code". The live D1 copy was not inspected; it must be checked. | `src/utils/email-db.ts` (`tpl-welcome`, `tpl-opening`, `tpl-discount`) | High — it is the first thing every signup receives |
| A3 | Every published contact address bounces: `hello@cureva.co`, `careers@cureva.co`, also in the `BeautySalon` structured data. Email actually sends from `hello@curevanails.com`. | every footer, JSON-LD | High |
| A4 | No favicon, no touch icon: `/favicon.ico`, `/favicon.svg`, `/apple-touch-icon.png` all 404 in dev and production. | site-wide | Medium |
| A5 | `/posts` emits two `<link rel="canonical">` tags. | `Base.astro` + EmDash head | Medium |
| A6 | Copyright reads "© 2027" on `/coming-soon` and "© 2026" everywhere else. | `coming-soon.astro` | Low |
| A7 | "interview scheduling begins this fall" on `/getready` — it is late November. | `getready.astro:181` | Medium |
| A8 | A resource request returns 500 on each page in the dev browser console; not identified. | dev | Investigate |
| A9 | On a 375 px viewport the first-visit dialog on `/coming-soon` rendered translucent over the hero text in my capture (dialog `open`, computed opacity 0 three seconds after load). The preview pane was hidden, which can stall animation, so this may be an artefact. Confirm on a real iPhone and Android. | `/coming-soon` | Verify |
| A10 | In dev, `/sitemap.xml` returns EmDash's index (posts only), not the site's own; production serves the right one. The route collision is documented as a future hard error. | `sitemap.xml.ts` | Medium |
| A11 | Structured data: address has no street, postcode or coordinates; `foundingDate` is the opening date (2027) while the homepage badge says "2026 · Founded in Utah"; opening hours are published for a studio that is closed; no `sameAs`. | `/coming-soon` JSON-LD | Medium |

**B. Growth and measurement gaps**

- **No analytics of any kind** (no page-view, conversion or source measurement was found in any page). The team cannot say how many people visit, where they come from, or what share join. Nothing else in this brief can be managed until this exists.
- **No campaign attribution.** `source` records which page the form was on, not which channel sent the visitor (no UTM capture, no referrer).
- **No referral mechanic.** A signup ends at "You're on the list!". No share link, no position, no reason to tell a friend.
- **The form learns nothing about the person.** Email only: no first name (the welcome email has a name slot it can never fill), no interest (nails / skin / lashes / membership / expecting), no postcode. Segmented campaigns and the founder's pregnancy story cannot be targeted.
- **No Google Business Profile, no social profiles linked, no `sameAs`.**
- **The most persuasive content is hidden.** Prices, the founder, the membership and the pregnancy section live on a `noindex`, robots-blocked page. The indexed page is 60 words and a form.
- **Three waitlist pages make three different offers** ("special gifts, offers and little surprises"; "the first 100 subscribers will receive…"; "Founding Member benefits, kept for as long as you stay").
- **No nurture sequence.** One welcome email, then nothing scheduled for 15 weeks. Ten Journal posts exist that could feed it.

**C. Trust and legal gaps**

- **No privacy policy and no terms** (`/privacy`, `/terms` 404). The site collects emails, phone numbers, résumés and licence details and sends marketing email. The apply form says "Your data is securely processed" with nothing to link to.
- **No street address or map** on any guest-facing page; "Legacy Village, Sugar House" is the whole location. Legacy Village of Sugar House is a senior-living community with ground-floor retail at about 1212 E Wilmington Ave ([Big-D Construction](https://big-d.com/projects/legacy-village-of-sugarhouse-senior-housing), [Zillow](https://www.zillow.com/b/legacy-village-of-sugar-house-salt-lake-city-ut-CkCYBt)); a first-time visitor will not know where the door is or where to park. Suite number **not verified**.
- **No FAQ**: parking, how long colour lasts without soaking, whether gel is offered (it is, at no charge — a fact most "natural nail" sceptics need), children and babies, accessibility of a reclined chair, cancellation.
- **No named products.** Every ingredient and "free from" chip is unconfirmed (see 4.3).
- **Photography of unknown provenance** is captioned as "our room".
- **Careers page has no pay model, schedule, benefits or hiring timeline**, and carries an anonymous quote.

**D. Booking readiness (for the second release)**

- Mangomint is chosen (Company ID 463532) and not wired; the old embed is recoverable from git history.
- Nothing yet defines: who gets booking first and how they are let in, how founding members are recognised inside Mangomint, whether memberships are sold online before opening, the cancellation and no-show policy, deposits or card-on-file, gift cards. Mangomint supports an embedded, login-free widget, memberships sold online, gift cards and its own waitlist ([Mangomint](https://mangomint.com/features/online-booking)); whether its membership type can represent "banked dollar credit that never expires while active" is **not verified** and must be confirmed with Mangomint before the membership page promises it.
- Capacity sets how exclusive "first" really is: five chairs, Mon–Sat 9–7, is at most about 300 chair-hours a week (floor plan in `6_29.pdf` shows five stations; the welcome email says "five Zero Gravity chairs").

### 4.3 Open decisions carried from `docs/content-review.md`

All still open; each blocks a requirement below.

1. The "first 100" promise and its four benefits — real, and really capped at 100?
2. "Special gifts, offers and little surprises" — planned?
3. "10% off your first service" — was it ever real? (The discount email template still exists.)
4. "Hosts" on the holding page — a fifth role, or wrong?
5. The anonymous "founding nail artist" quote — name it or remove it.
6. "Interview scheduling begins this fall" — new date?
7. "Fair pay, a humane pace, and a real say" — confirm.
8. "Private, gender-inclusive" — private suites or linen partitions? (The finishes deck says fabric partitions.)
9. "What we use" and every "free from" chip — confirm against stocked brands.
10. "2026 · Founded in Utah".
11. "Cleaner, more hygienic, and better for long-term nail health" — wording.
12. Contact addresses.
13. Social profile links.
14. Two Journal excerpts that speak as if guests already exist.
15. Which photograph, if any, is the real room; the leaf image; the Journal hero painting's licence.

---

## 5. Release goal and success metrics

### 5.1 Three releases

| Release | Date | Goal |
|---|---|---|
| **R1 — "Trusted waitlist"** | Live by **15 December 2026** (the day a Google profile can become visible) | An honest, complete, measurable pre-opening site with a referral waitlist. |
| **R2 — "Founders book first"** | About 15 February 2027, four weeks before opening | Waitlist members book (and can buy memberships) through Mangomint before the public. |
| **R3 — "Open"** | 15 March 2027 | Booking for everyone; reviews start. |

This brief specifies R1 in full and the hand-off plan for R2 and R3.

### 5.2 Why these numbers

**Capacity (assumption, from five chairs and published hours).** 5 chairs × 10 hours × 6 days ≈ 300 chair-hours a week, about 1,300 a month. A new studio with six providers will not run full; at 40–50% utilisation that is roughly 520–650 hours, or about 450–600 appointments in month one at a little over an hour each. With guests returning every three to four weeks, **about 400–500 distinct guests fill the first month.**

**Waitlist to first booking (assumption).** No reliable local-service benchmark was found. Planning on 25–35% of a warm, local, recently-engaged list booking in the first six weeks, 400 bookings needs **1,200–1,600 signups**.

**Reach (sourced range, assumption on mix).** At a blended 10% visitor-to-signup rate — near the published median of 11%, above the 5–10% quoted for coming-soon pages, and below the 25–45% quoted for warm traffic — 1,200 signups needs about 12,000 unique visitors in 15 weeks, around 800 a week. That is demanding for a studio with no social presence today, and reachable with a Google profile, weekly Instagram and TikTok posts, three or four partners and a referral loop adding 15–25%.

### 5.3 Targets

| Metric | Floor | Target | Stretch | Measured by |
|---|---|---|---|---|
| Waitlist members by 15 Mar 2027 (deliverable, not unsubscribed) | 600 | **1,200** | 2,000 | D1 `waitlist` |
| Visitor → signup, all traffic | 6% | **10%** | 15% | analytics + D1 |
| Visitor → signup, direct / social / referral traffic | 12% | **20%** | 30% | analytics by channel |
| Share of signups arriving through a member's referral link | 8% | **20%** | 30% | D1 referral column |
| Signups with first name and at least one interest | 60% | **80%** | — | D1 |
| Welcome email delivered within 5 minutes | 95% | **99%** | — | `email_logs` |
| Welcome email open rate (ecommerce welcome benchmark 35.5%, [Omnisend](https://www.omnisend.com/blog/email-marketing-benchmarks/); a warm local list should beat it) | 40% | **55%** | 65% | email analytics |
| Campaign open rate (benchmark 31%, top decile 45%, [Klaviyo](https://www.klaviyo.com/uk/products/email-marketing/benchmarks)) | 31% | **40%** | 45% | email analytics |
| Unsubscribe per send | < 1% | **< 0.5%** | — | suppression list |
| Completed applications by 31 Jan 2027 | 24 | **40** | 60 | D1 `job_applications` |
| …of which Utah-licensed or transferring | 12 | **18** | — | D1 |
| Apply-form completion (started → submitted) | 40% | **55%** | — | analytics events |
| Google Business Profile | created | **verified and showing "Opening soon" by 15 Dec 2026** | photos, Q&A seeded | GBP |
| Instagram followers by opening (assumption; no benchmark) | 500 | **1,500** | — | Instagram |
| R2: waitlist members who book in the founders' window | 20% | **30%** | 40% | Mangomint + D1 |
| R2: founding memberships sold before opening | 40 | **100** | — | Mangomint |
| R3: Google reviews 30 days after opening (47% of consumers want more than 20, [BrightLocal](https://www.brightlocal.com/research/local-consumer-review-survey/)) | 20 | **40** | 75 | GBP |
| Quality: Lighthouse mobile performance / accessibility on every public page | 85 / 95 | **90 / 100** | — | Lighthouse |
| Quality: open P1 or P2 defects at release | 0 | **0** | — | tracker |

---

## 6. Requirements for release

Each item: rationale in one line, then acceptance criteria (AC). Items marked **(client)** cannot be finished without an answer from section 8.

### MUST — R1 cannot ship without these

**Truth and trust**

- **M1. One waitlist offer, confirmed, everywhere. (client)**
  Three pages currently promise three different things, none confirmed.
  AC: a single written offer approved by the owner; the same wording on every page, in the form's small print and in the welcome email; any benefit not confirmed is absent; "the first 100" appears only if the owner commits to it and the site can show it is still available.

- **M2. Working contact details. (client)**
  Every published email address bounces.
  AC: no `cureva.co` address anywhere in HTML, structured data or email templates; a test message to each published address is received by a person; the phone number is confirmed as the public line; replies to the welcome email reach an inbox someone reads.

- **M3. Full street address, suite, map link and parking note. (client)**
  A visitor cannot find the door, and local search needs name, address and phone to match.
  AC: identical name, address and phone in the footer, a location section, the structured data and the Google profile; a "Get directions" link; one sentence on parking and on which entrance to use.

- **M4. Privacy policy and terms pages, linked from every footer and every form.**
  The site collects personal data and sends marketing email.
  AC: `/privacy` and `/terms` return 200 and are in the sitemap; the policy names what is collected (email, phone, application data, résumés), why, where it is stored, who can see it, how long it is kept, and how to delete or unsubscribe; each form's small print links to it; a postal address appears in every marketing email footer.

- **M5. Resolve every `content-review.md` item on a page that R1 indexes. (client)**
  Principle 2: say only what is true today.
  AC: each of the 15 items is marked keep, change or remove; the site matches; no anonymous testimonial, no unconfirmed ingredient or "free from" chip, no photograph captioned as the studio unless it is; a grep for "this fall", "Hosts", "10% off" and "September 2026" returns nothing.

- **M6. Welcome email rewritten in the current brand and facts.**
  The seeded template names the wrong brand style, the wrong launch month and an unconfirmed perk.
  AC: subject, body and plain-text part use "Cure Và", the 15 March 2027 date, the confirmed offer from M1, the version-H palette and type; it states what happens next and when; it includes the member's referral link (M10), the address, and a one-click unsubscribe; the live D1 template is verified, not only the seed; `tpl-opening` and `tpl-discount` are corrected or removed.

- **M7. Production equals the reviewed build.**
  Production's Journal shows EmDash defaults and production is behind dev.
  AC: `curevanails.com/posts` shows the Cure Và title, the approved posts and no default tagline or "Home / About" menu; either the Journal has at least three client-approved posts or it is removed from navigation and the sitemap; `/`, `/coming-soon`, `/recruit`, `/recruit/apply`, `/posts`, `/privacy`, `/terms` on production match the approved build.

**The homepage**

- **M8. The indexed landing page carries the proof: prices, founder, method, location, FAQ. (client decision: promote the homepage)**
  Prices at market level, a named founder and a clear method are the strongest pre-launch trust signals, and they are hidden on a `noindex` page.
  AC: the page a first-time visitor lands on shows, without leaving it: what waterless means in one sentence, the four services with prices and durations, the founder's name, portrait and story, the membership in brief with one worked example, the address, the opening date, and a waitlist form above the fold and again after the menu; it is indexable and in the sitemap; `/getready` and `/waitlist` redirect (301) to it or are reduced to one campaign variant with identical offer copy; nothing on it offers booking.

- **M9. An FAQ that answers the eight questions a sceptic asks.**
  It removes the reasons not to sign up, and feeds search and AI answers.
  AC: answers, each confirmed by the owner, to: is gel available; how long does colour last without soaking; what "waterless" changes for hygiene; what is and isn't used (named brands); pregnancy and nursing (factual, no medical claim, "ask your provider" line); babies and children; parking and accessibility of the reclined chair; when and how booking opens. Marked up as `FAQPage`.

**Growth**

- **M10. Referral waitlist.**
  A local list grows fastest person to person; today a signup has nothing to do next.
  AC: every member gets a unique link; a signup through it is recorded against the referrer in D1; the success state and the welcome email show the link with share buttons that work without an app (copy, SMS, WhatsApp, email); the reward is one the owner has confirmed and can deliver (for example a free $10 enhancement on the first visit for both people) — no reward text ships unconfirmed; a member cannot refer themselves; duplicate and disposable-address abuse is rate-limited; the admin waitlist view shows referral counts; the whole flow works with JavaScript off (link shown in the redirected page and in the email).

- **M11. Capture first name and interest, without hurting conversion.**
  Segmented, personal email is the difference between a list and an audience.
  AC: email remains the only required field and the form still submits in one step; after success, an optional second step asks first name, interests (nails, skin, lashes, membership, expecting or new parent, gifting) and postcode; answers are stored in D1 and visible and filterable in admin; skipping it loses nothing.

- **M12. Privacy-respecting analytics with conversion and source tracking.**
  Nothing in section 5 can be measured today.
  AC: page views, unique visitors, referrer and UTM parameters recorded for every public page; events for waitlist submit (success / already / error), referral share, apply-form start, each apply-form section, and apply submit; UTM source, medium and campaign and the referrer stored on the waitlist and application rows; a weekly view shows visitors, signups, conversion by channel and referral share; no cookie banner is required by the chosen tool; consistent with the one-external-request rule (first-party or Cloudflare-native collection preferred).

- **M13. Google Business Profile created now, opening date set, then verified.**
  The listing becomes visible 90 days before opening — 15 December.
  AC: profile exists under the owner's account with the category, the M3 address, phone, website, hours and opening date 15 March 2027, set before verification; at least ten real photographs; the website's structured data matches the profile field for field; the profile link is in the footer and in `sameAs`.

- **M14. Local SEO basics on every indexable page.**
  Visitors "arrive mostly from social links and search for nail salons in Sugar House".
  AC: unique title and description per page naming the service and "Sugar House, Salt Lake City"; one canonical per page (fixes A5); `BeautySalon` data with full address, coordinates, price range, `sameAs` and corrected founding date; the sitemap lists every indexable page and nothing else, in dev and production alike (fixes A10); favicon and touch icon present (fixes A4); the share image shows the name, "Opening 15 March 2027" and the location; Search Console verified and the sitemap submitted.

- **M15. Real social profiles, linked. (client)**
  Instagram is where this category is judged; the site links to none.
  AC: Instagram (and TikTok or Facebook if they exist) in the footer, on the success state and in the welcome email; at least nine posts on the Instagram grid before the link goes live; the profile bio links to the waitlist with UTM parameters.

**Hiring**

- **M16. The careers page answers a technician's first four questions. (client)**
  Six hires gate the opening; applicants decide on pay model, schedule, training and timeline.
  AC: `/recruit` states the pay structure (in whatever terms the owner will commit to), expected hours and days, what training covers and whether it is paid, and the interview and start timeline with real dates; "Hosts" resolved; the anonymous quote named or removed; `JobPosting` data updated to match, including `validThrough`.

- **M17. Application confirmation and follow-up that keep a candidate warm.**
  Candidates apply to several studios; silence loses them.
  AC: thank-you email delivered within five minutes, in the current brand, stating when they will hear back; the owner receives the alert; a status change to "interview" in admin can send a templated email; careers contact address works (M2).

**Quality**

- **M18. Zero known P1 or P2 defects; A1–A11 closed or explained.**
  AC: each row in 4.2 A is fixed or closed with a reason; `pnpm build`, `pnpm typecheck` and `pnpm test:e2e` pass; no console errors and no failed requests on any public page.

- **M19. Works on real phones.**
  Most traffic will come from Instagram's in-app browser.
  AC: every public page and both forms checked on iOS Safari, Android Chrome and the Instagram in-app browser at 360, 375 and 430 px; no horizontal scroll, no overlapping text, tap targets at least 44 px; the first-visit dialog is legible, dismissible by button, Escape and backdrop, traps focus and does not reappear after a choice (resolves A9); the waitlist form is reachable within one screen of the top.

- **M20. Accessibility: WCAG 2.1 AA.**
  A stated product commitment, and the audience includes pregnant and older visitors.
  AC: automated audit clean on every public page; keyboard-only completion of both forms; visible focus; errors announced and tied to their fields; contrast passes on night and paper grounds; reduced-motion honoured; pages usable with JavaScript off.

- **M21. Performance budget.**
  A slow first paint on mobile data loses the signup.
  AC: on a mid-range phone over 4G, largest contentful paint under 2.5 s, layout shift under 0.1, interaction delay under 200 ms on the landing page, `/recruit` and `/recruit/apply`; hero image preloaded and sized; no render-blocking request beyond the single font stylesheet.

- **M22. Email deliverability proven.**
  A welcome email in spam is a lost member.
  AC: SPF, DKIM and DMARC pass for `curevanails.com`; a seed test reaches the inbox on Gmail, iCloud and Outlook; bounces and complaints suppress automatically; one-click unsubscribe headers present; the catch-up cron demonstrably resends a failed welcome.

### SHOULD — ship in R1 if at all possible, otherwise by mid-January

- **S1. A five-email nurture sequence to opening.** Fifteen silent weeks let the list go cold.
  AC: scheduled campaigns approved by the owner — the founder's story; what waterless changes; the menu and membership explained; meet the team (once hired); "booking opens on [date]" — each with one call to action (share your link), each segmentable by interest.

- **S2. A membership page (or section) with the rules. (client)** The membership is the business model and a new idea locally.
  AC: the three tiers, one worked example per tier, and plain answers on rollover, expiry, pause, cancellation, sharing and what founding members get; "join" leads to the waitlist with membership interest pre-selected until R2.

- **S3. An honest "what we use" section with named brands. (client)** Named, checkable products are what the expecting-mother segment needs.
  AC: each product line named with the manufacturer's own claim linked; no claim the manufacturer does not make; reviewed against the stocked list; the word "safe" is never used as a medical promise.

- **S4. The real room, shown as it is built.** No reviews exist; progress is the honest social proof.
  AC: dated build photographs or the designer's renderings captioned as renderings, credited to The Gallacher Collective; updated at least monthly; the same images go to the Google profile and Instagram.

- **S5. Honest pre-launch social proof.** Proof must not be invented.
  AC: only true items appear — the founder's credentials and years in the trade, the designer credit, press if any, a live count of waitlist members once it passes a number the owner is comfortable with, named partners with their consent; no testimonials about a studio nobody has visited.

- **S6. Partner landing links.** Partners convert warm traffic at two to three times the cold rate.
  AC: a short link and UTM-tagged URL (and optional printed QR) per partner — Legacy Village, two or three prenatal providers or doulas, a prenatal yoga or Pilates studio, neighbouring retailers; admin shows signups per partner.

- **S7. Journal as a search asset.** Ten posts exist; "waterless manicure Salt Lake City" and "pregnancy-safe nail salon Utah" are nearly uncontested.
  AC: each post reviewed by the owner, the two "our guests ask" excerpts reworded, medical statements sourced, each post ends with the waitlist form, `Article` data present, internal links to the menu and FAQ.

- **S8. Admin view for the launch.** The owner needs to run this without a developer.
  AC: waitlist list filterable by source, channel, interest and referral count; CSV export; a founding-member flag; a weekly summary email to the owner with signups, conversion, top channels and new applications.

- **S9. Countdown and "booking opens" date.** A concrete date turns a waitlist into an appointment in the diary.
  AC: once the owner fixes the founders' booking date it appears on the landing page and in email; the existing 60-day countdown (from 14 January) is checked on every page that shows it.

- **S10. Brand name consistency.** "Cure Và", "CURE VÀ" and "CureVà" all appear.
  AC: one written form in running text across pages, emails, structured data and admin-facing templates, agreed with the owner.

### COULD — worth doing if time allows

- **C1. SMS opt-in** with explicit consent language, for the "booking is open" message only.
- **C2. Add-to-calendar** for the opening and booking dates on the success state.
- **C3. Gift-card interest capture** before Mother's Day 2027.
- **C4. Opening-event RSVP** page with capacity.
- **C5. A/B test** of headline and form position once traffic exceeds about 1,000 visitors a week.
- **C6. Vietnamese-language** careers summary, if the owner expects applicants who would prefer it.
- **C7. Waitlist position display** — only if positions are real and the founding cap is confirmed.
- **C8. Short reclined-chair video** in the hero, with a still fallback and reduced-motion respect.

### Booking hand-off plan (R2 and R3) — to be designed now, built later

- **B1. Decide the mechanism with Mangomint before any page promises it.** Confirm that Mangomint can model dollar-credit memberships that persist while active, free add-ons per visit by tier, bundles (duets, trios) as single bookings across two providers in one chair, and a founders-only booking window (private link, client tag or code).
- **B2. Import the waitlist** into Mangomint as clients tagged by founding status and interest, with consent wording that covers it (M4).
- **B3. One switch.** A single setting flips every "Join the waitlist" call to action to "Book", restores the embedded widget on the homepage, and updates structured data (`ReserveAction`), the Google profile booking link and the sitemap; until it is flipped, the e2e gate that no page offers booking stays in force.
- **B4. Founders' window.** Members receive a private link on the announced date; the public sees "booking opens to everyone on [date]".
- **B5. Policies page** before the first booking: cancellation, late arrival, no-show, deposits, children, gratuity, refunds, gift cards.
- **B6. Review request** flow after the first visit, pointing to Google, starting on opening day.

---

## 7. Constraints and non-negotiables

From `PRODUCT.md`, `AGENTS.md` and the architecture docs. Requirements above are written to fit inside these.

1. **No booking before it exists.** No page may offer booking; every guest call to action leads to the waitlist. The e2e suite enforces it.
2. **Say only what is true today.** No reviews, customer counts, press, awards, invented quotes or unconfirmed product claims. Flag, don't extend, anything listed as "not evidence".
3. **Calm over persuasion.** No countdown pressure outside the 60-day window, no fake scarcity, no pop-up beyond the existing first-visit choice.
4. **Hiring is a first-class door.**
5. **Design system version H is upstream's, byte for byte.** Nothing under `design/version-h/css` or `js` is edited here; changes go through `cureva-ui`. Components read tokens and never name a colour; every token is themed for night and paper; motion is transform and opacity only.
6. **One external request** (the Google Fonts stylesheet); Turnstile on form pages and the Maps embed on `/recruit/apply` are the only documented exceptions. Analytics must respect this (M12).
7. **Every page works with JavaScript off**; the `<noscript>` block stays.
8. **Three Workers, one codebase** (`curevanails`, `getready`, `admin`) sharing one D1, R2 and KV; builds are driven by `WRANGLER_CONFIG`. Email lives on the admin Worker; marketing sends go through SES, transactional through Cloudflare Email Service.
9. **Personal data stays behind the admin gate**; résumés are reachable only through `/admin/file`.
10. **The 28 brand photographs are the only imagery** until the client supplies and approves more.
11. **All content pages are server-rendered**; the Journal is not seeded with placeholder posts.
12. **WCAG 2.1 AA is the floor.**
13. **The e2e display gate must pass** in Chromium and WebKit before any deploy.

Two tensions to settle with the client, not around them: M8 (promoting the homepage) changes what `/` shows, and M10 and S5 need a reward and a count the owner is willing to stand behind.

---

## 8. Open questions for the client

**Blocking R1 (needed by 8 December)**

1. **The offer.** What exactly does a waitlist member get? Is "founding member" capped at 100, and what does it include — priority booking, a price, a gift? May we show how many places remain?
2. **Referral reward.** Will you give something small to both people when a member brings a friend (for example a free $10 enhancement on the first visit)? What is the limit per person?
3. **Contact.** Which email addresses should the site show, and who reads them? Is +1 801 425 3581 the public studio line?
4. **Address.** Full street address, suite, the entrance guests use, and parking.
5. **Homepage.** May the full homepage (prices, founder, membership) replace the holding page as the site's front door now, with the waitlist as its only action?
6. **Products.** Which polish, gel, skincare and lash brands will be stocked? Which "free from" statements does each manufacturer make?
7. **Pregnancy wording.** Are you comfortable with "designed with expecting guests in mind", plus specifics, rather than "pregnancy-safe"? Is there a midwife or physician who would review the wording?
8. **Photographs.** Which image is the real room? Can we have dated build photos or the Gallacher renderings, and a portrait and short biography of Vy (years in the trade, licence)?
9. **Social.** Instagram, TikTok and Facebook handles. Who posts, and how often?
10. **Google profile.** Who owns the Google account that will hold the Business Profile? Can it be created this week?
11. **Hiring.** Pay structure, hours, whether training is paid, interview dates, target start date. Are you hiring hosts? Who said the "twelve years" quote?
12. **Remaining `content-review.md` items**: keep, change or remove for each.
13. **Brand name in running text**: "Cure Và" everywhere?
14. **Privacy and terms**: will your attorney supply or review them? What is the legal business name and mailing address for email footers?

**Blocking R2 (needed by mid-January)**

15. **Booking dates.** When does booking open to founders, and when to everyone?
16. **Membership rules.** Does unused credit roll over without limit? Minimum term, pause, cancellation notice, sharing with family, when the first quarterly box is given. Will memberships be sold before opening, and from what date are they charged?
17. **Mangomint.** Is the account configured? Has Mangomint confirmed it can represent dollar-credit memberships, tiered free add-ons and two-provider bundles?
18. **Policies.** Cancellation window, no-show fee, deposits or card on file, late arrival, children and babies in the room, gratuity.
19. **Capacity.** Five chairs confirmed? How many providers on the floor in week one, and are the hours Mon–Sat 9–7 from day one?
20. **Opening event.** Is there one, on what date, for how many people, and with which partners?
21. **Budget.** Is there money for local paid social or printed QR cards for partners, and how much?
22. **Text messages.** Do you want to collect mobile numbers for a "booking is open" text, with the consent wording that requires?

---

### Appendix — sources

Local market: [Soleil Nail Studio](https://www.soleilnailstudio.com/) · [City Cast Salt Lake, best pedicures](https://saltlake.citycast.fm/best/best-pedicures-salt-lake) · [Atly, Hunty Nail Bar](https://www.atly.com/location/Hunty-Nail-Bar-School) · [Gem Nails, MapQuest](https://www.mapquest.com/us/utah/gem-nails-549200492) · [Fresha, Sugar House](https://www.fresha.com/lp/en/tt/dip-powder-nails/in/us-salt-lake-city/sugar-house) · [Fresha, gel nails SLC](https://www.fresha.com/lp/en/tt/gel-nails/in/us-salt-lake-city) · [Fresha, lash lifts SLC](https://www.fresha.com/lp/en/tt/lash-lifts/in/us-salt-lake-city) · [Fresha, facials SLC](https://www.fresha.com/lp/en/tt/facials/in/us-salt-lake-city) · [Groupon SLC nail salons](https://www.groupon.com/local/salt-lake-city/nail-salons) · [ThreeBestRated](https://threebestrated.com/nail-salons-in-salt-lake-city-ut) · [Sugarhouse Nail Co. directory](https://www.recommended.app/directory/sugarhouse-nail-co-salt-lake-city)

Location and demographics: [Big-D, Legacy Village of Sugar House](https://big-d.com/projects/legacy-village-of-sugarhouse-senior-housing) · [Zillow listing](https://www.zillow.com/b/legacy-village-of-sugar-house-salt-lake-city-ut-CkCYBt) · [Point2Homes](https://www.point2homes.com/US/Neighborhood/UT/Salt-Lake-City/Sugar-House-Demographics.html) · [CommercialCafe](https://www.commercialcafe.com/demographics/us/ut/salt-lake-city/sugar-house/)

Category and membership: [GlossLab memberships](https://www.glosslab.com/memberships) · [EARTH Nail Spa press release](https://www.newswire.com/news/dallas-nail-spa-draws-large-crowds-following-launch-of-unlimited-22757225) · [Fox 5 Atlanta, Varnish Lane](https://www.fox5atlanta.com/news/waterless-nail-care-service-now-available-in-atlanta) · [Washingtonian memberships](https://washingtonian.com/2022/09/26/5-salon-spa-and-beauty-memberships-around-dc/) · [American Spa, ClubVIO](https://www.americanspa.com/medical-spa/vio-med-spa-launches-clubvio) · [Zenoti packages benchmark](https://www.zenoti.com/thecheckin/salon-service-packages-pricing) · [LIT Method presale](https://www.litmethod.com/pages/pre-sales-membership-strategy) · [Mordor Intelligence, nail care](https://www.mordorintelligence.com/industry-reports/nail-care-market) · [Fortune Business Insights](https://www.fortunebusinessinsights.com/pt/nailpolish-market-110578) · [Cosmetics Business](https://cosmeticsbusiness.com/the-naked-nail-trend-how-skinification-is-reshaping)

Health guidance: [Mount Sinai physician sheet](https://www.mountsinai.org/files/MSHealth/Assets/HS/Patient-Care/Service-Areas/Occupational-Medicine/NailSalonforphysicians.pdf) · [MotherToBaby](https://mothertobaby.org/fact-sheets/working-nail-salon-pregnancy/) · [CDC/NIOSH nail technicians](https://www.cdc.gov/niosh/nail-technicians/about/) · [Healthline](https://www.healthline.com/health/pregnancy/can-you-get-nails-done)

Acquisition and trust: [Google Business Profile, opening date](https://support.google.com/business/answer/9174409?hl=en) · [BrightLocal Local Consumer Review Survey 2026](https://www.brightlocal.com/research/local-consumer-review-survey/) · [DesignRush summary](https://news.designrush.com/small-business-website-after-good-review) · [SeedProd coming-soon conversion](https://www.seedprod.com/coming-soon-page-conversion-rate/) · [LaunchList waitlist benchmark](https://app.getlaunchlist.com/tools/waitlist-benchmark) · [Omnisend email benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/) · [Klaviyo email benchmarks](https://www.klaviyo.com/uk/products/email-marketing/benchmarks) · [Mangomint online booking](https://mangomint.com/features/online-booking)

Hiring: [Utah DOPL nail technician licence](https://commerce.utah.gov/dopl/cosmetology/apply-for-a-license/nail-technician/) · [BLS, manicurists and pedicurists](https://www.bls.gov/ooh/personal-care-and-service/manicurists-and-pedicurists.htm)
