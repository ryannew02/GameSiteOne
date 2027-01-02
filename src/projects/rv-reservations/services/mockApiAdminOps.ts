// src/projects/rv-reservations/services/mockApiAdminOps.ts — Admin ops & storage helpers for mockApiClient

import { DELIVERY_ZONES, SEASONAL_RATES } from '../data/catalogMeta.ts'
import { FLEET_45 } from '../data/fleet45.ts'
import { getNightsBetween, getTodayLocalIso } from '../dateUtils.ts'
import { readScopedJson, writeScopedJson } from '../storage.ts'
import type { BlockedDateRange, FleetUnit, SeasonalRateRule } from '../typesFleet.ts'
import type { DispatchEntry, InspectionRecord, MaintenanceTask } from '../typesBooking.ts'
import type { BulkRateUpdateRequest, FleetReservationRecord, KpiReport } from './apiContracts.ts'
import { addDaysIso } from './availabilityService.ts'
import { buildSeedBlocks, buildSeedMaintenanceTasks, buildSeedReservations } from './mockApiSeed.ts'
import { mockSquareAdapter } from './paymentAdapter.ts'

export const MOCK_KEYS = {
  units: 'rvr_fleet45_units',
  reservations: 'rvr_fleet45_reservations',
  blocks: 'rvr_fleet45_blocks',
  rates: 'rvr_fleet45_rates',
  reviews: 'rvr_fleet45_reviews',
  inquiries: 'rvr_fleet45_inquiries',
  tasks: 'rvr_fleet45_tasks',
  inspections: 'rvr_fleet45_inspections',
} as const

export function getMockUnits(): FleetUnit[] {
  return readScopedJson<FleetUnit[]>(MOCK_KEYS.units, FLEET_45)
}
export function getMockRes(): FleetReservationRecord[] {
  return readScopedJson<FleetReservationRecord[]>(MOCK_KEYS.reservations, buildSeedReservations())
}
export function getMockBlocks(): BlockedDateRange[] {
  return readScopedJson<BlockedDateRange[]>(MOCK_KEYS.blocks, buildSeedBlocks())
}
export function getMockRates(): SeasonalRateRule[] {
  return readScopedJson<SeasonalRateRule[]>(MOCK_KEYS.rates, SEASONAL_RATES)
}
export function getMockTasks(): MaintenanceTask[] {
  return readScopedJson<MaintenanceTask[]>(MOCK_KEYS.tasks, buildSeedMaintenanceTasks())
}

export async function toggleMockTask(taskId: string): Promise<MaintenanceTask[]> {
  const tasks = getMockTasks().map((t) =>
    t.id === taskId ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() } : t,
  )
  writeScopedJson(MOCK_KEYS.tasks, tasks)
  return tasks
}

export async function saveMockUnit(unit: FleetUnit): Promise<FleetUnit> {
  const units = getMockUnits()
  const idx = units.findIndex((u) => u.id === unit.id)
  if (idx >= 0) units[idx] = unit
  else units.push(unit)
  writeScopedJson(MOCK_KEYS.units, units)
  return unit
}

export async function bulkUpdateMockRates(req: BulkRateUpdateRequest): Promise<number> {
  let count = 0
  const updated = getMockUnits().map((u) => {
    if (u.unitClass !== req.unitClass) return u
    count += 1
    return {
      ...u,
      baseNightlyRateCents: Math.round(u.baseNightlyRateCents * req.multiplier),
      minNights: req.minNightsOverride ?? u.minNights,
    }
  })
  writeScopedJson(MOCK_KEYS.units, updated)
  return count
}

export async function addMockBlock(block: Omit<BlockedDateRange, 'id'>): Promise<BlockedDateRange> {
  const blocks = getMockBlocks()
  const created: BlockedDateRange = { ...block, id: `blk-${Date.now()}` }
  blocks.push(created)
  writeScopedJson(MOCK_KEYS.blocks, blocks)
  return created
}

