// src/projects/rv-reservations/services/pricingHelpers.ts — Date shift, seasonal rate & discount helpers

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { parseLocalDate } from '../dateUtils.ts'
import type { FleetUnit, SeasonalRateRule } from '../typesFleet.ts'
import type { QuoteBreakdown, QuoteRequest } from '../typesBooking.ts'

export function addDaysIsoLocal(dateStr: string, offset: number): string {
  const parsed = parseLocalDate(dateStr)
  if (!parsed) return dateStr
  const shifted = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + offset)
  const y = shifted.getFullYear()
  const m = String(shifted.getMonth() + 1).padStart(2, '0')
  const d = String(shifted.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function createEmptyQuote(errors: string[], nights = 0): QuoteBreakdown {
  return {
    isValid: false,
    errors,
    warnings: [],
    nights,
    baseSubtotalCents: 0,
    seasonalAdjustmentCents: 0,
    discountLabel: null,
    discountCents: 0,
    addonsCents: 0,
    deliveryFeeCents: 0,
    serviceFeeCents: 0,
    taxableSubtotalCents: 0,
    taxCents: 0,
    totalCents: 0,
    downPaymentCents: 0,
    balanceDueCents: 0,
    securityDepositCents: BUSINESS_CONFIG.fees.securityDepositCents,
    depositAuthDaysPrior: BUSINESS_CONFIG.timing.depositAuthDaysPrior,
    depositRequiresRefreshOrCharge: false,
    lineItems: [],
  }
}

export function findNightMultiplier(
  dateStr: string,
  unit: FleetUnit,
  seasonalRates: SeasonalRateRule[],
): { multiplier: number; minNightsOverride: number } {
  let multiplier = 1
  let minNightsOverride = 0
  for (const rule of seasonalRates) {
    if (rule.unitClass && rule.unitClass !== unit.unitClass) continue
    if (dateStr >= rule.startDate && dateStr <= rule.endDate) {
      if (rule.multiplier > multiplier) multiplier = rule.multiplier
      if (rule.minNightsOverride && rule.minNightsOverride > minNightsOverride) {
        minNightsOverride = rule.minNightsOverride
      }
    }
  }
  return { multiplier, minNightsOverride }
}

export function pickBestDiscount(
  nights: number,
  nightlyTotalCents: number,
  request: QuoteRequest,
): { label: string | null; amountCents: number } {
  const { discounts } = BUSINESS_CONFIG
  const candidates: Array<{ label: string; pct: number }> = []

  if (nights >= discounts.longTermMinNights) {
    candidates.push({
      label: `Long-Term Stay Discount (${discounts.longTermPct}%)`,
      pct: discounts.longTermPct,
    })
  }
  if (request.isHeroDiscount && nights >= discounts.heroMinNights) {
    candidates.push({
      label: `Military / First Responder / Hero (${discounts.heroPct}%)`,
      pct: discounts.heroPct,
    })
  }
  if (
    request.isRepeatRenter &&
    nights >= discounts.repeatRenterMinNights &&
    nights <= discounts.repeatRenterMaxNights
  ) {
    candidates.push({
      label: `Repeat Renter Discount (${discounts.repeatRenterPct}%)`,
      pct: discounts.repeatRenterPct,
    })
  }

  let best = candidates[0]
  if (!best) return { label: null, amountCents: 0 }
  for (const candidate of candidates) {
    if (candidate.pct > best.pct) best = candidate
  }
  return {
    label: best.label,
    amountCents: Math.round((nightlyTotalCents * best.pct) / 100),
  }
}
