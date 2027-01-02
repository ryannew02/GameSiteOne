# Local SEO Notes & Playbook — Coastal Campers

Practical reference notes on how modern local SEO works and how to optimize the standalone **Coastal Campers** website (45-unit fleet serving Zephyrhills, Tampa, St. Petersburg, Sarasota, and Ocala / World Equestrian Center).

> Companion docs: [ROADMAP.md](./ROADMAP.md) · [CLINE_TASKS.md](./CLINE_TASKS.md)

---

## 1. How Modern Local SEO Works

Google (and AI search tools such as Google AI Overviews, ChatGPT, and Perplexity) evaluate local businesses across three core pillars:

1. **Relevance** — Does your site and business profile clearly match what the person searched (e.g., *"bunkhouse trailer rental delivered to Fort DeSoto"* or *"RV rental for World Equestrian Center Ocala"*)?
2. **Distance** — How close is your base or declared service area to the searcher or the destination city they searched?
3. **Prominence** — How trusted and active does your business look (Google review count and recency, real local mentions/links, consistent business info, and a fast, genuinely useful website)?

### Where You Can Win Traffic
- **Google Map Pack (top 3 map results):** Highest click volume for local rentals. Driven mostly by **Google Business Profile (GBP)** completeness, categories, proximity/service area, and **Google Reviews**.
- **Organic Search Results:** Driven by dedicated service-area/use-case pages, crawlable pre-rendered HTML, structured data (JSON-LD), page speed, and relevant local links.
- **AI Search Answers:** Pull heavily from consistent business facts, transparent pricing/policies, structured HTML FAQs, and real review sentiment.

---

## 2. Highest-Impact Action Playbook

### A. Fix & Optimize Google Business Profile (GBP) — #1 Immediate Win
- [ ] **Audit duplicate/split listings at `5747 Dogwood Street, Zephyrhills, FL`:** Public search results showed **two separate listings** at that address:
  - *Coastal Campers* (`5/5`, 1 review)
  - *Zephyrhills Rv Rentals* (`4.4/5`, 14 reviews)
  - Confirm ownership of both and merge/consolidate (or clearly separate brands) so reviews and ranking authority are not split.
- [ ] **Set categories & service areas:** Choose `RV rental agency` as the primary category, add relevant secondary categories, and declare service areas: Zephyrhills, Tampa, Wesley Chapel, St. Petersburg, Sarasota, Ocala, and Lakeland.
- [ ] **Fill out services & products:** List core offerings (Delivery & Setup, Ocala / World Equestrian Center Long-Term Stays, Pet-Friendly Campers, Midsize SUV Towable Trailers, Bunkhouse Trailers).
- [ ] **Keep it active:** Upload fresh interior/exterior fleet photos regularly, answer Q&A entries directly, and keep hours/holiday closures accurate.
- [ ] **Tag your booking URL:** Link GBP's website/booking button to `/inventory?utm_source=google&utm_medium=gbp&utm_campaign=local_profile` so conversions are measurable.

### B. Build Google Review Velocity (Separate from Wheelbase / Outdoorsy)
- The **58 Wheelbase reviews** look great on-site, **but Google's Map Pack only counts Google reviews**.
- [ ] Create a direct Google review short link and text/email it right after every smooth drop-off.
- [ ] Reply to every review naturally — mentioning the camper type or destination when true (e.g., *"Glad Coastal Oasis worked well for your weekend at Hillsborough River State Park!"*) adds genuine relevance without keyword stuffing.
- [ ] Keep Wheelbase/imported reviews displayed on `/reviews` with source attribution while shifting new post-trip review requests to **Google Reviews**.

### C. Standardize NAP (Name, Address, Phone) Everywhere
Search engines cross-check exact **Name, Address, and Phone** across the web. Right now `coastalcampersfl.com` has split info that should be unified into **one canonical record** (`config/businessConfig.ts`):
- **Base city:** Home says **Zephyrhills, FL** vs. FAQ says **Thonotosassa, FL** → pick one canonical location statement.
- **Phone:** `813-713-4508` (unlinked on Home) vs. `813-538-4298` (linked) → pick one primary number (make it `tel:` tap-to-call everywhere).
- **Email:** `jamesbailey4@me.com` (Home/FAQ) vs. `coastalcampersfl@gmail.com` (Terms PDF) → use one business email publicly.
- [ ] Sync exact NAP identically across: Website Header/Footer/Contact, GBP, Facebook, Instagram, Outdoorsy, Yelp, Apple Business Connect, Bing Places, BBB, and local chambers of commerce.

### D. Dedicated Service-Area & Use-Case Landing Pages (Edge for 45 Units)
Build genuinely useful, unique pages tailored to high-intent searches (never thin copy-paste city swaps):

