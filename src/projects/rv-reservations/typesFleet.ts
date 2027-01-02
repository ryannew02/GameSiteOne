// src/projects/rv-reservations/typesFleet.ts — 45-unit fleet, catalog & pricing domain types (integer cents)

export type TowClass =
  | 'midsize-suv'
  | 'half-ton'
  | 'three-quarter-ton'
  | 'delivery-only'

export type UnitStatus = 'active' | 'maintenance' | 'storage' | 'retired'

export type UnitClass =
  | 'travel-trailer'
  | 'hybrid'
  | 'bunkhouse'
  | 'luxury-trailer'
  | 'fifth-wheel'
  | 'motorhome'

export type UnitFeature =
  | 'bunkhouse'
  | 'outdoor-kitchen'
  | 'slide-out'
  | 'off-road'
  | 'hybrid'
  | 'pet-friendly'
  | 'solar'
  | 'washer'

export interface UnitSpec {
  lengthFt: number
  widthFt: number
  dryWeightLbs: number
  gvwrLbs: number
  hitchWeightLbs: number
  sleeps: number
  slideOuts: number
  freshGal: number
  grayGal: number
  blackGal: number
  towClass: TowClass
  features: UnitFeature[]
}

export interface UnitMediaItem {
  id: string
  url: string
  caption: string
  alt: string
  isPrimary: boolean
  placeholderGradient?: string
}

export interface FleetUnit {
  id: string
  slug: string
  nickname: string
  make: string
  model: string
  year: number
  vinPlaceholder: string
  platePlaceholder: string
  status: UnitStatus
  unitClass: UnitClass
  baseNightlyRateCents: number
  minNights: number
  deliveryMinNights: number
  turnaroundBufferDays: number
  securityDepositCents: number
  specs: UnitSpec
  media: UnitMediaItem[]
  floorPlanId: string
  featured: boolean
  luxuryCollection?: boolean
  wheelbaseLegacyId?: string
  summary: string
  includedGear: string[]
}

export interface SeasonalRateRule {
  id: string
  label: string
  startDate: string
  endDate: string
  multiplier: number
  minNightsOverride?: number
  unitClass?: UnitClass
}

export interface BlockedDateRange {
  id: string
  unitId: string
  startDate: string
  endDate: string
  reason: 'maintenance' | 'personal-hold' | 'prep' | 'external-ical'
  notes: string
}

export interface AddonItem {
  id: string
  name: string
  description: string
  priceCents: number
  pricingUnit: 'per-trip' | 'per-night'
  requiredFor?: string
  active: boolean
}

export interface DeliveryZone {
  id: string
  name: string
  region: string
  distanceMiles: number
  feeCents: number
  minNights: number
  freeMinNights?: number
  customQuoteRequired?: boolean
  notes: string
}

export interface UnitFilterQuery {
  search?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  towClass?: TowClass | 'all'
  unitClass?: UnitClass | 'all'
  features?: UnitFeature[]
  deliveryOnly?: boolean
  luxuryOnly?: boolean
  maxLengthFt?: number
  minPriceCents?: number
  maxPriceCents?: number
  status?: UnitStatus | 'all'
  sort?: 'price-asc' | 'price-desc' | 'sleeps-desc' | 'length-asc' | 'featured'
  page?: number
  limit?: number
}

export interface PaginatedResult<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}
