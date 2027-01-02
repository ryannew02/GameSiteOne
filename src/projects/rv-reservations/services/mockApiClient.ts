// src/projects/rv-reservations/services/mockApiClient.ts — Storage-backed mock RvApiClient

import { ADDON_CATALOG, DELIVERY_ZONES } from '../data/catalogMeta.ts'
import { REVIEWS_SEED, type SeedReviewItem } from '../data/contentSeed.ts'
import { getTodayLocalIso } from '../dateUtils.ts'
import { readScopedJson, writeScopedJson } from '../storage.ts'
import type { InquiryRecord, PaymentLedgerEntry } from '../typesBooking.ts'
import type { FleetReservationRecord, RvApiClient } from './apiContracts.ts'
import { filterAvailableUnits, isUnitAvailable } from './availabilityService.ts'
import {
  addMockBlock,
  bulkUpdateMockRates,
  getMockBlocks,
  getMockDispatch,
  getMockKpiReport,
  getMockRates,
  getMockRes,
  getMockTasks,
  getMockUnits,
  MOCK_KEYS,
  refundMockRes,
  saveMockInspection,
  saveMockUnit,
  toggleMockTask,
  triggerMockDepositHold,
} from './mockApiAdminOps.ts'
import {
  deleteMockBlock,
  deleteMockBlogPost,
  deleteMockFaq,
  deleteMockReview,
  getMockBlog,
  getMockFaqs,
  listMockBlocks,
  listMockChangeRequests,
  listMockInquiries,
  listMockInspections,
  markMockInquiryHandled,
  resolveMockChangeRequest,
  saveMockBlogPost,
  saveMockFaq,
  submitMockChangeRequest,
  updateMockReservationStatus,
} from './mockApiCmsOps.ts'
import { mockSquareAdapter } from './paymentAdapter.ts'
import { calculateQuote } from './pricingEngine.ts'

// TODO(review): swap mockApiClient with httpApiClient pointing to standalone Node/PostgreSQL API
function getReviews(): SeedReviewItem[] {
  return readScopedJson<SeedReviewItem[]>(MOCK_KEYS.reviews, REVIEWS_SEED)
}

