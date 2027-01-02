// src/projects/rv-reservations/services/inventoryNavState.ts — Cross-page search & quote handoff state

import type { FulfillmentMode } from '../typesBooking.ts'
import type { UnitFilterQuery } from '../typesFleet.ts'

export interface BookingDraftHandoff {
  unitId: string
  checkIn: string
  checkOut: string
  fulfillmentMode: FulfillmentMode
  deliveryZoneId?: string
  addonIds: string[]
  isRepeatRenter?: boolean
  isHeroDiscount?: boolean
  includeBoondocking?: boolean
}

let pendingFilter: Partial<UnitFilterQuery> | null = null
let pendingBooking: BookingDraftHandoff | null = null

export function setPendingInventoryFilter(filter: Partial<UnitFilterQuery>): void {
  pendingFilter = { ...filter }
}

export function consumePendingInventoryFilter(): Partial<UnitFilterQuery> | null {
  const value = pendingFilter
  pendingFilter = null
  return value
}

export function setPendingBookingDraft(draft: BookingDraftHandoff): void {
  pendingBooking = { ...draft, addonIds: [...draft.addonIds] }
}

export function getPendingBookingDraft(unitId?: string): BookingDraftHandoff | null {
  if (!pendingBooking) return null
  if (unitId && pendingBooking.unitId !== unitId) return null
  return pendingBooking
}
