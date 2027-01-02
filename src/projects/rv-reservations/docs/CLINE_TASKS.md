# Coastal Campers — Cline + Qwen4 Scaffold Task List (`R01`–`R36`)

> **Purpose:** Autonomous, low-context build checklist engineered for **Cline running Qwen4** to slowly scaffold the **45-unit Coastal Campers replacement** inside `src/projects/rv-reservations/` — plus pure blueprint specs for the future standalone API + Square backend — **without breaking `GameSiteOne`**.
>
> A senior reviewer (Antigravity) will later audit, clean up, extract to a standalone repo, and swap every `TODO(review)` mock for live PostgreSQL, object storage, transactional email, and Square Business payments.
>
> **Companion doc:** See `./ROADMAP.md` for business context, live-site audit findings, and Square policy nuances.

---

## 0. Autonomous Loop Protocol (Follow Strictly)

1. **One task per turn:** Pick the **first unchecked `- [ ]` task** in order (`R01` → `R36`). Complete **only** that task.
2. **Orient cheaply:** Run `npm run map rv-reservations` once at the start of a session instead of scanning all files. Only open the exact files named in the current task.
3. **Stay strictly inside `src/projects/rv-reservations/`:**
   - **Never** edit `src/platform/`, `src/projects/tower-builder/`, `src/projects/tower-defense/`, `src/projects/tactics-strategy/`, `package.json`, `package-lock.json`, `tsconfig.json`, or `vite.config.ts`.
   - **Never** run `npm install`. Zero new dependencies.
   - **Never** import `express`, `fastify`, `pg`, `square`, or `node:*` inside `src/` (it will break `tsc --noEmit` and `vite build`). Keep backend blueprints strictly as `.sql`, `.md`, or `.env.example` under `src/projects/rv-reservations/docs/`.
4. **Hard repo guardrails (`npm run verify`):**
   - **Max 240 lines per `.ts`/`.tsx`/`.css` file** (target `<= 180`; split helpers early).
   - **Zero** `: any`, `as any`, `@ts-ignore`, `@ts-expect-error`, or `* 0.016`.
   - **Zero** cross-project imports.
   - **Zero** occurrences of the banned browser-storage identifier (`local` + `Storage`) anywhere outside `storage.ts` and `*.test.ts` — **not even in comments or `.md`/`.ts` docstrings!**
   - **Explicit `.ts`/`.tsx` extensions** on all relative imports.
   - **Scoped CSS only:** Prefix selectors under `.proj-rv-reservations` / `.rvr-*` (never style `html`, `body`, `#root`, or `:root`). Wrap element resets in `:where(...)` so utility/component classes always win specificity.
   - **Strict TS/ESLint:** `noUncheckedIndexedAccess: true` (always narrow array lookups), `noUnusedLocals: true`, `noUnusedParameters: true`, no synchronous `setState` inside `useEffect`, no ternary used as a statement.
