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
- Line 87: Confirm canonical phone (`813-713-4508` vs `813-538-4298`).
- Line 91: Confirm canonical email (`jamesbailey4@me.com` vs `coastalcampersfl@gmail.com`).
- Line 93: Confirm canonical base city (`Zephyrhills` vs `Thonotosassa`; no customer vehicle storage).
- Line 110: Confirm minimum driver age (Wheelbase `21+` vs Terms PDF `25+`).
- Line 114: Confirm service fee model (flat `$25` Terms PDF vs percentage).
- Line 147: Confirm down-payment percentage and FL county discretionary surtax.
- Line 174: Confirm exact annual holiday & special-event blackout dates.
- Line 206: Replace placeholder Facebook, Instagram, Google Reviews, and Outdoorsy URLs with live URLs.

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

## 3. Verification Status

Full `npm run check` (`verify-repo` + `tsc --noEmit` + `eslint src` + `vitest run` + `vite build`) run at Phase 8 completion — see final commit/report output. Note: runtime browser visual inspection across desktop & `390x844` mobile viewports remains part of the Senior Review checklist in `CLINE_TASKS.md`.
