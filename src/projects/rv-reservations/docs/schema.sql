-- Coastal Campers — 45-Unit PostgreSQL DDL Blueprint (R15)
-- Standalone backend target. Not imported by Vite / tsc inside GameSiteOne.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('guest', 'driver', 'staff', 'admin')) DEFAULT 'guest',
  is_repeat_renter BOOLEAN NOT NULL DEFAULT FALSE,
  hero_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE unit_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  default_length_ft NUMERIC(5,1) NOT NULL,
  default_width_ft NUMERIC(4,1) NOT NULL,
  default_dry_weight_lbs INT NOT NULL,
  default_gvwr_lbs INT NOT NULL,
  default_sleeps INT NOT NULL
);

CREATE TABLE floor_plans (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  length_ft NUMERIC(5,1) NOT NULL,
  width_ft NUMERIC(4,1) NOT NULL,
  bedrooms INT NOT NULL,
  bathrooms NUMERIC(3,1) NOT NULL,
  beds_summary TEXT NOT NULL,
  diagram_cdn_key TEXT,
  rooms_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE units (
  id TEXT PRIMARY KEY,
  template_id UUID REFERENCES unit_templates(id),
  floor_plan_id TEXT REFERENCES floor_plans(id),
  slug TEXT NOT NULL UNIQUE,
  nickname TEXT NOT NULL,
  vin TEXT UNIQUE,
  license_plate TEXT,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INT NOT NULL,
  unit_class TEXT NOT NULL CHECK (unit_class IN ('travel-trailer', 'hybrid', 'bunkhouse', 'luxury-trailer', 'fifth-wheel', 'motorhome')),
  tow_class TEXT NOT NULL CHECK (tow_class IN ('midsize-suv', 'half-ton', 'three-quarter-ton', 'delivery-only')),
  status TEXT NOT NULL CHECK (status IN ('active', 'maintenance', 'storage', 'retired')) DEFAULT 'active',
  length_ft NUMERIC(5,1) NOT NULL,
  width_ft NUMERIC(4,1) NOT NULL,
  dry_weight_lbs INT NOT NULL,
  gvwr_lbs INT NOT NULL,
  hitch_weight_lbs INT NOT NULL,
  sleeps INT NOT NULL,
  slide_outs INT NOT NULL DEFAULT 0,
  fresh_gal INT NOT NULL DEFAULT 0,
  gray_gal INT NOT NULL DEFAULT 0,
  black_gal INT NOT NULL DEFAULT 0,
  features TEXT[] NOT NULL DEFAULT '{}',
  base_nightly_rate_cents INT NOT NULL CHECK (base_nightly_rate_cents > 0),
  min_nights INT NOT NULL DEFAULT 2,
  delivery_min_nights INT NOT NULL DEFAULT 3,
  turnaround_buffer_days INT NOT NULL DEFAULT 1,
  security_deposit_cents INT NOT NULL DEFAULT 100000,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  luxury_collection BOOLEAN NOT NULL DEFAULT FALSE,
  wheelbase_legacy_id TEXT,
  summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_units_search ON units (status, tow_class, unit_class, sleeps, base_nightly_rate_cents);
CREATE INDEX idx_units_features ON units USING GIN (features);

CREATE TABLE unit_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  cdn_key TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE seasonal_rates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL,
  unit_class TEXT,
  date_span DATERANGE NOT NULL,
  multiplier NUMERIC(5,3) NOT NULL CHECK (multiplier > 0),
  min_nights_override INT,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  date_span DATERANGE NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('maintenance', 'personal-hold', 'prep', 'external-ical')),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_blocked_dates_unit_span ON blocked_dates USING GIST (unit_id, date_span);

CREATE TABLE addons (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INT NOT NULL CHECK (price_cents >= 0),
  pricing_unit TEXT NOT NULL CHECK (pricing_unit IN ('per-trip', 'per-night')),
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE delivery_zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL,
  distance_miles INT NOT NULL,
  fee_cents INT NOT NULL CHECK (fee_cents >= 0),
  min_nights INT NOT NULL DEFAULT 3,
  free_min_nights INT,
  custom_quote_required BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE discounts (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  promo_code TEXT UNIQUE,
  percent_off INT NOT NULL CHECK (percent_off BETWEEN 1 AND 100),
  min_nights INT NOT NULL DEFAULT 1,
  max_nights INT,
  priority INT NOT NULL DEFAULT 10,
  stackable BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Atomic double-booking prevention including turnaround prep buffer
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  unit_id TEXT NOT NULL REFERENCES units(id),
  user_id UUID REFERENCES users(id),
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  fulfillment_mode TEXT NOT NULL CHECK (fulfillment_mode IN ('self-tow', 'delivery')),
  delivery_zone_id TEXT REFERENCES delivery_zones(id),
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  turnaround_buffer_days INT NOT NULL DEFAULT 1,
  blocked_range DATERANGE GENERATED ALWAYS AS (daterange(check_in, check_out + turnaround_buffer_days, '[)')) STORED,
  status TEXT NOT NULL CHECK (status IN ('draft-hold', 'awaiting-approval', 'confirmed', 'checked-out', 'returned', 'completed', 'cancelled')),
  total_cents INT NOT NULL,
  down_payment_cents INT NOT NULL,
  balance_due_cents INT NOT NULL,
  security_deposit_cents INT NOT NULL,
  hold_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (check_out > check_in),
  EXCLUDE USING GIST (
    unit_id WITH =,
    blocked_range WITH &&
  ) WHERE (status NOT IN ('cancelled', 'completed', 'returned'))
);
CREATE INDEX idx_reservations_dates ON reservations (status, check_in, check_out);
CREATE INDEX idx_reservations_email ON reservations (lower(guest_email), code);

CREATE TABLE reservation_addons (
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  addon_id TEXT NOT NULL REFERENCES addons(id),
  quantity INT NOT NULL DEFAULT 1,
  unit_price_cents INT NOT NULL,
  PRIMARY KEY (reservation_id, addon_id)
);

-- Immutable Square payment & deposit ledger
CREATE TABLE payment_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id),
  kind TEXT NOT NULL CHECK (kind IN ('down-payment', 'balance', 'addon', 'deposit-hold', 'deposit-capture', 'late-fee', 'damage-fee', 'refund')),
  provider TEXT NOT NULL CHECK (provider IN ('square', 'mock-square')),
  square_payment_id TEXT NOT NULL,
  square_customer_id TEXT NOT NULL,
  square_card_id TEXT,
  square_invoice_id TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  amount_cents INT NOT NULL CHECK (amount_cents > 0),
  status TEXT NOT NULL CHECK (status IN ('pending', 'authorized', 'captured', 'refunded', 'failed', 'voided')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ledger_reservation ON payment_ledger (reservation_id, created_at DESC);

CREATE TABLE agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL UNIQUE REFERENCES reservations(id) ON DELETE CASCADE,
  signed_by_name TEXT NOT NULL,
  signed_at TIMESTAMPTZ NOT NULL,
  agreement_pdf_key TEXT,
  document_sha256 TEXT,
  winterization_signed BOOLEAN NOT NULL DEFAULT FALSE,
  dl_private_key TEXT,
  insurance_private_key TEXT,
  tow_check_json JSONB
);

CREATE TABLE inspections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id),
  unit_id TEXT NOT NULL REFERENCES units(id),
  phase TEXT NOT NULL CHECK (phase IN ('pre-trip', 'post-trip')),
  inspector_name TEXT NOT NULL,
  checklist_json JSONB NOT NULL,
  damage_notes TEXT NOT NULL DEFAULT '',
  photo_keys TEXT[] NOT NULL DEFAULT '{}',
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id TEXT REFERENCES units(id),
  reservation_id UUID REFERENCES reservations(id),
  author_name TEXT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  source TEXT NOT NULL DEFAULT 'direct',
  comment TEXT NOT NULL,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  body_markdown TEXT NOT NULL,
  legacy_path TEXT,
  published_at TIMESTAMPTZ
);

CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  topic TEXT NOT NULL,
  preferred_dates TEXT,
  message TEXT NOT NULL,
  handled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE external_calendars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id TEXT NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('outdoorsy', 'rvshare', 'other')),
  import_url TEXT NOT NULL,
  export_token TEXT NOT NULL UNIQUE,
  last_synced_at TIMESTAMPTZ,
  last_status TEXT
);