export const mockApiClient: RvApiClient = {
  async listUnits(query = {}) {
    const filtered = filterAvailableUnits(getMockUnits(), query, getMockRes(), getMockBlocks())
    const limit = Math.max(1, query.limit ?? 12)
    const total = filtered.length
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const page = Math.min(Math.max(1, query.page ?? 1), totalPages)
    const start = (page - 1) * limit
    return { items: filtered.slice(start, start + limit), total, page, limit, totalPages }
  },

  async getUnitBySlug(slug) {
    return getMockUnits().find((u) => u.slug === slug) ?? null
  },

  async createQuote(req) {
    const unit = getMockUnits().find((u) => u.id === req.unitId)
    if (!unit) throw new Error(`Unit not found: ${req.unitId}`)
    return calculateQuote(unit, req, ADDON_CATALOG, DELIVERY_ZONES, getMockRates())
  },

  async listDeliveryZones() { return [...DELIVERY_ZONES] },
  async listAddons() { return [...ADDON_CATALOG] },

  async createReservationHold(req) {
    const unit = getMockUnits().find((u) => u.id === req.unitId)
    if (!unit) throw new Error('Selected unit does not exist.')
    const reservations = getMockRes()
    if (!isUnitAvailable(unit, req.checkIn, req.checkOut, reservations, getMockBlocks())) {
      throw new Error('Dates conflict with an existing booking, turnaround buffer, or maintenance block.')
    }
    const quote = calculateQuote(unit, req, ADDON_CATALOG, DELIVERY_ZONES, getMockRates())
    if (!quote.isValid) throw new Error(quote.errors.join(' '))
    const record: FleetReservationRecord = {
      id: `res-${Date.now()}`, code: `CC-${Math.floor(100000 + Math.random() * 899999)}`,
      unitId: unit.id, unitNickname: unit.nickname, guestName: req.guestName,
      guestEmail: req.guestEmail.trim().toLowerCase(), guestPhone: req.guestPhone,
      checkIn: req.checkIn, checkOut: req.checkOut, fulfillmentMode: req.fulfillmentMode,
      deliveryZoneId: req.deliveryZoneId, addonIds: req.addonIds, status: 'draft-hold',
      totalCents: quote.totalCents, downPaymentCents: quote.downPaymentCents,
      balanceDueCents: quote.balanceDueCents, securityDepositCents: quote.securityDepositCents,
      isRepeatRenter: req.isRepeatRenter, isHeroDiscount: req.isHeroDiscount,
      includeBoondocking: req.includeBoondocking, towCheck: req.towCheck, agreement: req.agreement,
      holdExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      createdAt: new Date().toISOString(),
    }
    reservations.push(record)
    writeScopedJson(MOCK_KEYS.reservations, reservations)
    return record
  },

  async payReservation(id, req) {
    const reservations = getMockRes()
    const target = reservations.find((r) => r.id === id)
    if (!target) throw new Error('Reservation hold not found.')
    const amount =
      req.chargeKind === 'full' ? target.totalCents
        : req.chargeKind === 'balance' ? target.balanceDueCents
          : target.downPaymentCents
    const result = await mockSquareAdapter.chargePayment({
      reservationId: target.id, customerId: `sq_cust_${target.guestEmail}`,
      tokenOrCardId: req.paymentToken, amountCents: amount,
      kind: req.chargeKind === 'balance' ? 'balance' : 'down-payment', idempotencyKey: req.idempotencyKey,
    })
    if (!result.ok || !result.entry) throw new Error(result.error ?? 'Payment declined.')
    target.status = target.includeBoondocking ? 'awaiting-approval' : 'confirmed'
    if (req.chargeKind === 'full' || req.chargeKind === 'balance') target.balanceDueCents = 0
    writeScopedJson(MOCK_KEYS.reservations, reservations)
    return { reservation: target, ledgerEntry: result.entry }
  },

  async lookupReservation(code, email) {
    const c = code.trim().toUpperCase()
    const e = email.trim().toLowerCase()
    if (!c || !e) return null
    return getMockRes().find((r) => r.code.toUpperCase() === c && r.guestEmail.toLowerCase() === e) ?? null
  },

  async submitCheckin(id, payload) {
    const reservations = getMockRes()
    const target = reservations.find((r) => r.id === id)
    if (!target || target.guestEmail.toLowerCase() !== payload.email.trim().toLowerCase()) {
      throw new Error('Reservation verification failed.')
    }
    target.towCheck = payload.towCheck
    target.dlFileLabel = payload.dlFileLabel
    target.insuranceFileLabel = payload.insuranceFileLabel
    target.status = 'checked-out'
    writeScopedJson(MOCK_KEYS.reservations, reservations)
    return target
  },

  async submitInquiry(req) {
    const inquiries = readScopedJson<InquiryRecord[]>(MOCK_KEYS.inquiries, [])
    const rec: InquiryRecord = { ...req, id: `inq-${Date.now()}`, createdAt: new Date().toISOString() }
    inquiries.unshift(rec)
    writeScopedJson(MOCK_KEYS.inquiries, inquiries)
    return rec
  },

  async submitReview(req) {
    const reviews = getReviews()
    const rec: SeedReviewItem = {
      id: `rev-${Date.now()}`, unitSlug: req.unitSlug, author: req.author, rating: req.rating,
      source: 'Direct Booking', tripDate: getTodayLocalIso().slice(0, 7), comment: req.comment,
    }
    reviews.unshift(rec)
    writeScopedJson(MOCK_KEYS.reviews, reviews)
    return rec
  },

  listInquiries: listMockInquiries,
  markInquiryHandled: markMockInquiryHandled,
  submitChangeRequest: submitMockChangeRequest,
  listChangeRequests: listMockChangeRequests,
  resolveChangeRequest: resolveMockChangeRequest,
  deleteReview: deleteMockReview,
  async listReviews(unitSlug) {
    const all = getReviews()
    return unitSlug ? all.filter((r) => r.unitSlug === unitSlug) : all
  },
  async listBlog() { return getMockBlog() },
  saveBlogPost: saveMockBlogPost,
  deleteBlogPost: deleteMockBlogPost,
  async listFaqs() { return getMockFaqs() },
  saveFaq: saveMockFaq,
  deleteFaq: deleteMockFaq,
  async listLedger(): Promise<PaymentLedgerEntry[]> { return mockSquareAdapter.getLedger() },
  async listReservations() { return getMockRes() },
  updateReservationStatus: updateMockReservationStatus,
  async listMaintenanceTasks() { return getMockTasks() },
  toggleMaintenanceTask: toggleMockTask,
  saveUnit: saveMockUnit,
  bulkUpdateRates: bulkUpdateMockRates,
  listBlocks: listMockBlocks,
  addBlockedDate: addMockBlock,
  deleteBlock: deleteMockBlock,
  async getAdminCalendar() {
    return { units: getMockUnits(), reservations: getMockRes(), blocks: getMockBlocks(), seasonalRates: getMockRates() }
  },
  getDispatchSchedule: getMockDispatch,
  refundReservation: refundMockRes,
  triggerDepositHold: triggerMockDepositHold,
  listInspections: listMockInspections,
  saveInspection: saveMockInspection,
  getKpiReport: getMockKpiReport,
}
