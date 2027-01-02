# Coastal Campers — 45-Unit Standalone Platform Roadmap

This document outlines every update required to take the current prototype (`src/projects/rv-reservations/`) up to—and beyond—the functionality and visual fidelity of [coastalcampersfl.com](https://coastalcampersfl.com/), scaled for **45 rental units**, powered by **your own backend API**, and integrated directly with **Square** for payments.

> **Status:** Planning document only. No application code has been modified for this roadmap.

---

## 1. Current State vs. Target Architecture

| Layer | Live Site (`coastalcampersfl.com`) | Current Prototype (`rv-reservations`) | Target Standalone Platform (45 Units) |
|---|---|---|---|
| **Hosting & Shell** | GoDaddy Website Builder (`8.0.0000`) | Sub-app inside `GameSiteOne` (`#/apps/rv-reservations/...`) | Standalone repo & custom domain with clean History API URLs (`/inventory`, `/trailers/:slug`) |
| **Fleet Scale** | 11 trailers listed (copy claims 12) | 8 mock RVs in static `data.ts` | **45+ units** stored in PostgreSQL with classes, statuses, seasonal rates, and prep buffers |
| **Booking Engine** | Embedded **Wheelbase Pro** iframes | Client-side wizard + `localStorage` | Custom REST API with atomic date-range reservation locking + optional iCal sync |
| **Payments & Deposits** | Wheelbase Pro checkout | None (simulated total) | **Square Web Payments SDK** + Cards on File, Invoices, timed pre-auth holds, webhooks & refunds |
| **Insurance & Waivers** | Wheelbase mandatory insurance tiers | None | External RV insurance partner / renter binder upload + digital rental agreement & e-signature |
| **Accounts & Admin** | GoDaddy login + Wheelbase dashboard | Browser-local demo accounts + hardcoded `1234` PIN | Real server-side auth (RBAC: Guest, Staff/Driver, Admin) + full 45-unit ops dashboard |
| **Media & Content** | GoDaddy photos, 10 blog posts, 58 Wheelbase reviews, 20-page PDF terms | CSS gradient placeholders, no CMS/content pages | CDN object storage for real photos/docs + HTML Terms, FAQ, Camping Tips, Gallery, Blog, Reviews, Contact |

---

## 2. Critical Audit Findings to Reconcile First

Before building production data models and checkout copy, lock down the contradictions found on the live site:

- **Minimum driver age:** Wheelbase checkout says **21+**, while the Terms PDF says **25+** (with a **\$25** additional driver fee).
- **Base location & pickup address:** Home says **Zephyrhills, FL**; FAQ says **Thonotosassa, FL**; pickup site has **no customer vehicle storage**.
- **Contact info:** Two phone numbers (`813-713-4508` unlinked, `813-538-4298` linked) and two emails (`jamesbailey4@me.com` vs `coastalcampersfl@gmail.com` in the Terms PDF).
- **Fee & deposit rules:** Clarify whether bookings charge the **\$25 flat service fee** (Terms PDF) or a percentage fee, plus exact pet fee (**\$75/trip**, dogs only), linens (**\$60/trip**), Curt Echo brake controller (**\$40/trip**), smoking/unapproved pet fee (**\$250**), late return (**\$50/hr**, max **\$500/day**), and change fee (**\$50+**).
- **Discount stacking:** Define exact rules for repeat renters (**5%**, 3–7 nights), automatic long-term discounts (**>7 nights**), military / first responder / healthcare hero discounts (**3+ nights**), and free Ocala/WEC delivery (**2+ weeks**).
- **Holiday & special-event blackout list:** Define exact dates ineligible for cancellation refunds (and any seasonal/event rate multipliers for Sun 'n Fun, WEC shows, snowbird season Nov–Apr).

---

## 3. Standalone App Extraction & Visual Fidelity Upgrades

### 3.1 Architecture & Routing
- [ ] Extract `src/projects/rv-reservations/` into its own standalone repository (removing `GameSiteOne`'s `PlatformShell`, Hub navbar, hash routing, and 240-line file cap).
- [ ] Migrate to real path-based routing (SSR/SSG framework like Next.js / Astro + React / TanStack Start, or Vite SPA with static prerendering for SEO pages):
  - `/`, `/inventory`, `/trailers/:slug`, `/book/:slug`
  - `/faq`, `/camping-tips`, `/gallery`, `/blog`, `/blog/:slug`, `/reviews`, `/about`, `/contact`, `/terms`, `/privacy`
  - `/account`, `/account/bookings`, `/checkin`
  - `/admin/*` (staff/admin portal)
- [ ] Replace generic blue Hub styling with a refined Coastal Campers design system:
  - Teal/navy/sand palette inspired by Coastal Campers, updated typography (paired display + readable body font), and clean high-contrast cards.
  - Proper SVG/PNG brand logo (replacing the oversized clipped hero logo graphic on the old site), favicon, and social share images.
  - High-resolution full-bleed hero RV photography with immediate search/date bar above the fold.
  - Sticky header with tap-to-call phone link on mobile and **zero** overlapping cookie banners or floating badges covering CTAs or quote boxes.

### 3.2 Media & Real Fleet Presentation (45 Units)
- [ ] Provision object storage + image CDN (e.g., Cloudflare R2, AWS S3 + CloudFront, or Google Cloud Storage) for RV photos, floor-plan diagrams, blog images, and inspection photos.
- [ ] Auto-generate optimized WebP/AVIF variants with responsive `srcset`, fixed `aspect-ratio` containers (eliminating the blank gray mobile image box on the live site), and lazy loading.
- [ ] Support **10–25+ photos per unit** (exterior, bedroom, bunks, kitchen, outdoor kitchen, bath, awning, storage) plus optional 360°/video walkaround embed per unit.
- [ ] Include authentic manufacturer floor-plan diagrams (interactive room callouts optional) tailored to each of the 45 units (grouping identical models into templates to avoid duplicating layouts).

---

## 4. Custom Backend API & 45-Unit Data Model

### 4.1 Recommended Stack Components
- **API:** Node.js + TypeScript (Fastify, Hono, Express, or Next.js Route Handlers) with OpenAPI / Zod request validation and structured logging.
- **Database:** **PostgreSQL** (ideal for 45-unit relational inventory, atomic booking transactions, payment ledgers, and native date-range overlap prevention via `EXCLUDE USING gist`).
- **Background Jobs / Queue:** Scheduled cron/worker for 14-day balance reminders/charges, 3-day security deposit pre-auths, pre-trip orientation emails, return reminders, and iCal calendar sync.
- **Email & SMS:** Transactional email (e.g., Resend, Postmark, or SES) and optional SMS (Twilio) for booking confirmations, pickup scheduling, late-return alerts, and review requests.
- **File Uploads (Private Bucket):** Signed, expiring URLs for driver's licenses, insurance binders, signed contracts, and pre/post-trip inspection photos.

### 4.2 Core Database Tables (Minimum Viable Schema)
- **`users` & `sessions`:** Real authentication (Argon2/bcrypt or managed auth like Supabase/Firebase Auth/Clerk), roles (`guest`, `driver`, `staff`, `admin`), repeat-renter flag, verified military/first-responder badge.
- **`unit_templates` & `units` (45+ rows):**
  - Identity: `id`, `slug`, `nickname` (e.g., *"Coastal Oasis"*), `vin`, `license_plate`, `make`, `model`, `year`, `class` (`travel-trailer`, `hybrid`, `fifth-wheel`, `motorhome`, etc.), `status` (`active`, `maintenance`, `storage`, `retired`).
  - Specs: `length_ft`, `width_ft`, `dry_weight_lbs`, `gvwr_lbs`, `hitch_weight_lbs`, `sleeps`, `slide_outs`, `fresh_gal`, `gray_gal`, `black_gal`, `tow_class` (`midsize_suv`, `half_ton`, `three_quarter_ton`), feature flags (`bunkhouse`, `outdoor_kitchen`, `off_road`, `hybrid`, `pet_friendly`).
  - Pricing: `base_nightly_rate_cents`, `min_nights`, `delivery_min_nights`, `turnaround_buffer_days` (default `1` to enforce no next-day turnaround), `security_deposit_cents`.
- **`unit_media` & `floor_plans`:** Ordered CDN photo URLs, captions, alt text, primary photo flag, and template-linked floor-plan specs/rooms.
- **`seasonal_rates` & `blocked_dates`:** Date-range rate multipliers (snowbird Nov–Apr, holidays, WEC events, minimum-night overrides) and maintenance/personal holds.
- **`addons`:** Catalog of trip add-ons (`linens` \$60, `brake_controller` \$40, `pet_fee` \$75, `extra_driver` \$25, custom gear, delivery packages).
- **`delivery_zones`:** Distance/tier matrix from base (`Tampa`, `St. Petersburg`, `Sarasota`, `Hillsborough River State Park`, `Ocala / WEC`, custom mileage quote) with free-delivery thresholds (e.g., Ocala 14+ nights).
- **`discounts` & `promo_codes`:** Rule engine for repeat renters (5% on 3–7 nights), long-term auto-discounts (>7 nights, multi-week, monthly), hero discounts (3+ nights), non-stackable precedence rules.
- **`reservations` & `reservation_addons`:**
  - Links `unit_id`, optional `user_id`, guest contact details, pickup vs. delivery flag + destination/campsite info, `check_in`, `check_out`, `pickup_window`, `return_window`.
  - Status lifecycle: `draft_hold` (15-min checkout lock) → `awaiting_approval` (optional for boondocking/new drivers) → `confirmed` → `checked_out` → `returned` → `completed` / `cancelled`.
  - **Constraint:** PostgreSQL exclusion constraint on `(unit_id, daterange(check_in, check_out + turnaround_buffer))` for active bookings so double-booking is impossible even under concurrent checkouts.
- **`payments`, `deposits`, & `refunds` (Ledger):** Immutable audit log storing Square IDs (`square_customer_id`, `square_card_id`, `square_payment_id`, `square_invoice_id`, `idempotency_key`), payment type (`down_payment`, `balance`, `addon`, `deposit_hold`, `deposit_capture`, `late_fee`, `damage_fee`, `refund`), amount in cents, and status.
- **`agreements`, `verifications`, & `inspections`:** Signed rental agreement PDF/hash, winterization advisory signature (Oct–Mar), driver's license & tow-vehicle verification status, insurance policy/binder, pre-trip & post-trip checklist + timestamped damage photos.
- **`reviews`, `blog_posts`, `faqs`, & `inquiries`:** Native CMS-managed content tables (replacing static code edits) plus contact/long-term quote submissions.
- **`external_calendars`:** Optional Outdoorsy/RVshare iCal feed URLs per unit + last sync status.

### 4.3 Core API Endpoints
- **Public Catalog & Quote:**
  - `GET /api/units` (filters: `checkIn`, `checkOut`, `guests`, `towClass`, `features`, `deliveryEligible`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` — built for 45 units!)
  - `GET /api/units/:slug` (full specs, media, floor plan, blocked dates, reviews)
  - `POST /api/quotes` (server-authoritative pricing: nightly + seasonal rates, discounts, add-ons, delivery fee, service fee, tax, deposit requirement, payment schedule)
  - `GET /api/delivery-zones`, `GET /api/addons`, `GET /api/reviews`, `GET /api/blog`, `GET /api/faqs`
  - `POST /api/inquiries` (rate-limited + Turnstile/CAPTCHA protected contact & WEC long-term quote requests)
- **Booking & Customer Portal:**
  - `POST /api/reservations/hold` (creates 15-minute temporary lock against double-booking)
  - `POST /api/reservations/:id/pay` (processes Square Web Payments token or creates Invoice; confirms booking)
  - `GET /api/reservations/lookup` (code + email verification for guest check-in; never expose by code alone in production!)
  - `POST /api/reservations/:id/checkin` (uploads DL, tow-vehicle check, 7-pin/brake-controller confirmation, agreement & winterization e-signatures)
  - `GET /api/account/bookings`, `POST /api/account/bookings/:id/change-request`, `POST /api/account/bookings/:id/cancel`
  - `POST /api/reviews` (authenticated/verified completed reservation token only)
- **Webhooks:**
  - `POST /api/webhooks/square` (HMAC-SHA256 verified via `x-square-hmacsha256-signature`)
- **Admin & Operations (RBAC Protected):**
  - `CRUD /api/admin/units`, `POST /api/admin/units/bulk-rates`, `CRUD /api/admin/units/:id/blocks`
  - `GET /api/admin/calendar` (45-unit Gantt availability + delivery/prep timeline)
  - `GET /api/admin/dispatch` (pickup/delivery/return daily schedule + driver assignments)
  - `CRUD /api/admin/reservations`, `POST /api/admin/reservations/:id/charge-balance`, `POST /api/admin/reservations/:id/deposit-hold`, `POST /api/admin/reservations/:id/refund`
  - `POST /api/admin/inspections`, `CRUD /api/admin/blog`, `CRUD /api/admin/faqs`, `CRUD /api/admin/reviews`, `CRUD /api/admin/discounts`
  - `GET /api/admin/reports` (occupancy %, ADR, revenue by unit/class, upcoming 14-day balances & 3-day deposits)

---

## 5. Direct Payments with Square (Design & Important Caveats)

### 5.1 Why Square Business (Not a Personal P2P Account)
> **Important:** Avoid using personal Venmo, Zelle, Cash App, or PayPal Friends & Family for a 45-unit rental fleet. Personal P2P accounts lack API webhooks for automated booking confirmation, offer no card-on-file/deposit pre-auth workflow, complicate tax/1099-K accounting, and risk sudden account freezes for commercial volume.
>
> Use a **Square Business account** (free to open, no monthly fee, standard per-transaction processing) or **Stripe** as an alternative—and **notify underwriting in advance** about RV rental ticket sizes and \$1,000 security deposits so peak-season volume does not trigger unexpected holds or reserves.

### 5.2 Square API Flow for Coastal Campers Policies
- [ ] **Checkout tokenization:** Embed **Square Web Payments SDK** on Checkout Step 3 (supports cards, Apple Pay, Google Pay, and Cash App Pay). Never transmit or store raw card numbers on your server.
- [ ] **Idempotency everywhere:** Pass unique `idempotency_key` UUIDs on every Square API call so flaky mobile connections or retries never double-charge renters.
- [ ] **Two-stage payment schedule:**
  - **At booking:** Charge the non-refundable down payment immediately via `Payments API`, save the card via **Customers API + Cards API (Card on File)** for future balance/fees, or send a **Square Invoice** for manual pay.
  - **14 days prior to trip:** Scheduled job charges remaining balance (or marks booking past due and sends Square Invoice reminder links + emails).
  - **24 hours prior:** Support late add-on charges (linens, brake controller, pet fee) linked to the same reservation.
- [ ] **Security deposit hold limitation (critical Square gotcha):**
  - Standard Square card authorizations (`autocomplete: false`) typically **expire after ~6–7 days** depending on card network (longer on some channels, shorter on debit). You **cannot** place a single hold months before a trip.
  - Implement a scheduled job to place the **\$1,000 pre-authorization 3 days before pickup** (matching your existing Terms PDF rule!) and **capture or cancel** it within the authorization window upon return inspection (within 7 days).
  - For rentals longer than 5–7 days (e.g., 2-week to multi-month Ocala WEC stays), either **refresh the authorization** or collect a **refundable deposit charge** (refunded via Square Refunds API post-inspection). Verify Square's current max auth window and debit-card restriction (Terms require a **major non-debit credit card**) during Square onboarding.
- [ ] **Webhook reconciliation:** Listen to `payment.updated`, `refund.updated`, `invoice.payment_made`, and `dispute.created` to keep reservation status and ledger rows strictly in sync with Square.
- [ ] **Cancellation & refund engine:** Compute exact refundable amount from policy tiers (30+ days = 75% minus down payment; 15–29 days = 50% minus down payment; 0–14 days = \$0; Holidays/Special Events = \$0) and trigger Square refunds from Admin with one click + reason audit log.
- [ ] **Florida Sales Tax & Tourist Development Tax:** Verify applicable Pasco/Hillsborough/FL county tax rates (and discretionary surtax) and calculate tax server-side on rentals, add-ons, and delivery fees; include itemized tax lines on Square receipts/invoices.

---

## 6. Feature & Content Parity Checklist

### 6.1 Discovery & Comparison (Built for 45 Units)
- [ ] Home page date + guest + tow-type search bar pushing directly to `/inventory` with URL query params (shareable/bookmarkable links).
- [ ] Inventory filters: Dates (live server-side availability), Sleeps, Tow Class (`Midsize SUV / Minivan`, `Half-Ton Truck`, `3/4-Ton+`, `No Tow — Delivery Only`), Features (`Bunkhouse`, `Outdoor Kitchen`, `Slide-Out`, `Off-Road`, `Hybrid`, `Pet Friendly`), Length, Price/Night, Sort.
- [ ] Upfront nightly price, **estimated trip total for selected dates**, tow badge, and quick-compare drawer (compare 2–3 trailers side by side).
- [ ] Clean *"Luxury Collection"* landing filter/section instead of burying one trailer inside the top nav.
- [ ] Pagination or virtualized loading + fast SQL indexes so 45+ units filter instantly on mobile.

### 6.2 Booking, Towing & Policy UX
- [ ] Delivery vs. Self-Tow toggle with **Delivery Zone Estimator** covering Tampa, St. Petersburg, Sarasota, Hillsborough River State Park, and **Ocala / World Equestrian Center (WEC)** (flagging free Ocala delivery at 14+ nights and minimum delivery nights).
- [ ] Required towing checklist for self-tow: frame-mounted hitch receiver, 7-pin connector, **mandatory brake controller** (auto-suggests \$40 Curt Echo Bluetooth rental if unchecked) + link to setup instructions.
- [ ] Interactive Add-Ons selector (`Linens \$60`, `Curt Echo \$40`, `Dog Pet Fee \$75`, `Extra Driver \$25`) with live quote breakdown.
- [ ] Discount verification UI (auto long-term >7 nights; promo/request flags for Repeat Renter 5% and Military / First Responder / Healthcare Hero 3+ nights).
- [ ] Enforced booking lead time (blocks next-day pickup/delivery unless Admin overrides) + pickup/return time-window selection (e.g., pickup 10:00 AM–1:30 PM, towable return 9:00 AM–12:00 PM EST, delivered return 8:00–10:00 AM).
- [ ] Boondocking/dry-camping inquiry gate (clearly notes **no generators provided** and requires prior experience approval).
- [ ] Digital Agreement & Pre-Trip Check-In: 25+ (or 21+) confirmation, non-debit credit card rule, Oct–Mar Winterization Advisory e-signature, dump-tank requirement & late-fee acknowledgment, no-smoking / \$250 fee, and no customer vehicle storage warning.
- [ ] **Insurance workflow decision** (replacing Wheelbase Pro): Integrate a dedicated RV rental insurance provider (e.g., MBA Insurance, Roamly, Bonzah, or commercial fleet policy) **or** collect proof of renter auto/binder endorsement before releasing keys.

### 6.3 Content & Trust Pages
- [ ] **About & Contact (`/contact`):** Fixes the old 404 — single canonical phone (tap-to-call), single email, pickup hours, Zephyrhills/base service-area map, Facebook/Instagram links, and working inquiry form for WEC/monthly/boondocking requests.
- [ ] **FAQ (`/faq`):** Categorized, searchable accordion covering Booking & Discounts, Towing & Brake Controllers (+ Curt Echo guide), Delivery & Ocala WEC, Included Gear & Add-Ons, Pets & Boondocking, and Pickup/Return/Cancellation.
- [ ] **Reviews (`/reviews`):** Clean slug (replacing `/reviews-3`); import the existing 58 Wheelbase reviews (with attribution/verification badge), support native post-trip review invites, link Google & Outdoorsy profiles, and render `AggregateRating` structured data.
- [ ] **Florida RV Camping Tips (`/camping-tips`):** Migrate state park guides (Fort DeSoto, Hillsborough River State Park, Little Manatee River, Ginnie/Hart Springs, Recreation.gov, Wandering Labs, Nov–Apr snowbird advice) with **HTTPS-only** links.
- [ ] **Photo Gallery (`/gallery`):** Renter adventure photo grid + keyboard-accessible lightbox, linking cleanly to Instagram (removing the broken *"Feed coming soon"* widget).
- [ ] **Blog (`/blog`):** Migrate the 10 existing posts (fixing URL/body typos like `cheeseburger-in-auberndale` / `Margarativlle`), support Markdown/CMS publishing, and add trailer callout cards linking into `/inventory`.
- [ ] **HTML Terms & Conditions (`/terms`):** Convert the 20-page PDF into clean, mobile-friendly, anchored HTML sections **plus** a downloadable PDF version.

---

## 7. Admin Operations Suite (Designed for 45 Units)

Running 45 trailers manually out of spreadsheets or simple tables breaks down fast. Include:

- [ ] **Master Gantt / Availability Matrix:** All 45 units down the left axis, dates across the top; color-coded blocks for `Draft Hold`, `Confirmed`, `Checked Out`, `Prep Buffer`, `Maintenance`, and `Blocked`. Filter by class, tow weight, or status.
- [ ] **Delivery & Dispatch Calendar:** Daily view of pickups, deliveries, setups, and retrievals sorted by destination (especially Ocala WEC peaks), driver assignment, tow truck assignment, and printable prep sheet.
- [ ] **Turnaround & Maintenance Tracker:** Checklists between bookings (sanitizing, propane, tanks, tires, roof seals, battery, chairs/kitchenware inventory), work orders, and out-of-service blocks.
- [ ] **Payments & Deposit Console:** View every Square charge, upcoming 14-day balances, pending 3-day deposit pre-auths, expiring authorizations alert, one-click capture/release/refund, and late/damage fee billing.
- [ ] **Renter Compliance Panel:** Approve driver's licenses, insurance binders, boondocking requests, military/hero verification, and repeat-renter status.
- [ ] **Bulk Rate & Template Management:** Update seasonal rates, holiday blackouts, or minimum nights across a whole trailer class at once (instead of editing 45 units individually).
- [ ] **KPI & Utilization Dashboard:** Occupancy %, average daily rate (ADR), RevPAR by unit/class, upcoming cash flow (scheduled balances), and exportable CSVs for bookkeeping.
- [ ] **Outdoorsy / RVshare iCal Sync (Optional):** Export each unit's blocked-date `.ics` feed and import marketplace `.ics` feeds during any transition period to prevent cross-channel double-bookings.

---

## 8. Security, SEO, Migration & Custom Domain Cutover

- [ ] **Security & Compliance:** HTTPS everywhere, HSTS, CORS locked to your domain, CSRF protection / `HttpOnly; Secure; SameSite` cookies, rate limiting on auth/quote/lookup/contact endpoints, signed private URLs for DL/insurance uploads, automated DB backups (daily + point-in-time recovery), webhook signature verification, and secret management (never commit keys to Git).
- [ ] **301 Redirects from Legacy GoDaddy URLs:**
  - `/reviews-3` → `/reviews`
  - `/florida-rv-camping-tips` → `/camping-tips` (or keep original slug)
  - `/terms-and-conditions` → `/terms`
  - `/<trailer-slug>` → `/trailers/<trailer-slug>` (all 11 existing trailer URLs)
  - `/blog/f/<slug>` → `/blog/<slug>` (all 10 existing blog posts)
- [ ] **Local SEO & Structured Data:** Unique `<title>`/meta description/canonical per page, `sitemap.xml`, `robots.txt`, and JSON-LD (`LocalBusiness`/`AutoRental`, `Product`/`Offer` per unit, `FAQPage`, `AggregateRating`) targeting Tampa, Zephyrhills, St. Petersburg, Sarasota, and Ocala WEC.
- [ ] **Analytics & Error Monitoring:** Privacy-friendly analytics (tracking phone clicks, search filters, quote starts, checkout drop-off, Square conversions), Sentry/error tracking, and uptime alerts on API + DB + webhooks.
- [ ] **Accessibility & Legal:** WCAG AA contrast, keyboard navigation, descriptive `alt` text on all RV photos, Privacy Policy covering Square/SMS/DL retention, and lightweight cookie banner only if non-essential cookies are used.
- [ ] **DNS Cutover & Rollback Plan:** Run staging with Square Sandbox first → smoke-test real \$1 live charge/refund in production → lower DNS TTL 48 hrs before cutover → switch DNS from GoDaddy builder to new host → verify SSL, webhooks, email deliverability (SPF/DKIM/DMARC), and Google Search Console indexing.

---

## 9. Suggested Phased Build Schedule

1. **Phase 1 — Discovery & Foundations:** Reconcile policies (Section 2), approve Square Business + insurance provider, stand up standalone repo, PostgreSQL schema, auth/RBAC, object storage, and transactional email.
2. **Phase 2 — 45-Unit Catalog, Media & Public Brand Site:** Load all 45 real units, photos, floor plans, filters, comparison drawer, and build Home, Inventory, Trailer Detail, Contact, FAQ, Tips, Gallery, Blog, Reviews, and HTML Terms.
3. **Phase 3 — Own Quote Engine, Square Payments & Digital Check-In:** Build server-side pricing/discounts/delivery zones, atomic booking holds, Square Web Payments SDK + Cards on File + Invoices, scheduled 14-day balances & 3-day deposit pre-auths, webhooks, refunds, and digital agreement/check-in.
4. **Phase 4 — 45-Unit Operations Admin Portal:** Ship Gantt calendar, dispatch/delivery board, maintenance/prep checklists, renter compliance review, Square deposit/refund console, bulk seasonal pricing, CMS editors, and optional iCal sync.
5. **Phase 5 — Migration, SEO, QA & Cutover:** Import existing reviews/blog/media, configure 301 redirects, run Square Sandbox + live \$1 smoke test, mobile/desktop QA + Lighthouse audit, DNS cutover, and post-launch monitoring.
