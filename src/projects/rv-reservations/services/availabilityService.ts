// src/projects/rv-reservations/services/availabilityService.ts — Buffer-aware 45-unit availability engine

import { getNightsBetween, hasDateOverlap, parseLocalDate } from '../dateUtils.ts'
import type { BlockedDateRange, FleetUnit, UnitFilterQuery } from '../typesFleet.ts'
import type { FleetReservationRecord } from './apiContracts.ts'

export function addDaysIso(dateStr: string, days: number): string {
  const parsed = parseLocalDate(dateStr)
  if (!parsed) return dateStr
  const shifted = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + days)
  const y = shifted.getFullYear()
  const m = String(shifted.getMonth() + 1).padStart(2, '0')
  const d = String(shifted.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getEffectiveBlockedRange(
  checkIn: string,
  checkOut: string,
  turnaroundBufferDays: number,
): { start: string; end: string } {
  const buffer = Math.max(0, turnaroundBufferDays)
  return {
    start: checkIn,
    end: addDaysIso(checkOut, buffer),
  }
}

export function isUnitAvailable(
  unit: FleetUnit,
  checkIn: string,
  checkOut: string,
  reservations: FleetReservationRecord[],
  blocks: BlockedDateRange[],
): boolean {
  if (unit.status !== 'active') return false
  if (getNightsBetween(checkIn, checkOut) <= 0) return false

  for (const r of reservations) {
    if (r.unitId !== unit.id) continue
    if (r.status === 'cancelled' || r.status === 'completed' || r.status === 'returned') continue
    const blocked = getEffectiveBlockedRange(r.checkIn, r.checkOut, unit.turnaroundBufferDays)
    if (hasDateOverlap(blocked.start, blocked.end, checkIn, checkOut)) return false
  }

  for (const b of blocks) {
    if (b.unitId !== unit.id) continue
    if (hasDateOverlap(b.startDate, b.endDate, checkIn, checkOut)) return false
  }

  return true
}

export function validateLeadTime(
  checkIn: string,
  minNoticeHours: number,
  now: Date = new Date(),
): { ok: boolean; error?: string } {
  const start = parseLocalDate(checkIn)
  if (!start) return { ok: false, error: 'Invalid check-in date.' }
  // Pickup window begins at 10:00 AM local time on check-in date
  const pickupMs = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 10, 0, 0).getTime()
  const hoursAhead = (pickupMs - now.getTime()) / 3_600_000
  if (hoursAhead < minNoticeHours) {
    return {
      ok: false,
      error: `Bookings require at least ${minNoticeHours} hours advance notice (no next-day turnaround).`,
    }
  }
  return { ok: true }
}

export function filterAvailableUnits(
  units: FleetUnit[],
  query: UnitFilterQuery,
  reservations: FleetReservationRecord[],
  blocks: BlockedDateRange[],
): FleetUnit[] {
  const searchTerm = (query.search ?? '').trim().toLowerCase()
  const hasDates = Boolean(query.checkIn && query.checkOut)

  const filtered = units.filter((unit) => {
    if (query.status && query.status !== 'all' && unit.status !== query.status) return false
    if (query.towClass && query.towClass !== 'all' && unit.specs.towClass !== query.towClass) return false
    if (query.unitClass && query.unitClass !== 'all' && unit.unitClass !== query.unitClass) return false
    if (query.deliveryOnly && unit.specs.towClass !== 'delivery-only') return false
    if (query.luxuryOnly && !unit.luxuryCollection) return false
    if (query.guests && unit.specs.sleeps < query.guests) return false
    if (query.maxLengthFt && unit.specs.lengthFt > query.maxLengthFt) return false
    if (query.minPriceCents !== undefined && unit.baseNightlyRateCents < query.minPriceCents) return false
    if (query.maxPriceCents !== undefined && unit.baseNightlyRateCents > query.maxPriceCents) return false
    if (query.features && query.features.length > 0) {
      if (!query.features.every((f) => unit.specs.features.includes(f))) return false
    }
    if (searchTerm) {
      const hay = `${unit.nickname} ${unit.make} ${unit.model} ${unit.summary} ${unit.slug}`.toLowerCase()
      if (!hay.includes(searchTerm)) return false
    }
    if (hasDates && query.checkIn && query.checkOut) {
      if (!isUnitAvailable(unit, query.checkIn, query.checkOut, reservations, blocks)) return false
    }
    return true
  })

  switch (query.sort) {
    case 'price-asc':
      return filtered.sort((a, b) => a.baseNightlyRateCents - b.baseNightlyRateCents)
    case 'price-desc':
      return filtered.sort((a, b) => b.baseNightlyRateCents - a.baseNightlyRateCents)
    case 'sleeps-desc':
      return filtered.sort((a, b) => b.specs.sleeps - a.specs.sleeps)
    case 'length-asc':
      return filtered.sort((a, b) => a.specs.lengthFt - b.specs.lengthFt)
    default:
      return filtered.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id.localeCompare(b.id))
  }
}