5. **Known mistakes to avoid (from prior PR #27 review):**
   - Do **not** replace `useSyncExternalStore` in `index.tsx` with `setInterval`.
   - Do **not** add a second `window.location.hash` listener (`PlatformShell` owns the hash; use `router.ts` + `store.ts` bridge).
   - Do **not** forget `e.preventDefault()` on `<form onSubmit={...}>`.
   - Do **not** parse `YYYY-MM-DD` with `new Date(dateStr)` (always use `dateUtils.ts` so US timezones never shift dates back one day).
   - Do **not** modify tests to expect broken behavior — assert the real contract.
   - Do **not** hardcode conflicting policy text (phones, emails, age, fees, base city) inside JSX — always read from `config/businessConfig.ts`.
   - Do **not** use personal P2P payment copy (Venmo/Zelle/Cash App Personal) — model **Square Business** cleanly behind an adapter interface.
6. **Review markers:** Whenever you leave a mock, stub, placeholder photo, or unconfirmed business rule, add `// TODO(review): <short reason>`.
7. **Verify before checking off:** Run the task's **Verify** command. Only change `- [ ]` → `- [x]` **after exit code `0`**.

---

## Target Folder Layout (End State)

```text
src/projects/rv-reservations/
├── config/businessConfig.ts          # Single source of truth for policies, fees, contact, Square config flags
├── types/                            # Domain, API, Payment, and Content types (split <= 180L each)
├── data/                             # 11 real Coastal Campers seed trailers + 34 fleet slots (= 45 units)
├── services/                         # apiClient interface, mockApiAdapter, squareAdapter stub, pricing/quote engine
├── docs/                             # Pure .md / .sql / .env.example backend blueprint (ignored by tsc/vite)
├── components/                       # Reusable UI (Nav, SearchBar, UnitCard, QuoteWidget, CompareDrawer, etc.)
├── pages/                            # Public, booking, account, content & admin operations pages
├── styles*.css                       # Scoped .proj-rv-reservations CSS (brand tokens + page + admin + ops)
└── *.test.ts                         # Pure Vitest unit tests (pricing, conflicts, Square adapter, filters, routes)
```

---

## Phase 1 — Config, Types & Single Source of Truth (`R01`–`R05`)

- [x] **R01 — Create `config/businessConfig.ts` (single policy source)**
  - **Files:** Create `src/projects/rv-reservations/config/businessConfig.ts`.
  - **Must include:** Export `BUSINESS_CONFIG` with `brandName: 'Coastal Campers'`, `tagline`, `canonicalPhone`, `secondaryPhone`, `canonicalEmail`, `baseCity`, `serviceAreas` (`['Zephyrhills', 'Tampa', 'St. Petersburg', 'Sarasota', 'Ocala', 'World Equestrian Center (Ocala)']`), `pickupHours`, `returnWindows`, `minDriverAge`, `fleetCountTarget: 45`, `fees` (`serviceFeeCents: 2500`, `linensCents: 6000`, `brakeControllerCents: 4000`, `petFeeCents: 7500`, `extraDriverCents: 2500`, `unapprovedPetPenaltyCents: 25000`, `smokingPenaltyCents: 25000`, `lateReturnPerHourCents: 5000`, `lateReturnMaxPerDayCents: 50000`, `changeFeeCents: 5000`, `securityDepositCents: 100000`), `timing` (`balanceDueDaysPrior: 14`, `depositAuthDaysPrior: 3`, `addonCutoffHoursPrior: 24`, `minPickupNoticeHours: 48`, `holdMinutes: 15`, `winterizationMonths: [10, 11, 12, 1, 2, 3]`), `discounts` (`repeatRenterPct: 5`, `longTermMinNights: 8`, `longTermPct: 10`, `heroMinNights: 3`, `heroPct: 10`, `ocalaFreeDeliveryMinNights: 14`), `cancellationTiers`, `holidayBlackouts` (placeholder array), `paymentProvider: 'square-sandbox-mock'`. Mark unconfirmed contradictions (`minDriverAge`, `baseCity`, `canonicalPhone`, `canonicalEmail`, `serviceFee` flat vs percent) with `// TODO(review): confirm canonical value with owner`.
  - **Verify:** `npm run check:fast`

- [x] **R02 — Add 45-unit domain types in `typesFleet.ts`**
  - **Files:** Create `src/projects/rv-reservations/typesFleet.ts` (keep existing `types.ts` untouched until pages migrate so nothing breaks).
  - **Must include:** Export `TowClass` (`'midsize-suv' | 'half-ton' | 'three-quarter-ton' | 'delivery-only'`), `UnitStatus` (`'active' | 'maintenance' | 'storage' | 'retired'`), `UnitClass` (`'travel-trailer' | 'hybrid' | 'bunkhouse' | 'luxury-trailer' | 'fifth-wheel' | 'motorhome'`), `UnitFeature` (`'bunkhouse' | 'outdoor-kitchen' | 'slide-out' | 'off-road' | 'hybrid' | 'pet-friendly' | 'solar' | 'washer'`), `UnitSpec` (`lengthFt`, `widthFt`, `dryWeightLbs`, `gvwrLbs`, `hitchWeightLbs`, `sleeps`, `slideOuts`, `freshGal`, `grayGal`, `blackGal`, `towClass`, `features`), `UnitMediaItem` (`id`, `url`, `caption`, `alt`, `isPrimary`), `FleetUnit` (extends basics with `slug`, `nickname`, `vinPlaceholder`, `platePlaceholder`, `status`, `unitClass`, `baseNightlyRateCents`, `minNights`, `deliveryMinNights`, `turnaroundBufferDays`, `securityDepositCents`, `specs`, `media`, `floorPlanId`, `featured`, `wheelbaseLegacyId?`), `SeasonalRateRule`, `BlockedDateRange`, `AddonItem`, `DeliveryZone`, `UnitFilterQuery`, `PaginatedResult<T>`.
  - **Avoid:** Do not use float dollars in new backend-aligned types — use integer cents (`*Cents`).
  - **Verify:** `npm run check:fast`

- [x] **R03 — Add payment, quote, agreement & ops types in `typesBooking.ts`**
  - **Files:** Create `src/projects/rv-reservations/typesBooking.ts`.
  - **Must include:** Export `FulfillmentMode` (`'self-tow' | 'delivery'`), `BookingStatus` (`'draft-hold' | 'awaiting-approval' | 'confirmed' | 'checked-out' | 'returned' | 'completed' | 'cancelled'`), `PaymentKind` (`'down-payment' | 'balance' | 'addon' | 'deposit-hold' | 'deposit-capture' | 'late-fee' | 'damage-fee' | 'refund'`), `PaymentStatus` (`'pending' | 'authorized' | 'captured' | 'refunded' | 'failed' | 'voided'`), `QuoteLineItem`, `QuoteBreakdown`, `QuoteRequest`, `PaymentLedgerEntry` (with `provider: 'square' | 'mock-square'`, `squarePaymentId`, `squareCustomerId`, `squareCardId`, `squareInvoiceId`, `idempotencyKey`, `amountCents`, `status`, `createdAt`), `AgreementSignature`, `TowVehicleCheck` (`hasFrameHitch`, `hasSevenPin`, `hasBrakeController`, `vehicleYearMakeModel`), `InspectionChecklistItem`, `InspectionRecord`, `DispatchEntry`, `MaintenanceTask`, `InquiryRecord`, `CmsBlogPost`, `CmsFaqItem`.
  - **Verify:** `npm run check:fast`

- [x] **R04 — Add `pricingEngine.ts` + pure unit tests**
  - **Files:** Create `src/projects/rv-reservations/services/pricingEngine.ts` and `src/projects/rv-reservations/services/pricingEngine.test.ts`.
  - **Must include:** Pure deterministic `calculateQuote(unit, request, addons, deliveryZones, seasonalRates)` returning `QuoteBreakdown`: integer cents math only, applies seasonal multipliers, enforces `minNights` & `deliveryMinNights`, applies free Ocala/WEC delivery at `>= 14` nights, enforces non-stacking discount precedence (long-term `>7` nights overrides repeat-renter `5%`; hero discount handled clearly), computes down payment vs 14-day balance, 3-day security deposit pre-auth flag, **flags trips `> 7` days as needing deposit refresh or refundable charge** (Square auth window!), placeholder FL tax rate marked `TODO(review)`. Write ≥ 8 unit tests covering seasonal rate, Ocala free delivery, discount non-stacking, short vs >7-day deposit rule, add-ons, and invalid dates.
  - **Verify:** `npx vitest run src/projects/rv-reservations/services/pricingEngine.test.ts` then `npm run check:fast`

- [x] **R05 — Add `config/coastalColors.css` design tokens**
  - **Files:** Create `src/projects/rv-reservations/styles-brand.css` (do not delete existing styles yet).
  - **Must include:** Define Coastal Campers brand palette variables scoped inside `.proj-rv-reservations` (coastal teal `#0f766e` / `#0d9488`, deep navy `#0f172a`, warm sand `#f8f5ef`, crisp slate borders, high-contrast white cards, warm amber accent) + responsive typography helpers (`--rvr-font-display`, `--rvr-font-body`) without any external CDN `@import` or font URLs (leave a `TODO(review)` note for adding self-hosted fonts after extraction).
  - **Avoid:** Do not write `:root`, `html`, `body`, or `#root`.
  - **Verify:** `npm run check:fast`

---

## Phase 2 — Real 11-Unit Seed + 45-Unit Fleet Generator (`R06`–`R09`)

- [x] **R06 — Create `data/coastalSeedUnits.ts` (11 real Coastal Campers trailers)**
  - **Files:** Create `src/projects/rv-reservations/data/coastalSeedUnits.ts`.
  - **Must include:** Encode the 11 real trailers from `coastalcampersfl.com` with clean slugs, nicknames, makes/models/years, tow classes, legacy Wheelbase IDs where known, and `// TODO(review): verify exact weights, rates, and real photos`:
    1. `coastal-comfort` (2018 Forest River Salem Bunkhouse, WB `281593`)
    2. `coastal-oasis` (2019 Winnebago Micro Minnie Bunkhouse, WB `219005`)
    3. `wandering-wolf` (2021 Forest River Wolf Pup)
    4. `red-rover` (2018 Winnebago Micro Minnie 1700 BH, midsize-suv)
    5. `coastal-luxury` (2020 Grand Design Imagine XLS 21BHE, WB `307651`)
    6. `three-tons-of-fun` (2018 Coleman 285BH Slide-Out)
    7. `passport-to-paradise` (2019 Keystone Passport)
    8. `forest-adventure` (2018 Winnebago Minnie Drop Realtree, off-road, midsize-suv, WB `196611`)
    9. `adventure-awaits` (2017 Starcraft Launch Bunkhouse, midsize-suv)
    10. `coastal-breeze` (2018 Starcraft Launch Outfitter Hybrid, midsize-suv)
    11. `coastal-explorer` (2018 Viking Bunkhouse, midsize-suv, WB `194870`)
  - **Verify:** `npm run check:fast`

- [x] **R07 — Create `data/fleet45.ts` (expands catalog to 45 deterministic units)**
  - **Files:** Create `src/projects/rv-reservations/data/fleet45.ts` and `src/projects/rv-reservations/data/fleet45.test.ts`.
  - **Must include:** Combine `COASTAL_SEED_UNITS` (11 units) with 34 deterministically generated scaffold units (`unit-012` through `unit-045`) across `midsize-suv`, `half-ton`, `three-quarter-ton`, and `delivery-only` classes, with realistic varied nightly rates, weights, features, statuses (e.g., 41 `active`, 3 `maintenance`, 1 `storage`), and `TODO(review)` marker explaining these 34 are replaceable placeholders. Test: exact length `45`, unique `id` & `slug`, valid integer cents rates, non-empty `media`, valid `towClass`.
  - **Verify:** `npx vitest run src/projects/rv-reservations/data/fleet45.test.ts` then `npm run check:fast`

- [x] **R08 — Create `data/catalogMeta.ts` (addons, delivery zones, seasonal rates)**
  - **Files:** Create `src/projects/rv-reservations/data/catalogMeta.ts`.
  - **Must include:** Export `ADDON_CATALOG` (linens `\$60`, Curt Echo brake controller `\$40`, dog pet fee `\$75`, additional driver `\$25`), `DELIVERY_ZONES` (`Hillsborough River State Park`, `Tampa Bay Area`, `St. Petersburg / Pinellas`, `Sarasota`, `Ocala / World Equestrian Center (WEC)` with `freeMinNights: 14`, `Custom Central FL Quote`), and `SEASONAL_RATES` (snowbird Nov–Apr, summer peak, holiday minimum-night examples). All derived from `BUSINESS_CONFIG`.
  - **Verify:** `npm run check:fast`

- [x] **R09 — Create `data/contentSeed.ts` (FAQ, camping tips, reviews, blog stubs)**
  - **Files:** Create `src/projects/rv-reservations/data/contentSeed.ts`.
  - **Must include:** Seed arrays matching `coastalcampersfl.com` categories:
    - `FAQ_SEED` (6 categories: Booking & Discounts, Towing & Brake Controllers, Delivery & Ocala WEC, Included Gear & Add-Ons, Pets & Boondocking, Pickup/Return & Cancellation — explicitly stating no generators provided & dogs only).
    - `CAMPING_TIPS_SEED` (Florida State Parks, Recreation.gov, Fort DeSoto, Hillsborough River SP, Little Manatee River, Ginnie/Hart Springs, Wandering Labs, Nov–Apr snowbird window — **HTTPS URLs only**!).
    - `REVIEWS_SEED` (5 representative placeholder entries marked `TODO(review): import all 58 verified Wheelbase reviews`).
    - `BLOG_SEED` (10 post stubs with clean slugs & `TODO(review): migrate full post body from GoDaddy`).
  - **Verify:** `npm run check:fast`

---

## Phase 3 — Typed API Client, Mock Backend & Square Adapter (`R10`–`R14`)

- [x] **R10 — Define `services/apiContracts.ts` (frontend ↔ backend interface)**
  - **Files:** Create `src/projects/rv-reservations/services/apiContracts.ts`.
  - **Must include:** Export `RvApiClient` interface covering `listUnits(query)`, `getUnitBySlug(slug)`, `createQuote(req)`, `listDeliveryZones()`, `listAddons()`, `createReservationHold(req)`, `payReservation(id, paymentReq)`, `lookupReservation(code, email)`, `submitCheckin(id, payload)`, `submitInquiry(req)`, `submitReview(req)`, `listReviews()`, `listBlog()`, `listFaqs()`, and admin stubs (`saveUnit`, `bulkUpdateRates`, `addBlockedDate`, `getAdminCalendar`, `getDispatchSchedule`, `refundReservation`, `triggerDepositHold`, `saveInspection`, `getKpiReport`).
  - **Avoid:** Do not import `fetch` URLs or Node modules in this pure contract file.
  - **Verify:** `npm run check:fast`

- [x] **R11 — Define `services/paymentAdapter.ts` (Square Business interface + mock)**
  - **Files:** Create `src/projects/rv-reservations/services/paymentAdapter.ts` and `src/projects/rv-reservations/services/paymentAdapter.test.ts`.
  - **Must include:** Export `PaymentProviderAdapter` interface (`tokenizeCard`, `chargePayment`, `saveCardOnFile`, `createDepositAuthorization`, `captureAuthorization`, `voidAuthorization`, `createInvoice`, `issueRefund`) using `idempotencyKey` on every mutating call, plus `mockSquareAdapter` that simulates realistic `sq_mock_*` payment IDs, declines when `amountCents <= 0` or test token `'tok_decline'`, logs ledger entries, and **warns when `stayNights > 7` for pre-auth expiry**. Include unit tests for success, decline, idempotency replay (same key returns same payment ID), and refund validation.
  - **Verify:** `npx vitest run src/projects/rv-reservations/services/paymentAdapter.test.ts` then `npm run check:fast`

- [x] **R12 — Create `services/availabilityService.ts` (buffer-aware 45-unit conflicts)**
  - **Files:** Create `src/projects/rv-reservations/services/availabilityService.ts` and `src/projects/rv-reservations/services/availabilityService.test.ts`.
  - **Must include:** Pure functions `addDaysIso(dateStr, days)`, `getEffectiveBlockedRange(checkIn, checkOut, turnaroundBufferDays)`, `isUnitAvailable(unit, checkIn, checkOut, reservations, blocks)`, `filterAvailableUnits(units, query, reservations, blocks)`, and `validateLeadTime(checkIn, minNoticeHours, now?)` using `dateUtils.ts`. Test turnaround buffer (cannot book next day when `buffer = 1`), cancelled bookings ignored, maintenance block respected, and lead-time rejection.
  - **Verify:** `npx vitest run src/projects/rv-reservations/services/availabilityService.test.ts` then `npm run check:fast`

- [x] **R13 — Create `services/mockApiClient.ts` (in-memory + storage-backed API mock)**
  - **Files:** Create `src/projects/rv-reservations/services/mockApiClient.ts`.
  - **Must include:** Implements `RvApiClient` using `FLEET_45`, `pricingEngine`, `availabilityService`, and `mockSquareAdapter`. Supports **pagination** (`page`, `limit`, default `12`) so 45 units render cleanly. Uses `storage.ts` wrappers (never touches browser storage directly!). Mark `// TODO(review): swap with httpApiClient pointing to standalone API`.
  - **Verify:** `npm run check:fast`

- [x] **R14 — Create `services/httpApiClient.ts` (production fetch stub)**
  - **Files:** Create `src/projects/rv-reservations/services/httpApiClient.ts` and `src/projects/rv-reservations/services/apiFactory.ts`.
  - **Must include:** `httpApiClient` skeleton implementing `RvApiClient` against `VITE_API_BASE_URL` (typed `fetch` wrapper with JSON parsing, error normalization, `credentials: 'include'`), never called unless `VITE_USE_REAL_API === 'true'`. `apiFactory.ts` exports `getApiClient()` defaulting to `mockApiClient`.
  - **Verify:** `npm run check:fast`

---

## Phase 4 — Standalone Backend Blueprints (`R15`–`R17`, Docs Only — Zero Build Impact)

- [x] **R15 — Write `docs/schema.sql` (PostgreSQL 45-unit DDL blueprint)**
  - **Files:** Create `src/projects/rv-reservations/docs/schema.sql`.
  - **Must include:** Complete `CREATE TABLE` DDL for `users`, `unit_templates`, `units`, `unit_media`, `floor_plans`, `seasonal_rates`, `blocked_dates`, `addons`, `delivery_zones`, `discounts`, `reservations` (**including `btree_gist` `EXCLUDE USING gist` overlap constraint with turnaround buffer!**), `reservation_addons`, `payment_ledger` (Square IDs + `idempotency_key` UNIQUE), `agreements`, `inspections`, `reviews`, `blog_posts`, `faqs`, `inquiries`, and `external_calendars`. Add indexes for search/filter queries across 45+ units.
  - **Verify:** `npm run verify`

- [x] **R16 — Write `docs/API_SPEC.md` (endpoints, Square webhooks & cron jobs)**
  - **Files:** Create `src/projects/rv-reservations/docs/API_SPEC.md`.
  - **Must include:** Request/response contracts for every route in `RvApiClient`, Square webhook verification notes (`x-square-hmacsha256-signature` + events `payment.updated`, `refund.updated`, `invoice.payment_made`, `dispute.created`), scheduled job specs (`14-day balance charge`, `3-day $1,000 pre-auth`, `7-day auth expiry alert`, `iCal sync`, `48-hr pickup email`), auth/RBAC matrix (`guest` / `driver` / `staff` / `admin`), and note on keeping raw DL/insurance files in a private bucket with signed URLs.
  - **Verify:** `npm run verify`

- [x] **R17 — Write `docs/.env.example` & `docs/REDIRECTS.md` (GoDaddy cutover)**
  - **Files:** Create `src/projects/rv-reservations/docs/.env.example` and `src/projects/rv-reservations/docs/REDIRECTS.md`.
  - **Must include:** `.env.example` listing ONLY placeholder names (`DATABASE_URL=`, `SQUARE_ENVIRONMENT=sandbox`, `SQUARE_APPLICATION_ID=`, `SQUARE_LOCATION_ID=`, `SQUARE_ACCESS_TOKEN=`, `SQUARE_WEBHOOK_SIGNATURE_KEY=`, `OBJECT_STORAGE_BUCKET=`, `RESEND_API_KEY=`, `TURNSTILE_SECRET_KEY=`, `SESSION_SECRET=`, `VITE_API_BASE_URL=`, `VITE_USE_REAL_API=false` — **zero real values!**). `REDIRECTS.md` mapping all legacy GoDaddy URLs (`/reviews-3` → `/reviews`, `/florida-rv-camping-tips` → `/camping-tips`, `/terms-and-conditions` → `/terms`, all 11 `/<slug>` → `/trailers/<slug>`, `/blog/f/<slug>` → `/blog/<slug>`).
  - **Verify:** `npm run verify`

---

## Phase 5 — Visual Polish, 45-Unit Discovery & Comparison UI (`R18`–`R23`)

- [x] **R18 — Expand `router.ts` & `router.test.ts` with all new site routes**
  - **Files:** Edit `src/projects/rv-reservations/router.ts` and `src/projects/rv-reservations/router.test.ts`.
  - **Must include:** Support routes: `faq`, `camping-tips`, `gallery-hub`, `blog`, `blog-post` (with slug), `reviews`, `about`, `contact`, `terms`, `privacy`, `account`, plus new admin routes (`admin-calendar`, `admin-dispatch`, `admin-maintenance`, `admin-payments`, `admin-cms`). Keep existing routes passing and add unit tests for every new route.
  - **Verify:** `npx vitest run src/projects/rv-reservations/router.test.ts` then `npm run check:fast`

- [x] **R19 — Upgrade `Nav.tsx` & add `Footer.tsx` (Coastal Campers chrome)**
  - **Files:** Edit `src/projects/rv-reservations/components/Nav.tsx`; create `src/projects/rv-reservations/components/Footer.tsx`; wire `Footer` in `index.tsx` and update `styles.css`.
  - **Must include:** Clean top nav (`Home`, `Inventory`, `Camping Tips`, `FAQ`, `Reviews`, `Contact`, `Check In`, `Admin`), mobile-friendly menu toggle, click-to-call phone link sourced from `BUSINESS_CONFIG`. Footer with single canonical phone/email, service areas (Tampa / St. Pete / Sarasota / Ocala WEC), social links, `Terms & Conditions`, `Privacy Policy`, and copyright. Remove cluttered floating badges.
  - **Verify:** `npm run check:fast`

- [x] **R20 — Rebuild `LandingPage.tsx` (hero, quick date/tow bar, spotlights)**
  - **Files:** Edit `src/projects/rv-reservations/pages/LandingPage.tsx` and add compact CSS in `styles-brand.css` (keep `<= 220L`).
  - **Must include:** Full-width Coastal Campers hero section (with `TODO(review)` slot for real hero RV photo), date + guest + tow-class quick search pushing to Inventory, *"Featured Coastal Fleet"* (showing real seed trailers), *"Luxury Collection"* spotlight (replacing the awkward nav dropdown entry!), *"Why Rent With Us"* strip (Sanitized Gear Included, Dog Friendly, Ocala/WEC Delivery, Hero Discounts), and CTA banner to `/contact`.
  - **Verify:** `npm run check:fast`

- [x] **R21 — Upgrade `UnitCard45.tsx` & `CompareDrawer.tsx`**
  - **Files:** Create `src/projects/rv-reservations/components/UnitCard45.tsx` and `src/projects/rv-reservations/components/CompareDrawer.tsx`.
  - **Must include:** `UnitCard45` shows `aspect-ratio: 16 / 10` image slot (zero layout shift), nickname + year/make/model, tow-class badge (`Midsize SUV Towable`, `Half-Ton Truck`, `Delivery Only`), sleeps/length/weight specs, nightly rate + optional selected-dates trip total, and *"Compare"* checkbox (max 3 units). `CompareDrawer` shows a sticky bottom bar + modal table comparing price, length, dry/GVWR weight, hitch weight, sleeps, tow class, slide-outs, and features side by side.
  - **Verify:** `npm run check:fast`

- [x] **R22 — Upgrade `SearchPage.tsx` for 45-unit filtering & pagination**
  - **Files:** Edit `src/projects/rv-reservations/pages/SearchPage.tsx` (or split sidebar into `components/InventoryFilters.tsx` to stay `<= 180L`).
  - **Must include:** Wire `mockApiClient.listUnits()` with live dates availability check, Tow Class filter, Feature checkboxes (`Bunkhouse`, `Outdoor Kitchen`, `Slide-Out`, `Off-Road`, `Hybrid`, `Pet Friendly`), Delivery-Only toggle, Sleeps, Price/Night, Length, Sort, active-filter pill summary, and **pagination controls** (`12` per page across 45 units) + `CompareDrawer`.
  - **Verify:** `npm run check:fast`

- [x] **R23 — Upgrade `DetailPage.tsx` with tow specs & inline Quote Widget**
  - **Files:** Create `src/projects/rv-reservations/components/QuoteWidget.tsx`; update `src/projects/rv-reservations/pages/DetailPage.tsx`.
  - **Must include:** Full trailer spec table (Length, Dry Weight, GVWR, Hitch Weight, Tank Capacities, Slide-Outs, Tow Class), feature badges, included-gear checklist, interactive `QuoteWidget` (dates, Self-Tow vs Delivery + zone selector, add-ons checkboxes, live `calculateQuote()` breakdown, Square deposit notice, and *"Continue to Booking"* button).
  - **Verify:** `npm run check:fast`

---

## Phase 6 — Checkout, Square Mock UI, Check-In & Customer Account (`R24`–`R27`)

- [x] **R24 — Build `components/SquareCardForm.tsx` (sandbox UI scaffold)**
  - **Files:** Create `src/projects/rv-reservations/components/SquareCardForm.tsx`.
  - **Must include:** Clearly labeled **Square Web Payments SDK scaffold** (no real card numbers collected/stored in real mode; emits mock payment tokens `'tok_ok'` or `'tok_decline'` for testing!). Displays payment schedule clearly (Down Payment today, Balance due 14 days prior, `$1,000` non-debit credit-card pre-auth 3 days prior, warning for `> 7`-day stays). Mark `// TODO(review): mount real @square/web-sdk card element`.
  - **Verify:** `npm run check:fast`

- [x] **R25 — Upgrade `BookingPage.tsx` (5-step real-world checkout)**
  - **Files:** Split cleanly into `src/projects/rv-reservations/pages/BookingPage.tsx` and `src/projects/rv-reservations/components/BookingSteps.tsx` (each `<= 190L`).
  - **Must include:** Step 1 Dates/Delivery/Zone + lead-time check + buffer availability; Step 2 Tow-Vehicle & Add-Ons (hitch, 7-pin, mandatory brake controller → auto-suggests `$40` Curt Echo; boondocking warning: no generators!); Step 3 Guest Details & Discounts (repeat/hero request flags); Step 4 Agreement Checkboxes (driver age from `BUSINESS_CONFIG`, non-debit card rule, Oct–Mar winterization notice, dump tank/late fee, no smoking, cancellation tiers); Step 5 `SquareCardForm` + `mockApiClient.payReservation()` creating a real ledger entry and showing confirmation code + receipt breakdown.
  - **Verify:** `npm run check:fast`

- [x] **R26 — Upgrade `CheckinPage.tsx` (code + email lookup + orientation)**
  - **Files:** Edit `src/projects/rv-reservations/pages/CheckinPage.tsx`.
  - **Must include:** Require **both** Reservation Code **and** Guest Email (fixes lookup-by-code-alone privacy flaw!). Show pickup/return window, tow checklist confirmation, placeholder file-upload inputs (marked `TODO(review): signed private bucket upload`) for DL/insurance binder, digital signature name input, and status progression.
  - **Verify:** `npm run check:fast`

- [x] **R27 — Create `pages/AccountPage.tsx` (guest booking portal)**
  - **Files:** Create `src/projects/rv-reservations/pages/AccountPage.tsx` and wire into `index.tsx`.
  - **Must include:** Shows signed-in guest's **My Bookings** (filtered by email/userId), payment ledger status (down payment paid, 14-day balance due, deposit hold status), cancellation-tier preview calculator (no fake instant card refund), change-request trigger, and repeat-renter discount status banner. Prompt sign-in if logged out.
  - **Verify:** `npm run check:fast`

---

## Phase 7 — Content, Trust & Legal Pages (`R28`–`R32`)

- [x] **R28 — Create `pages/ContactPage.tsx` (fixes live site's 404)**
  - **Files:** Create `src/projects/rv-reservations/pages/ContactPage.tsx`.
  - **Must include:** Canonical phone/email/hours from `BUSINESS_CONFIG`, Zephyrhills/service-area summary (including Ocala WEC delivery callout), social links, and validated inquiry form (topic selector: *General*, *Delivery Quote*, *Ocala WEC / Long-Term*, *Boondocking*, *Military/Hero Discount*) calling `mockApiClient.submitInquiry()`.
  - **Verify:** `npm run check:fast`

- [x] **R29 — Create `pages/FaqPage.tsx` (searchable categorized accordion)**
  - **Files:** Create `src/projects/rv-reservations/pages/FaqPage.tsx`.
  - **Must include:** Search input + category tabs over `FAQ_SEED` using accessible `<details>`/`<summary>` or ARIA accordion buttons, Curt Echo Bluetooth brake controller callout box, and CTA link to `/contact`.
  - **Verify:** `npm run check:fast`

- [x] **R30 — Create `pages/CampingTipsPage.tsx` & `pages/ReviewsPage.tsx`**
  - **Files:** Create `src/projects/rv-reservations/pages/CampingTipsPage.tsx` and `src/projects/rv-reservations/pages/ReviewsPage.tsx`.
  - **Must include:** `CampingTipsPage` renders `CAMPING_TIPS_SEED` cards with HTTPS links + Nov–Apr snowbird alert. `ReviewsPage` shows average rating summary, review cards sourced from `REVIEWS_SEED` + submitted browser reviews, links to Outdoorsy/Google (`TODO(review)` for exact URLs), and filter by trailer.
  - **Verify:** `npm run check:fast`

- [x] **R31 — Create `pages/BlogPage.tsx` & `pages/GalleryHubPage.tsx`**
  - **Files:** Create `src/projects/rv-reservations/pages/BlogPage.tsx` and `src/projects/rv-reservations/pages/GalleryHubPage.tsx`.
  - **Must include:** `BlogPage` supports index list + single post reader (`/blog/:slug`) over `BLOG_SEED` with CTA link to Inventory. `GalleryHubPage` renders multi-unit adventure gallery grid with keyboard lightbox (`Escape`/`ArrowLeft`/`ArrowRight`) + clean Instagram link (no broken *"Feed coming soon"* widget).
  - **Verify:** `npm run check:fast`

- [x] **R32 — Create `pages/TermsPage.tsx` & `pages/PrivacyPage.tsx`**
  - **Files:** Create `src/projects/rv-reservations/pages/TermsPage.tsx` and `src/projects/rv-reservations/pages/PrivacyPage.tsx`.
  - **Must include:** Clean anchored HTML sections for Terms & Conditions generated dynamically from `BUSINESS_CONFIG` (Age, Card & `$1,000` Deposit, Cancellation Tiers, Late/Dumping Fees, Pet/Smoking Rules, Winterization, Permitted Roads, Insurance Requirement) + printable button (`window.print()`) + placeholder PDF link (`TODO(review)`). `PrivacyPage` covers contact forms, Square payment tokenization (no stored raw cards), DL/insurance uploads, and retention.
  - **Verify:** `npm run check:fast`

---

## Phase 8 — 45-Unit Admin Operations Dashboard (`R33`–`R36`)

- [ ] **R33 — Create `components/AdminGanttCalendar.tsx` (45-unit availability matrix)**
  - **Files:** Create `src/projects/rv-reservations/components/AdminGanttCalendar.tsx` and scoped CSS in `styles-ops.css`.
  - **Must include:** 14-day or 30-day horizontal scrolling grid with all 45 units on the Y-axis (filterable by `UnitStatus` and `TowClass`), showing color-coded blocks for `confirmed`, `checked-out`, `prep-buffer`, and `maintenance`. Include prev/next week navigation and click-to-inspect popover.
  - **Verify:** `npm run check:fast`

- [ ] **R34 — Create `components/AdminDispatchOps.tsx` (delivery & turnaround board)**
  - **Files:** Create `src/projects/rv-reservations/components/AdminDispatchOps.tsx`.
  - **Must include:** Two sub-views: (1) Daily Dispatch schedule (pickups, deliveries, setups, returns sorted by zone/WEC, driver assignment dropdown), and (2) Turnaround Prep & Maintenance checklist per unit (sanitizing, propane, tanks, tires, roof seals, chairs/kitchenware) persisted via mock store.
  - **Verify:** `npm run check:fast`

- [ ] **R35 — Create `components/AdminPaymentsConsole.tsx` & bulk rate editor**
  - **Files:** Create `src/projects/rv-reservations/components/AdminPaymentsConsole.tsx` and `src/projects/rv-reservations/components/AdminBulkRates.tsx`.
  - **Must include:** `AdminPaymentsConsole` displays Square ledger rows, upcoming 14-day balances, 3-day deposit pre-auth queue, expiring-auth warning badges, and buttons wired to `mockSquareAdapter` (`Trigger Hold`, `Capture`, `Void`, `Issue Refund`). `AdminBulkRates` lets admin select a `UnitClass` and apply a seasonal rate multiplier or minimum-night update across multiple units at once.
  - **Verify:** `npm run check:fast`

- [ ] **R36 — Wire ops tabs into `AdminPage.tsx`, add KPI cards & final QA**
  - **Files:** Edit `src/projects/rv-reservations/pages/AdminPage.tsx`, `src/projects/rv-reservations/components/AdminLayout.tsx`, and `src/projects/rv-reservations/index.tsx` (plus update `docs/REVIEW_HANDOFF.md`).
  - **Must include:** Add `Calendar`, `Dispatch`, `Payments`, `Bulk Rates` tabs alongside `Listings`, `Reservations`, `Users`, `Reviews` + compact KPI header strip (Active Units, Booked Today, Occupancy %, Scheduled 14-Day Balances, Open Maintenance). Create `src/projects/rv-reservations/docs/REVIEW_HANDOFF.md` listing every remaining `TODO(review)` marker and what passed.
  - **Verify:** `npm run check` (full `verify` + `tsc` + `eslint` + `vitest` + `vite build`).

---

## Senior Review & Live Cutover Checklist (After Qwen4 Finishes `R36`)

This part is **not** for Qwen4 — I (Antigravity) will handle this when reviewing the scaffold:

- [ ] Audit `git diff` + grep `TODO(review)` across `src/projects/rv-reservations/`.
- [ ] Run `npm run check` and inspect all public, booking, account, and 45-unit admin views in the browser (desktop + mobile 390×844).
- [ ] Extract `rv-reservations` into a standalone repository with History API routing + SSR/prerendering for SEO.
- [ ] Stand up PostgreSQL from `docs/schema.sql`, build real Node/TypeScript API matching `services/apiContracts.ts`, and deploy object storage + private DL/insurance bucket + transactional email.
- [ ] Connect real **Square Business** account (Web Payments SDK, Cards on File, Invoices, HMAC webhooks, scheduled 14-day balance & 3-day deposit hold jobs, `>7`-day stay deposit refresh/refund flow) — verify Sandbox first, then a live `\$1` smoke test & refund.
- [ ] Integrate chosen RV rental insurance workflow + optional Outdoorsy/RVshare two-way iCal sync.
- [ ] Replace placeholder media/blog/reviews with real Coastal Campers assets, configure 301 redirects from `docs/REDIRECTS.md`, verify FL sales/tourist tax rates, and cut over DNS.

---

## Starter Prompt to Paste Into Cline (Qwen4)

```text
Work strictly inside src/projects/rv-reservations/.
Read src/projects/rv-reservations/docs/CLINE_TASKS.md and follow Section 0 (Autonomous Loop Protocol) exactly.
First run `npm run map rv-reservations` to orient cheaply.
Complete ONLY the first unchecked `- [ ]` task, stay <= 220 lines per file, do not use `any` or touch platform/other projects/package.json, mark every mock/placeholder/unconfirmed business rule with `// TODO(review): ...`, and run the task's Verify command.
Only change `- [ ]` to `- [x]` after the Verify command exits with code 0. Then stop and summarize what you created and the verification output.
```
