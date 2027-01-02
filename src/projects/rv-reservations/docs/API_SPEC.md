# Coastal Campers — Standalone Backend API Specification (R16)

Reference specification matching [`services/apiContracts.ts`](../services/apiContracts.ts) and [`docs/schema.sql`](./schema.sql).

## 1. Public Catalog & Content Routes

| Method | Path | Purpose | Auth |
|---|---|---|---|
| `GET` | `/api/units` | Paginated 45-unit search (`search`, `checkIn`, `checkOut`, `guests`, `towClass`, `unitClass`, `features`, `deliveryOnly`, `luxuryOnly`, `maxLengthFt`, `minPriceCents`, `maxPriceCents`, `status`, `sort`, `page`, `limit=12`) | Public |
| `GET` | `/api/units/:slug` | Full specs, ordered CDN media, floor plan, blocked ranges, published reviews | Public |
| `POST` | `/api/quotes` | Server-authoritative integer-cents quote via `calculateQuote` rules | Public |
| `GET` | `/api/delivery-zones` | Delivery zone matrix (incl. Ocala/WEC free 14+ nights rule) | Public |
| `GET` | `/api/addons` | Active trip add-ons (`linens`, `brake-controller`, `pet-fee`, `extra-driver`) | Public |
| `GET` | `/api/reviews` | Published reviews (`?unitSlug=`) | Public |
| `GET` | `/api/blog` | Published blog posts | Public |
| `GET` | `/api/faqs` | Categorized FAQs | Public |
| `POST` | `/api/inquiries` | Rate-limited + Turnstile-verified Contact / WEC / Boondocking inquiry | Public |

## 2. Booking, Check-In & Customer Portal

| Method | Path | Purpose | Auth |
|---|---|---|---|
| `POST` | `/api/reservations/hold` | Creates 15-min `draft-hold` row protected by `EXCLUDE USING gist` | Public / Guest |
| `POST` | `/api/reservations/:id/pay` | Charges tokenized Square payment (`idempotency_key` required), saves card-on-file, transitions to `confirmed` / `awaiting-approval` | Public (hold owner) / Guest |
| `GET` | `/api/reservations/lookup?code=&email=` | Returns reservation summary **only** when both `code` and `email` match (never expose by code alone) | Public (verified pair) |
| `POST` | `/api/reservations/:id/checkin` | Saves tow check, private-bucket DL/insurance object keys, and e-signature | Guest / Verified Pair |
| `POST` | `/api/reviews` | Authenticated / verified completed-reservation token only | Guest |

## 3. Square Business Webhooks

- Endpoint: `POST /api/webhooks/square`
- **Verification:** Compute HMAC-SHA256 over `notificationUrl + rawBody` using `SQUARE_WEBHOOK_SIGNATURE_KEY` and compare in constant time against `x-square-hmacsha256-signature`. Reject mismatches with `401`.
- **Handled Events:**
  - `payment.updated` — reconcile `captured` / `failed` / `voided` state in `payment_ledger`.
  - `refund.updated` — confirm refund settlement in `payment_ledger`.
  - `invoice.payment_made` — mark scheduled 14-day balance invoices paid.
  - `dispute.created` — alert Admin immediately and lock automatic refunds on the reservation.

## 4. Admin & Operations Routes

| Method | Path | Allowed Roles | Notes |
|---|---|---|---|
| `POST` | `/api/admin/units` | `admin` | Create/update fleet unit |
| `POST` | `/api/admin/units/bulk-rates` | `admin` | Apply seasonal multiplier / min-night override by `unitClass` |
| `POST` | `/api/admin/units/:id/blocks` | `staff`, `admin` | Add maintenance / personal / iCal hold |
| `GET` | `/api/admin/calendar` | `driver`, `staff`, `admin` | 45-unit Gantt matrix + blocks + seasonal rates |
| `GET` | `/api/admin/dispatch` | `driver`, `staff`, `admin` | Daily pickups, deliveries, setups, returns |
| `GET` | `/api/admin/reservations` | `staff`, `admin` | Full reservation ledger |
| `GET` | `/api/admin/payments/ledger` | `admin` | Immutable Square ledger |
| `POST` | `/api/admin/reservations/:id/deposit-hold` | `admin` | Places 3-day `$1,000` pre-auth (`>7` night warning surfaced) |
| `POST` | `/api/admin/reservations/:id/refund` | `admin` | Issues Square refund with audit reason |
| `GET` / `POST` | `/api/admin/maintenance` & `.../toggle` | `driver`, `staff`, `admin` | Turnaround prep checklists |
| `POST` | `/api/admin/inspections` | `driver`, `staff`, `admin` | Pre/post-trip inspection records |
| `GET` | `/api/admin/reports` | `admin` | KPI metrics (occupancy, 14-day balances, open tasks) |

## 5. RBAC Matrix

| Capability | `guest` | `driver` | `staff` | `admin` |
|---|:---:|:---:|:---:|:---:|
| Browse catalog / quote / hold | Yes | Yes | Yes | Yes |
| View own bookings & check-in | Yes | Yes | Yes | Yes |
| View dispatch & inspections | No | Yes | Yes | Yes |
| Manage blocks & reservations | No | No | Yes | Yes |
| Edit fleet rates, refunds, deposits | No | No | No | Yes |

## 6. Scheduled Background Jobs

1. **14-day balance charge (`08:00 EST` daily):** Charge saved Card on File for `confirmed` trips departing in 14 days; on decline, send Square Invoice link + email alert.
2. **3-day `$1,000` pre-auth (`09:00 EST` daily):** Place `autocomplete: false` pre-auth on major non-debit credit card 3 days before departure.
3. **7-day auth expiry alert (`hourly`):** Flag open authorizations older than 5 days or stays exceeding 7 nights so staff refresh or switch to a refundable deposit charge before expiry.
4. **iCal sync (`every 15 min`):** Pull Outdoorsy/RVshare `.ics` feeds into `blocked_dates` (`reason='external-ical'`) and serve tokenized export feeds.
5. **48-hr pickup reminder (`10:00 EST` daily):** Send pickup window, hitch/brake checklist, no-vehicle-storage reminder, and check-in link.

## 7. Private File Storage Policy

Driver's licenses, insurance binders, signed PDF contracts, and timestamped inspection photos **must** be stored in a **private object-storage bucket** (no public ACLs). Upload via short-lived pre-signed `PUT` URLs and serve solely to authorized `staff`/`admin` sessions using 5-minute signed `GET` URLs. Never store raw files in Postgres or expose permanent URLs.
