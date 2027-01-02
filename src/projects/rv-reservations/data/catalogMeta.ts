// src/projects/rv-reservations/data/catalogMeta.ts — Add-ons, delivery zones & seasonal rate rules

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import type { AddonItem, DeliveryZone, SeasonalRateRule } from '../typesFleet.ts'

export const ADDON_CATALOG: AddonItem[] = [
  {
    id: 'linens',
    name: 'Fresh Linens & Towel Kit',
    description: 'Clean sheets, blankets, pillows, and bath towels for every sleeping space.',
    priceCents: BUSINESS_CONFIG.fees.linensCents,
    pricingUnit: 'per-trip',
    active: true,
  },
  {
    id: 'brake-controller',
    name: 'Curt Echo Bluetooth Brake Controller',
    description: 'Required for self-tow vehicles without a factory or wired electric brake controller.',
    priceCents: BUSINESS_CONFIG.fees.brakeControllerCents,
    pricingUnit: 'per-trip',
    requiredFor: 'self-tow-no-brake',
    active: true,
  },
  {
    id: 'pet-fee',
    name: 'Dog-Friendly Pet Fee (Dogs Only)',
    description: 'Approved dogs welcome with extra deep post-trip sanitization. No cats or exotics.',
    priceCents: BUSINESS_CONFIG.fees.petFeeCents,
    pricingUnit: 'per-trip',
    active: true,
  },
  {
    id: 'extra-driver',
    name: 'Additional Authorized Driver',
    description: 'Adds a second verified driver (meeting age and license rules) to the rental agreement.',
    priceCents: BUSINESS_CONFIG.fees.extraDriverCents,
    pricingUnit: 'per-trip',
    active: true,
  },
]

// TODO(review): confirm exact delivery zone fees and radius thresholds with owner
export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'hillsborough-river-sp',
    name: 'Hillsborough River State Park',
    region: 'Local (< 20 mi)',
    distanceMiles: 16,
    feeCents: 12500,
    minNights: 3,
    notes: 'Fastest setup from Zephyrhills base; includes leveling and hookups.',
  },
  {
    id: 'tampa-bay',
    name: 'Tampa Bay Area',
    region: 'West Central FL',
    distanceMiles: 35,
    feeCents: 17500,
    minNights: 3,
    notes: 'Covers Tampa, Brandon, Wesley Chapel, and nearby campgrounds.',
  },
  {
    id: 'st-petersburg',
    name: 'St. Petersburg / Pinellas',
    region: 'Gulf Coast',
    distanceMiles: 55,
    feeCents: 24500,
    minNights: 3,
    notes: 'Includes Fort DeSoto and Pinellas County coastal parks.',
  },
  {
    id: 'sarasota',
    name: 'Sarasota',
    region: 'Southwest FL',
    distanceMiles: 75,
    feeCents: 29500,
    minNights: 4,
    notes: 'Covers Myakka River SP and Sarasota coastal resorts.',
  },
  {
    id: 'ocala-wec',
    name: 'Ocala / World Equestrian Center (WEC)',
    region: 'North Central FL',
    distanceMiles: 72,
    feeCents: 32500,
    minNights: 3,
    freeMinNights: BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights,
    notes: `FREE delivery and pickup on stays of ${BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights}+ nights!`,
  },
  {
    id: 'custom-central-fl',
    name: 'Custom Central FL Quote',
    region: 'Statewide Request',
    distanceMiles: 120,
    feeCents: 0,
    minNights: 4,
    customQuoteRequired: true,
    notes: 'Submit destination address for custom round-trip mileage confirmation.',
  },
]

// TODO(review): confirm exact seasonal multipliers and holiday minimum-night overrides
export const SEASONAL_RATES: SeasonalRateRule[] = [
  {
    id: 'snowbird-2027',
    label: 'Florida Snowbird Season (Nov–Apr)',
    startDate: '2027-01-01',
    endDate: '2027-04-30',
    multiplier: 1.15,
  },
  {
    id: 'sun-n-fun-2027',
    label: "Sun 'n Fun Aerospace Expo",
    startDate: '2027-04-06',
    endDate: '2027-04-12',
    multiplier: 1.35,
    minNightsOverride: 4,
  },
  {
    id: 'summer-peak-2027',
    label: 'Summer Family Peak',
    startDate: '2027-06-15',
    endDate: '2027-08-10',
    multiplier: 1.1,
  },
  {
    id: 'snowbird-late-2027',
    label: 'Florida Snowbird Season (Nov–Dec)',
    startDate: '2027-11-01',
    endDate: '2027-12-31',
    multiplier: 1.15,
  },
]