export async function getMockDispatch(): Promise<DispatchEntry[]> {
  const zones = new Map(DELIVERY_ZONES.map((z) => [z.id, z.name]))
  return getMockRes()
    .filter((r) => r.status !== 'cancelled')
    .flatMap((r) => {
      const dest =
        r.fulfillmentMode === 'delivery'
          ? (zones.get(r.deliveryZoneId ?? '') ?? 'Delivery')
          : 'Base Pickup (Zephyrhills)'
      return [
        {
          id: `d-out-${r.id}`, reservationId: r.id, unitId: r.unitId, unitNickname: r.unitNickname,
          date: r.checkIn, type: r.fulfillmentMode === 'delivery' ? 'delivery' : 'pickup',
          destination: dest, timeWindow: '10:00 AM – 1:30 PM', assignedDriver: 'Unassigned', status: 'scheduled',
        },
        {
          id: `d-in-${r.id}`, reservationId: r.id, unitId: r.unitId, unitNickname: r.unitNickname,
          date: r.checkOut, type: 'return', destination: dest,
          timeWindow: r.fulfillmentMode === 'delivery' ? '8:00 – 10:00 AM' : '9:00 AM – 12:00 PM',
          assignedDriver: 'Unassigned', status: 'scheduled',
        },
      ]
    })
}

export async function refundMockRes(id: string, amountCents: number, reason: string) {
  const payment = mockSquareAdapter.getLedger().find((e) => e.reservationId === id && e.status === 'captured')
  if (!payment) throw new Error('No captured mock Square payment found for this reservation.')
  const res = await mockSquareAdapter.issueRefund({
    reservationId: id, customerId: payment.squareCustomerId, originalPaymentId: payment.squarePaymentId,
    amountCents, reason, idempotencyKey: `ref-${id}-${Date.now()}`,
  })
  if (!res.ok || !res.entry) throw new Error(res.error ?? 'Refund failed.')
  return res.entry
}

export async function triggerMockDepositHold(id: string) {
  const resRecord = getMockRes().find((r) => r.id === id)
  if (!resRecord) throw new Error('Reservation not found.')
  const nights = Math.max(1, getNightsBetween(resRecord.checkIn, resRecord.checkOut))
  const result = await mockSquareAdapter.createDepositAuthorization({
    reservationId: id, customerId: `sq_cust_${resRecord.guestEmail}`, cardId: 'sq_mock_card_cof',
    amountCents: resRecord.securityDepositCents, stayNights: nights, idempotencyKey: `auth-${id}-${Date.now()}`,
  })
  if (!result.ok || !result.entry) throw new Error(result.error ?? 'Deposit hold failed.')
  return { entry: result.entry, warning: result.warning }
}

export async function saveMockInspection(record: Omit<InspectionRecord, 'id' | 'completedAt'>) {
  const list = readScopedJson<InspectionRecord[]>(MOCK_KEYS.inspections, [])
  const saved: InspectionRecord = { ...record, id: `insp-${Date.now()}`, completedAt: new Date().toISOString() }
  list.unshift(saved)
  writeScopedJson(MOCK_KEYS.inspections, list)
  return saved
}

export async function getMockKpiReport(): Promise<KpiReport> {
  const units = getMockUnits()
  const reservations = getMockRes().filter((r) => r.status !== 'cancelled')
  const today = getTodayLocalIso()
  const next14 = addDaysIso(today, 14)
  const activeUnits = units.filter((u) => u.status === 'active').length
  const bookedToday = reservations.filter((r) => r.checkIn <= today && r.checkOut > today).length
  const scheduledBalances = reservations
    .filter((r) => r.checkIn >= today && r.checkIn <= next14)
    .reduce((sum, r) => sum + r.balanceDueCents, 0)
  return {
    totalUnits: units.length,
    activeUnits,
    maintenanceUnits: units.filter((u) => u.status === 'maintenance').length,
    bookedTodayCount: bookedToday,
    occupancyPct: activeUnits > 0 ? Math.round((bookedToday / activeUnits) * 100) : 0,
    scheduled14DayBalancesCents: scheduledBalances,
    openMaintenanceTasks: getMockTasks().filter((t) => !t.completed).length,
  }
}
