# Coastal Campers Upgrade — Review Handoff (`R01`–`R36`)

All 36 scaffold tasks (`R01`–`R36`) across Phases 1–8 have been implemented strictly inside `src/projects/rv-reservations/` with zero new dependencies and zero cross-project modifications.

## 1. Completed Phases

- **Phase 1 (`R01`–`R05`):** Canonical `config/businessConfig.ts`, `typesFleet.ts`, `typesBooking.ts`, deterministic integer-cents `pricingEngine.ts` + `pricingHelpers.ts` (+ 8 unit tests), and scoped `styles-brand.css`.
- **Phase 2 (`R06`–`R09`):** `data/coastalSeedUnits.ts` (11 real trailers), `data/fleet45.ts` (+ 5 unit tests), `data/catalogMeta.ts`, `data/contentSeed.ts`, and `data/blogSeed.ts`.
- **Phase 3 (`R10`–`R14`):** `services/apiContracts.ts`, `services/paymentAdapter.ts` (+ 4 unit tests), `services/availabilityService.ts` (+ 5 unit tests), `services/mockApiSeed.ts`, `services/mockApiAdminOps.ts`, `services/mockApiClient.ts`, `services/httpApiClient.ts`, and `services/apiFactory.ts`.
- **Phase 4 (`R15`–`R17`):** `docs/schema.sql`, `docs/API_SPEC.md`, `docs/.env.example`, and `docs/REDIRECTS.md`.
- **Phase 5 (`R18`–`R23`):** Expanded `router.ts` (+ 9 unit tests), `components/Nav.tsx` + `LoginModal.tsx` + `Footer.tsx`, rebuilt `LandingPage.tsx`, `UnitCard45.tsx`, `CompareDrawer.tsx`, `InventoryFilters.tsx`, paginated `SearchPage.tsx`, `QuoteWidget.tsx`, and upgraded `DetailPage.tsx`.
- **Phase 6 (`R24`–`R27`):** `SquareCardForm.tsx`, `BookingSteps.tsx`, 5-step `BookingPage.tsx`, code+email `CheckinPage.tsx`, and guest `AccountPage.tsx`.
- **Phase 7 (`R28`–`R32`):** `ContactPage.tsx`, `FaqPage.tsx`, `CampingTipsPage.tsx`, `ReviewsPage.tsx`, `BlogPage.tsx`, `GalleryHubPage.tsx`, `TermsPage.tsx`, and `PrivacyPage.tsx`.
- **Phase 8 (`R33`–`R36`):** `AdminGanttCalendar.tsx`, `AdminDispatchOps.tsx`, `AdminPaymentsConsole.tsx`, `AdminBulkRates.tsx`, updated `AdminLayout.tsx`, KPI-enabled `AdminPage.tsx`, and `styles-ops.css`.

## 2. Outstanding `TODO(review)` Markers for Owner Confirmation & Live Cutover

### Business Policies & NAP (`config/businessConfig.ts`)
- **Confirmed by owner:** Brand name `Zephyrhills RV Rentals`, phone `(813) 713-4508`, email `brandon_meier@aol.com`, address `5747 Dogwood Street, Zephyrhills, FL 33542`, hours `Mon–Fri 8:00 AM–6:30 PM · Sat 8:00 AM–5:00 PM · Sun Closed`, driver age `25+`, flat `$25` service fee, `25%` down payment, `7.5%` placeholder FL tax, Facebook URL (`100068467436684`), and Outdoorsy Pro URL (`1671820`).
- Still pending: Confirm exact annual holiday & special-event blackout dates, county discretionary surtax, and verified Instagram / Google Reviews short URLs.

