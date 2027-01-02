// src/projects/rv-reservations/services/mockApiSeed.ts — Initial mock reservations, blocks & maintenance tasks

import { FLEET_45 } from '../data/fleet45.ts'
import { getTodayLocalIso } from '../dateUtils.ts'
import type { BlockedDateRange } from '../typesFleet.ts'
import type { MaintenanceTask } from '../typesBooking.ts'
import { addDaysIso } from './availabilityService.ts'
import type { FleetReservationRecord } from './apiContracts.ts'

export function buildSeedReservations(): FleetReservationRecord[] {
  const today = getTodayLocalIso()
  const oasis = FLEET_45[1]
  const luxury = FLEET_45[4]
  const comfort = FLEET_45[0]
  const forest = FLEET_45[7]
  if (!oasis || !luxury || !comfort || !forest) return []

  return [
    {
      id: 'res-seed-1', code: 'CC-2027-01', unitId: oasis.id, unitNickname: oasis.nickname,
      guestName: 'Megan Thompson', guestEmail: 'megan@example.com', guestPhone: '813-555-0142',
      checkIn: addDaysIso(today, -1), checkOut: addDaysIso(today, 3), fulfillmentMode: 'delivery',
      deliveryZoneId: 'hillsborough-river-sp', addonIds: ['linens'], status: 'checked-out',
      totalCents: 74200, downPaymentCents: 18550, balanceDueCents: 55650, securityDepositCents: 100000,
      createdAt: `${addDaysIso(today, -20)}T14:00:00Z`,
    },
    {
      id: 'res-seed-2', code: 'CC-2027-02', unitId: luxury.id, unitNickname: luxury.nickname,
      guestName: 'David Ramirez', guestEmail: 'david@example.com', guestPhone: '352-555-0198',
      checkIn: addDaysIso(today, 2), checkOut: addDaysIso(today, 16), fulfillmentMode: 'delivery',
      deliveryZoneId: 'ocala-wec', addonIds: ['linens', 'pet-fee'], status: 'confirmed',
      totalCents: 256000, downPaymentCents: 64000, balanceDueCents: 192000, securityDepositCents: 100000,
      createdAt: `${addDaysIso(today, -15)}T10:30:00Z`,
    },
    {
      id: 'res-seed-3', code: 'CC-2027-03', unitId: comfort.id, unitNickname: comfort.nickname,
      guestName: 'Claire Keller', guestEmail: 'claire@example.com', guestPhone: '727-555-0115',
      checkIn: addDaysIso(today, 5), checkOut: addDaysIso(today, 9), fulfillmentMode: 'self-tow',
      addonIds: ['brake-controller'], status: 'confirmed',
      totalCents: 65100, downPaymentCents: 16275, balanceDueCents: 48825, securityDepositCents: 100000,
      createdAt: `${addDaysIso(today, -10)}T09:15:00Z`,
    },
    {
      id: 'res-seed-4', code: 'CC-2027-04', unitId: forest.id, unitNickname: forest.nickname,
      guestName: 'Jason Parker', guestEmail: 'jason@example.com', guestPhone: '813-555-0177',
      checkIn: addDaysIso(today, 10), checkOut: addDaysIso(today, 14), fulfillmentMode: 'self-tow',
      addonIds: ['pet-fee'], status: 'confirmed',
      totalCents: 60800, downPaymentCents: 15200, balanceDueCents: 45600, securityDepositCents: 100000,
      createdAt: `${addDaysIso(today, -6)}T16:45:00Z`,
    },
  ]
}

export function buildSeedBlocks(): BlockedDateRange[] {
  const today = getTodayLocalIso()
  return [
    {
      id: 'blk-1', unitId: 'unit-042', startDate: addDaysIso(today, -2), endDate: addDaysIso(today, 6),
      reason: 'maintenance', notes: 'Annual roof seal inspection & AC service',
    },
    {
      id: 'blk-2', unitId: 'unit-043', startDate: addDaysIso(today, 1), endDate: addDaysIso(today, 8),
      reason: 'maintenance', notes: 'New awning fabric replacement',
    },
  ]
}

export function buildSeedMaintenanceTasks(): MaintenanceTask[] {
  const now = new Date().toISOString()
  return [
    { id: 'mt-1', unitId: 'unit-002', title: 'Deep sanitize bath & mattresses', category: 'sanitizing', completed: false, assignedTo: 'Ops Team A', updatedAt: now },
    { id: 'mt-2', unitId: 'unit-005', title: 'Refill dual 20lb propane tanks', category: 'propane', completed: false, assignedTo: 'Driver Mike', updatedAt: now },
    { id: 'mt-3', unitId: 'unit-001', title: 'Flush gray/black tanks & sensor check', category: 'tanks', completed: true, assignedTo: 'Ops Team B', updatedAt: now },
    { id: 'mt-4', unitId: 'unit-042', title: 'Reseal front cap & roof vents', category: 'roof-seals', completed: false, assignedTo: 'Tech Sarah', updatedAt: now },
    { id: 'mt-5', unitId: 'unit-043', title: 'Check tire pressure & lug torque (65 psi)', category: 'tires', completed: false, assignedTo: 'Tech Sarah', updatedAt: now },
    { id: 'mt-6', unitId: 'unit-008', title: 'Verify 4 chairs, hoses & kitchenware kit', category: 'inventory', completed: true, assignedTo: 'Ops Team A', updatedAt: now },
  ]
}
