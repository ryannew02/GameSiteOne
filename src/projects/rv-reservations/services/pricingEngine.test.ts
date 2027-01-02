// src/projects/rv-reservations/services/pricingEngine.test.ts — Unit tests for pricingEngine

import { describe, expect, it } from 'vitest'
import { calculateQuote } from './pricingEngine.ts'
import type { AddonItem, DeliveryZone, FleetUnit, SeasonalRateRule } from '../typesFleet.ts'

const SAMPLE_UNIT: FleetUnit = {
  id: 'unit-test',
  slug: 'coastal-oasis',
  nickname: 'Coastal Oasis',
  make: 'Winnebago',
  model: 'Micro Minnie',
  year: 2019,
  vinPlaceholder: 'TESTVIN0001',
  platePlaceholder: 'FL-TEST',
  status: 'active',
  unitClass: 'bunkhouse',
  baseNightlyRateCents: 12000,
  minNights: 2,
  deliveryMinNights: 3,
  turnaroundBufferDays: 1,
  securityDepositCents: 100000,
  specs: {
    lengthFt: 22,
    widthFt: 7,
    dryWeightLbs: 3800,
    gvwrLbs: 5500,
    hitchWeightLbs: 450,
    sleeps: 5,
    slideOuts: 1,
    freshGal: 31,
    grayGal: 25,
    blackGal: 25,
    towClass: 'midsize-suv',
    features: ['bunkhouse', 'pet-friendly'],
  },
  media: [{ id: 'm1', url: '', caption: 'Exterior', alt: 'Coastal Oasis', isPrimary: true }],
  floorPlanId: 'fp-1',
  featured: true,
  summary: 'Test unit',
  includedGear: ['Hoses'],
}

const ADDONS: AddonItem[] = [
  { id: 'linens', name: 'Linens Kit', description: '', priceCents: 6000, pricingUnit: 'per-trip', active: true },
  { id: 'brake', name: 'Curt Echo', description: '', priceCents: 4000, pricingUnit: 'per-trip', active: true },
  { id: 'pet', name: 'Dog Pet Fee', description: '', priceCents: 7500, pricingUnit: 'per-trip', active: true },
]

const ZONES: DeliveryZone[] = [
  { id: 'tampa', name: 'Tampa Bay', region: 'West Central FL', distanceMiles: 35, feeCents: 17500, minNights: 3, notes: '' },
  {
    id: 'ocala-wec',
    name: 'Ocala / WEC',
    region: 'North Central FL',
    distanceMiles: 75,
    feeCents: 32500,
    minNights: 3,
    freeMinNights: 14,
    notes: '',
  },
]

const SEASONAL: SeasonalRateRule[] = [
  { id: 'snowbird', label: 'Snowbird Peak', startDate: '2027-02-01', endDate: '2027-02-28', multiplier: 1.25 },
]

describe('calculateQuote', () => {
  it('computes base self-tow quote with integer cents and deposit flag', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      { unitId: 'unit-test', checkIn: '2027-06-10', checkOut: '2027-06-14', fulfillmentMode: 'self-tow', addonIds: [] },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.isValid).toBe(true)
    expect(q.nights).toBe(4)
    expect(q.baseSubtotalCents).toBe(48000)
    expect(q.serviceFeeCents).toBe(2500)
    expect(q.taxCents).toBe(Math.round((50500 * 750) / 10000))
    expect(q.downPaymentCents + q.balanceDueCents).toBe(q.totalCents)
    expect(q.depositRequiresRefreshOrCharge).toBe(false)
  })

  it('applies seasonal multiplier accurately across stay nights', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      { unitId: 'unit-test', checkIn: '2027-02-10', checkOut: '2027-02-13', fulfillmentMode: 'self-tow', addonIds: [] },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.isValid).toBe(true)
    expect(q.baseSubtotalCents).toBe(36000)
    expect(q.seasonalAdjustmentCents).toBe(9000)
  })

  it('grants free Ocala/WEC delivery at 14+ nights and flags >7-day deposit refresh', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      {
        unitId: 'unit-test',
        checkIn: '2027-06-01',
        checkOut: '2027-06-15',
        fulfillmentMode: 'delivery',
        deliveryZoneId: 'ocala-wec',
        addonIds: [],
      },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.isValid).toBe(true)
    expect(q.nights).toBe(14)
    expect(q.deliveryFeeCents).toBe(0)
    expect(q.depositRequiresRefreshOrCharge).toBe(true)
    expect(q.warnings.some((w) => w.includes('refresh'))).toBe(true)
  })

  it('charges Ocala/WEC delivery when under 14 nights', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      {
        unitId: 'unit-test',
        checkIn: '2027-06-01',
        checkOut: '2027-06-06',
        fulfillmentMode: 'delivery',
        deliveryZoneId: 'ocala-wec',
        addonIds: [],
      },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.isValid).toBe(true)
    expect(q.deliveryFeeCents).toBe(32500)
  })

  it('does not stack discounts and prefers long-term (10%) over repeat renter (5%)', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      {
        unitId: 'unit-test',
        checkIn: '2027-06-01',
        checkOut: '2027-06-10',
        fulfillmentMode: 'self-tow',
        addonIds: [],
        isRepeatRenter: true,
        isHeroDiscount: true,
      },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.nights).toBe(9)
    expect(q.discountCents).toBe(Math.round(108000 * 0.1))
    expect(q.discountLabel).toContain('Long-Term')
  })

  it('applies repeat renter 5% discount for 3-7 night stays', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      {
        unitId: 'unit-test',
        checkIn: '2027-06-01',
        checkOut: '2027-06-06',
        fulfillmentMode: 'self-tow',
        addonIds: [],
        isRepeatRenter: true,
      },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.discountCents).toBe(Math.round(60000 * 0.05))
  })

  it('adds per-trip add-ons cleanly', () => {
    const q = calculateQuote(
      SAMPLE_UNIT,
      {
        unitId: 'unit-test',
        checkIn: '2027-06-01',
        checkOut: '2027-06-05',
        fulfillmentMode: 'self-tow',
        addonIds: ['linens', 'brake', 'pet'],
      },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(q.addonsCents).toBe(17500)
  })

  it('rejects invalid dates and enforces delivery minimum nights', () => {
    const badDates = calculateQuote(
      SAMPLE_UNIT,
      { unitId: 'unit-test', checkIn: '2027-06-10', checkOut: '2027-06-08', fulfillmentMode: 'self-tow', addonIds: [] },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(badDates.isValid).toBe(false)
    expect(badDates.errors.length).toBeGreaterThan(0)

    const tooShortDelivery = calculateQuote(
      SAMPLE_UNIT,
      {
        unitId: 'unit-test',
        checkIn: '2027-06-10',
        checkOut: '2027-06-12',
        fulfillmentMode: 'delivery',
        deliveryZoneId: 'tampa',
        addonIds: [],
      },
      ADDONS,
      ZONES,
      SEASONAL,
    )
    expect(tooShortDelivery.isValid).toBe(false)
    expect(tooShortDelivery.errors.some((e) => e.includes('3 nights'))).toBe(true)
  })
})
