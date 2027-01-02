import { describe, it, expect } from 'vitest'
import {
  findConflictingReservation,
  formatLocalDate,
  getNightsBetween,
  getTodayLocalIso,
  hasDateOverlap,
  parseLocalDate,
} from './dateUtils.ts'
import type { Reservation } from './types.ts'

describe('dateUtils', () => {
  it('parses and formats YYYY-MM-DD in local calendar without UTC day shift', () => {
    const d = parseLocalDate('2027-01-15')
    expect(d).not.toBeNull()
    expect(d?.getFullYear()).toBe(2027)
    expect(d?.getMonth()).toBe(0)
    expect(d?.getDate()).toBe(15)
    expect(formatLocalDate('2027-01-15')).toContain('Jan 15, 2027')
    expect(parseLocalDate('2027-02-30')).toBeNull()
  })

  it('computes today in local YYYY-MM-DD format', () => {
    const lateEvening = new Date(2027, 0, 1, 23, 55, 0)
    expect(getTodayLocalIso(lateEvening)).toBe('2027-01-01')
  })

  it('computes exact night counts including negative ranges', () => {
    expect(getNightsBetween('2027-06-10', '2027-06-15')).toBe(5)
    expect(getNightsBetween('2027-06-15', '2027-06-10')).toBe(-5)
    expect(getNightsBetween('2027-03-13', '2027-03-15')).toBe(2) // across US spring DST
  })

  it('detects overlapping half-open intervals and ignores cancelled/checked-out bookings', () => {
    expect(hasDateOverlap('2027-06-10', '2027-06-15', '2027-06-15', '2027-06-20')).toBe(false)
    expect(hasDateOverlap('2027-06-10', '2027-06-15', '2027-06-14', '2027-06-20')).toBe(true)

    const base: Reservation = {
      id: 'RES-1',
      rvId: 'rv-001',
      rvName: 'Serenity',
      guestName: 'A',
      guestEmail: 'a@b.com',
      guestPhone: '555',
      guestCount: 2,
      checkIn: '2027-06-10',
      checkOut: '2027-06-15',
      totalPrice: 1000,
      status: 'confirmed',
      createdAt: '2027-01-01T00:00:00Z',
    }

    expect(findConflictingReservation([base], 'rv-001', '2027-06-12', '2027-06-14')).toBe(base)
    expect(findConflictingReservation([{ ...base, status: 'cancelled' }], 'rv-001', '2027-06-12', '2027-06-14')).toBeUndefined()
    expect(findConflictingReservation([base], 'rv-002', '2027-06-12', '2027-06-14')).toBeUndefined()
  })
})
