// src/projects/rv-reservations/dateUtils.ts — Local-timezone date math & reservation conflict checks

import type { Reservation } from './types.ts'

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const MS_PER_DAY = 86_400_000

export function parseLocalDate(dateStr: string): Date | null {
  const match = DATE_RE.exec(dateStr)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const d = new Date(year, month - 1, day)
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null
  }
  return d
}

export function getTodayLocalIso(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatLocalDate(dateStr: string): string {
  const d = parseLocalDate(dateStr)
  if (!d) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function getNightsBetween(checkIn: string, checkOut: string): number {
  const start = parseLocalDate(checkIn)
  const end = parseLocalDate(checkOut)
  if (!start || !end) return 0
  // Use UTC midnights of the local Y/M/D components so DST transitions stay exact
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate())
  return Math.round((endUtc - startUtc) / MS_PER_DAY)
}

export function hasDateOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd
}

export function findConflictingReservation(
  reservations: Reservation[],
  rvId: string,
  checkIn: string,
  checkOut: string,
): Reservation | undefined {
  return reservations.find(
    (r) =>
      r.rvId === rvId &&
      r.status !== 'cancelled' &&
      r.status !== 'checked-out' &&
      hasDateOverlap(r.checkIn, r.checkOut, checkIn, checkOut),
  )
}
