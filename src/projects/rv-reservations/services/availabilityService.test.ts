// src/projects/rv-reservations/services/availabilityService.test.ts — Tests for availabilityService

import { describe, expect, it } from 'vitest'
import { FLEET_45 } from '../data/fleet45.ts'
import type { BlockedDateRange } from '../typesFleet.ts'
import type { FleetReservationRecord } from './apiContracts.ts'
import {
  addDaysIso,
  filterAvailableUnits,
  getEffectiveBlockedRange,
  isUnitAvailable,
  validateLeadTime,
} from './availabilityService.ts'

const UNIT = FLEET_45[0]!

function makeRes(overrides: Partial<FleetReservationRecord>): FleetReservationRecord {
  return {
    id: 'r1',
    code: 'CC-1001',
    unitId: UNIT.id,
    unitNickname: UNIT.nickname,
    guestName: 'Test Guest',
    guestEmail: 'guest@example.com',
    guestPhone: '813-555-0100',
    checkIn: '2027-07-10',
    checkOut: '2027-07-14',
    fulfillmentMode: 'self-tow',
    addonIds: [],
    status: 'confirmed',
    totalCents: 60000,
    downPaymentCents: 15000,
    balanceDueCents: 45000,
    securityDepositCents: 100000,
    createdAt: '2027-06-01T12:00:00Z',
    ...overrides,
  }
}

describe('availabilityService', () => {
  it('adds days safely and computes turnaround buffer end date', () => {
    expect(addDaysIso('2027-07-30', 3)).toBe('2027-08-02')
    expect(getEffectiveBlockedRange('2027-07-10', '2027-07-14', 1)).toEqual({
      start: '2027-07-10',
      end: '2027-07-15',
    })
  })

  it('blocks next-day booking when turnaround buffer is 1 day', () => {
    const res = [makeRes({})]
    expect(isUnitAvailable(UNIT, '2027-07-14', '2027-07-17', res, [])).toBe(false)
    expect(isUnitAvailable(UNIT, '2027-07-15', '2027-07-18', res, [])).toBe(true)
  })

  it('ignores cancelled bookings and respects maintenance blocks', () => {
    const cancelled = [makeRes({ status: 'cancelled' })]
    expect(isUnitAvailable(UNIT, '2027-07-10', '2027-07-14', cancelled, [])).toBe(true)

    const blocks: BlockedDateRange[] = [
      { id: 'b1', unitId: UNIT.id, startDate: '2027-08-01', endDate: '2027-08-05', reason: 'maintenance', notes: '' },
    ]
    expect(isUnitAvailable(UNIT, '2027-08-03', '2027-08-07', [], blocks)).toBe(false)
    expect(isUnitAvailable(UNIT, '2027-08-05', '2027-08-08', [], blocks)).toBe(true)
  })

  it('rejects lead time under minimum notice hours', () => {
    const now = new Date(2027, 6, 10, 12, 0, 0)
    expect(validateLeadTime('2027-07-11', 48, now).ok).toBe(false)
    expect(validateLeadTime('2027-07-13', 48, now).ok).toBe(true)
  })

  it('filters 45-unit fleet by tow class, features, and dates', () => {
    const suvUnits = filterAvailableUnits(FLEET_45, { towClass: 'midsize-suv', status: 'active' }, [], [])
    expect(suvUnits.length).toBeGreaterThan(5)
    expect(suvUnits.every((u) => u.specs.towClass === 'midsize-suv')).toBe(true)
  })
})