### Pricing, Payments & Backend Cutover
- `services/pricingEngine.ts:124`: Verify Florida sales tax + Pasco/Hillsborough tourist development tax rate.
- `services/paymentAdapter.ts:54`: Swap `mockSquareAdapter` with server-side Square Business API calls + HMAC webhooks.
- `components/SquareCardForm.tsx:16`: Mount real `@square/web-sdk` card element & Apple/Google Pay buttons.
- `services/mockApiClient.ts:31`: Swap `mockApiClient` with `httpApiClient` pointing to standalone Node/PostgreSQL API.
- `services/httpApiClient.ts:5`: Enable after standalone API is deployed behind HTTPS + CORS.
- `pages/AccountPage.tsx:93`: Wire change-request button to `/api/account/bookings/:id/change-request`.
- `pages/CheckinPage.tsx:109`: Replace DL/insurance text label inputs with short-lived pre-signed private bucket uploads.
- `pages/AdminPage.tsx:87`: Replace demo PIN (`1234`) with server-side RBAC authentication.
- `pages/TermsPage.tsx:41`: Attach final RV insurance partner link and downloadable PDF copy.

### Fleet Data, Media & Content Migration
- `data/coastalSeedUnits.ts:73,98`: Verify exact weights, rates, tank specs, and replace gradient placeholders with CDN photo URLs.
- `data/fleet45.ts:7`: Replace deterministic scaffold slots `unit-012` through `unit-045` with real fleet units.
- `data/catalogMeta.ts:42,102`: Confirm exact delivery zone fees, radius thresholds, seasonal multipliers, and holiday minimums.
- `data/contentSeed.ts:113` & `pages/ReviewsPage.tsx:46`: Import all 58 verified Wheelbase reviews with owner permission.
- `data/blogSeed.ts:5,12-66`: Migrate full bodies for all 10 blog posts from GoDaddy.
- `styles-brand.css:3`: Self-host paired display/body fonts after standalone repo extraction (no external CDNs).
- `pages/LandingPage.tsx:31` & `pages/GalleryHubPage.tsx:46`: Replace CSS gradients with optimized WebP/AVIF CDN photography.

- **Pre-Launch Ops, CMS & QA Pass (post-PR #30):**
  - Synced verified Outdoorsy Pro (`1671820`) specs (lengths, sleeps, model strings) across 8 matched seed units in `data/coastalSeedUnits.ts`.
  - Applied all desktop (`1280×800`) and mobile (`390×844`) responsive QA fixes (`styles-ops.css`, single-row nav, sticky `QuoteWidget`, zero overflow, scroll-to-top).
  - Connected `Admin` tabs (`Listings`, `Reservations`, `Reviews`) to the unified 45-unit `mockApiClient` dataset; added `AdminUnitEditor` (add unit + blocked-date manager), `AdminInspections` (pre/post-trip checklists), `AdminCmsPanel` (Inquiries inbox, live FAQ/Blog CRUD), `AdminFleet45Reviews` moderation, reservation status updates, and persisted guest date-change requests (`AccountPage` -> Admin approval queue).
  - Upgraded `FloorPlanPage` and `GalleryPage` to resolve every unit in `FLEET_45`.
  - Added `services/mockApiClient.test.ts` (6 integration tests) and `docs/BACKEND_SETUP.md`.

## 3. Deferred Final Steps (Per Owner Priority)

1. **Live Backend & Auth Cutover (`docs/BACKEND_SETUP.md`):** Provision PostgreSQL (`schema.sql`), implement Node/TS API (`API_SPEC.md`), replace demo PIN `1234` with RBAC auth, wire private DL/insurance bucket + photo CDN, and replace placeholder fleet slots `unit-012`–`unit-045` / reviews / blog bodies as assets arrive.
2. **Square Business Integration (Last):** Mount `@square/web-sdk`, Cards on File, Invoices, HMAC webhooks, 14-day balance & 3-day `$1,000` deposit hold jobs.
3. **Standalone Repo Extraction (Last):** Extract `src/projects/rv-reservations/` with History API routing / SSR.
4. **SEO & DNS Cutover (Last, once live):** Apply `docs/REDIRECTS.md`, JSON-LD, `sitemap.xml`, `robots.txt`, and GBP cleanup.

## 4. Verification Status

Full `npm run check` (`verify-repo` + `tsc --noEmit` + `eslint src` + `vitest run` + `vite build`) passed cleanly after the final polish tweaks.
