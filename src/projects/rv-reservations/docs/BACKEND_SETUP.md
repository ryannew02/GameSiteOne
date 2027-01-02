# Pre-Square Backend Setup Guide (Zephyrhills RV Rentals)

Sequence for standing up the real backend **before** the deferred final steps (live Square Business integration, standalone repo extraction, and SEO/DNS cutover).

## 1. Provision PostgreSQL
1. Spin up PostgreSQL 15+ and enable extensions (`pgcrypto`, `btree_gist`).
2. Apply [`schema.sql`](./schema.sql) — this enforces concurrent double-booking prevention with the `turnaround_buffer_days` exclusion constraint.
3. Seed the 11 verified trailers from [`coastalSeedUnits.ts`](../data/coastalSeedUnits.ts) plus real inventory replacing `unit-012`–`unit-045`.

## 2. Implement Node/TypeScript API (`API_SPEC.md`)
Match every method on `RvApiClient` in [`services/apiContracts.ts`](../services/apiContracts.ts):
- Public catalog & quote (`GET /api/units`, `GET /api/units/:slug`, `POST /api/quotes`, `/api/delivery-zones`, `/api/addons`)
- Guest bookings, verified lookup (`code` + `email`), check-in, and date-change requests (`/api/reservations/*`, `/api/account/bookings/:id/change-request`)
- CMS & inbox (`/api/inquiries`, `/api/faqs`, `/api/blog`, `/api/reviews`)
- Admin ops (`/api/admin/units`, `/api/admin/blocks`, `/api/admin/calendar`, `/api/admin/dispatch`, `/api/admin/inspections`, `/api/admin/change-requests`, `/api/admin/inquiries`, `/api/admin/reports`)

## 3. Replace Demo Auth, Storage & Email
1. Replace demo PIN (`1234`) and browser demo auth with server-side RBAC sessions (`guest`, `driver`, `staff`, `admin`) using `HttpOnly; Secure; SameSite` cookies.
2. Connect public image CDN (WebP/AVIF + `srcset`) for fleet/gallery photos and a **private** encrypted object-storage bucket (short-lived signed `PUT`/`GET` URLs) for driver's licenses and insurance binders.
3. Connect transactional email (Resend / Postmark / SES) for confirmation codes, 48-hr pickup reminders, inquiry alerts, and change-request decisions.
4. Keep `VITE_API_BASE_URL` pointed at staging and toggle `VITE_USE_REAL_API=true` in [`apiFactory.ts`](../services/apiFactory.ts) when ready.

## 4. Deferred Final Steps (Do Last)
1. **Square Business integration** (`@square/web-sdk`, Cards on File, Invoices, HMAC webhooks, 14-day balance & 3-day `$1,000` deposit hold jobs, `>7`-day stay auth refresh/refund flow).
2. **Standalone repo extraction** (remove `GameSiteOne` shell/hash router, migrate to History API / SSR/SSG).
3. **SEO & DNS cutover** ([`REDIRECTS.md`](./REDIRECTS.md), JSON-LD, `sitemap.xml`, `robots.txt`, GBP consolidation).