- **Destination / Event pages:**
  - `/rv-rental-ocala-wec` — **World Equestrian Center (Ocala)** multi-week/monthly horse show delivery, free 2-week+ delivery rule, compatible trailers.
  - `/rv-rental-tampa-fl`, `/rv-rental-st-petersburg-fl`, `/rv-rental-sarasota-fl` — Real drive times, delivery fee tiers, and sample matching trailers.
  - Campground guides: *Hillsborough River State Park*, *Fort DeSoto*, *Little Manatee River*, *Ginnie Springs*, *Hart Springs* (hookups, site limits, distance from base, booking windows).
- **Fleet / Intent pages:**
  - `/midsize-suv-towable-trailers` — High-intent towability niche.
  - `/pet-friendly-rv-rentals` — Dog-friendly policy (`$75/trip`, no cats/exotics).
  - `/bunkhouse-trailer-rentals` — Family-focused trailers.
  - `/delivered-rv-rentals` — *"No truck needed"* delivery & setup positioning.

Each landing page should show matching real units from the 45-unit fleet, upfront nightly rates, delivery notes, local FAQs, and a direct quote/booking CTA.

### E. Technical SEO Requirements for Standalone Cutover
Moving off GoDaddy + Wheelbase iframes unlocks major search visibility — provided the standalone site ships with:
- [ ] **Pre-rendered HTML (SSR/SSG):** When extracting `rv-reservations` into a standalone app (e.g., Next.js or Astro + React), pre-render public pages so Google sees full specs, nightly rates, descriptions, and FAQs immediately instead of waiting on client-side JS or third-party iframes.
- [ ] **301 Redirects from GoDaddy:** Preserve existing backlinks and rankings using the map in `docs/REDIRECTS.md` (`/reviews-3`, `/blog/f/*`, `/terms-and-conditions`, all 11 legacy trailer slugs).
- [ ] **JSON-LD Structured Data:**
  - `LocalBusiness` / `AutoRental` (canonical NAP, hours, service areas, social links)
  - `Product` / `Offer` per trailer (nightly rate, availability, images, specs)
  - `FAQPage` on `/faq`
  - `AggregateRating` / `Review` on `/reviews` and trailer pages (only for real visible reviews)
  - `BreadcrumbList` across nested routes
- [ ] **Crawl & Core Web Vitals Hygiene:**
  - Clean `sitemap.xml` and `robots.txt`
  - Unique `<title>`, meta description, and canonical URL per page
  - Compressed WebP/AVIF photos with descriptive `alt` text and fixed `aspect-ratio` containers (prevents mobile blank gray boxes & layout shift)
  - HTTPS everywhere (replace plain `http://` links found in old FAQ/Tips)
  - Zero cookie banners or floating badges overlapping mobile buttons
  - Structured HTML **Terms & Conditions** (`/terms`) instead of locking 20 pages inside a PDF

### F. Seasonal Local Content & Real Backlinks
- [ ] Revive the blog around real Florida demand peaks (migrating & fixing typos in the 10 existing posts first):
  - Nov–Apr snowbird season booking reminders
  - Spring break family camping
  - *Sun 'n Fun* Aerospace Expo (Lakeland)
  - World Equestrian Center show season (Ocala)
  - *Fort DeSoto* / Florida State Parks reservation & cancellation tips (Wandering Labs)
  - Practical guides: *"Can My Midsize SUV Tow a Camper? (7-Pin & Brake Controller Guide)"*, *"Best Dog-Friendly Campgrounds Near Tampa"*
- [ ] Earn real local backlinks (far more effective than paid SEO packages):
  - Local campground / RV park "preferred delivery partners" pages
  - Ocala equestrian trainer / barn / vendor directories
  - Tampa / Zephyrhills chambers of commerce
  - Local festival, youth sports, and event resource pages

### G. Measure Real Bookings, Not Just Rankings
- [ ] Verify domain in **Google Search Console** at launch (monitor queries, impressions, indexing coverage, and 301 redirect errors).
- [ ] Track real conversion actions in analytics:
  - Tap-to-call phone clicks
  - Quote calculations & delivery-zone checks
  - Contact / WEC / boondocking inquiry submissions
  - Completed Square checkout payments
- [ ] Keep UTM parameters on GBP website links and key blog CTAs to see which cities and trailer classes generate actual revenue.

---

## 3. Recommended Order of Operations

1. **Immediate (No Code Needed):**
   - Resolve the two listings at `5747 Dogwood Street` in Google Business Profile.
   - Lock down canonical city, phone, and email across GBP + social accounts.
   - Start sending every happy renter a direct Google review link after return.
2. **During `CLINE_TASKS.md` Scaffold Build:**
   - Centralize NAP/policies in `config/businessConfig.ts`.
   - Build tow-class, delivery/WEC, campground, FAQ, reviews, contact, blog, and HTML Terms pages.
   - Maintain `docs/REDIRECTS.md` with all legacy GoDaddy URLs.
3. **During Standalone Domain Cutover:**
   - Use SSR/prerendered HTML with real optimized fleet photos.
   - Add JSON-LD structured data, `sitemap.xml`, `robots.txt`, and live 301 redirects.
   - Submit sitemap in Google Search Console and verify analytics/Square conversion tracking.
