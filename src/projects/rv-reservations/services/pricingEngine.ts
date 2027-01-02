// src/projects/rv-reservations/services/pricingEngine.ts — Deterministic integer-cents quote calculator

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getNightsBetween, parseLocalDate } from '../dateUtils.ts'
import type { AddonItem, DeliveryZone, FleetUnit, SeasonalRateRule } from '../typesFleet.ts'
import type { QuoteBreakdown, QuoteLineItem, QuoteRequest } from '../typesBooking.ts'
import {
  addDaysIsoLocal,
  createEmptyQuote,
  findNightMultiplier,
  pickBestDiscount,
} from './pricingHelpers.ts'

export function calculateQuote(
  unit: FleetUnit,
  request: QuoteRequest,
  addons: AddonItem[],
  deliveryZones: DeliveryZone[],
  seasonalRates: SeasonalRateRule[],
): QuoteBreakdown {
  const errors: string[] = []
  const warnings: string[] = []
  if (!parseLocalDate(request.checkIn) || !parseLocalDate(request.checkOut)) {
    return createEmptyQuote(['Select valid check-in and check-out dates.'])
  }

  const nights = getNightsBetween(request.checkIn, request.checkOut)
  if (nights <= 0) {
    return createEmptyQuote(['Check-out date must be after check-in date.'], nights)
  }

  const lineItems: QuoteLineItem[] = []
  let baseSubtotalCents = 0
  let seasonalAdjustedTotal = 0
  let maxMinNights = unit.minNights

  for (let i = 0; i < nights; i += 1) {
    const { multiplier, minNightsOverride } = findNightMultiplier(
      addDaysIsoLocal(request.checkIn, i),
      unit,
      seasonalRates,
    )
    if (minNightsOverride > maxMinNights) maxMinNights = minNightsOverride
    baseSubtotalCents += unit.baseNightlyRateCents
    seasonalAdjustedTotal += Math.round(unit.baseNightlyRateCents * multiplier)
  }
  if (nights < maxMinNights) {
    errors.push(`Minimum stay for these dates is ${maxMinNights} nights.`)
  }

  const seasonalAdjustmentCents = seasonalAdjustedTotal - baseSubtotalCents
  lineItems.push({
    id: 'base-nightly',
    label: `${unit.nickname} × ${nights} night${nights === 1 ? '' : 's'}`,
    amountCents: baseSubtotalCents,
    kind: 'nightly',
  })
  if (seasonalAdjustmentCents !== 0) {
    lineItems.push({
      id: 'seasonal-adj',
      label: 'Seasonal / Event Rate Adjustment',
      amountCents: seasonalAdjustmentCents,
      kind: 'seasonal',
    })
  }

  const bestDiscount = pickBestDiscount(nights, seasonalAdjustedTotal, request)
  if (bestDiscount.label && bestDiscount.amountCents > 0) {
    lineItems.push({
      id: 'discount',
      label: bestDiscount.label,
      amountCents: -bestDiscount.amountCents,
      kind: 'discount',
    })
  }

  let addonsCents = 0
  for (const addonId of request.addonIds) {
    const addon = addons.find((item) => item.id === addonId && item.active)
    if (!addon) continue
    const amount = addon.pricingUnit === 'per-night' ? addon.priceCents * nights : addon.priceCents
    addonsCents += amount
    lineItems.push({ id: `addon-${addon.id}`, label: addon.name, amountCents: amount, kind: 'addon' })
  }

  let deliveryFeeCents = 0
  if (request.fulfillmentMode === 'delivery') {
    const zone = deliveryZones.find((z) => z.id === request.deliveryZoneId)
    if (!zone) {
      errors.push('Select a delivery zone to calculate delivery fees.')
    } else {
      const requiredMin = Math.max(unit.deliveryMinNights, zone.minNights)
      if (nights < requiredMin) {
        errors.push(`Delivery to ${zone.name} requires at least ${requiredMin} nights.`)
      }
      if (zone.customQuoteRequired) {
        warnings.push(`${zone.name} uses a custom mileage quote; team will confirm before charging.`)
      } else if (zone.freeMinNights && nights >= zone.freeMinNights) {
        lineItems.push({
          id: 'delivery-free',
          label: `Delivery: ${zone.name} (Free ${zone.freeMinNights}+ nights!)`,
          amountCents: 0,
          kind: 'delivery',
        })
      } else {
        deliveryFeeCents = zone.feeCents
        lineItems.push({
          id: 'delivery-fee',
          label: `Delivery & Setup: ${zone.name}`,
          amountCents: deliveryFeeCents,
          kind: 'delivery',
        })
      }
    }
  } else if (unit.specs.towClass === 'delivery-only') {
    errors.push(`${unit.nickname} is delivery-only and cannot be self-towed.`)
  }

  const serviceFeeCents = BUSINESS_CONFIG.fees.serviceFeeCents
  lineItems.push({ id: 'service-fee', label: 'Booking Service Fee', amountCents: serviceFeeCents, kind: 'fee' })

  const taxableSubtotalCents =
    seasonalAdjustedTotal - bestDiscount.amountCents + addonsCents + deliveryFeeCents + serviceFeeCents
  // TODO(review): verify Florida sales tax + Pasco/Hillsborough tourist development tax rate
  const taxCents = Math.round((taxableSubtotalCents * BUSINESS_CONFIG.pricing.taxRateBps) / 10000)
  lineItems.push({ id: 'tax', label: 'Estimated FL Sales Tax (7.5%)', amountCents: taxCents, kind: 'tax' })

  const totalCents = taxableSubtotalCents + taxCents
  const downPaymentCents = Math.round((totalCents * BUSINESS_CONFIG.pricing.downPaymentPct) / 100)
  const balanceDueCents = totalCents - downPaymentCents
  const depositRequiresRefreshOrCharge = nights > BUSINESS_CONFIG.timing.maxDepositAuthStayNights

  if (depositRequiresRefreshOrCharge) {
    warnings.push(
      `Stays over ${BUSINESS_CONFIG.timing.maxDepositAuthStayNights} nights exceed Square's standard card hold window and require an authorization refresh or refundable deposit charge.`,
    )
  }
  if (request.includeBoondocking) {
    warnings.push('Boondocking / dry-camping requires prior approval. No generators are provided.')
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    nights,
    baseSubtotalCents,
    seasonalAdjustmentCents,
    discountLabel: bestDiscount.label,
    discountCents: bestDiscount.amountCents,
    addonsCents,
    deliveryFeeCents,
    serviceFeeCents,
    taxableSubtotalCents,
    taxCents,
    totalCents,
    downPaymentCents,
    balanceDueCents,
    securityDepositCents: unit.securityDepositCents,
    depositAuthDaysPrior: BUSINESS_CONFIG.timing.depositAuthDaysPrior,
    depositRequiresRefreshOrCharge,
    lineItems,
  }
}
