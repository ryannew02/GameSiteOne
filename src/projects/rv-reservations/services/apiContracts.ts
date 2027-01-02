// src/projects/rv-reservations/services/apiContracts.ts — Pure frontend <-> backend API contract

import type {
  AddonItem,
  BlockedDateRange,
  DeliveryZone,
  FleetUnit,
  PaginatedResult,
  SeasonalRateRule,
  UnitClass,
  UnitFilterQuery,
} from '../typesFleet.ts'
import type {
  AgreementSignature,
  BookingStatus,
  CmsBlogPost,
  CmsFaqItem,
  DispatchEntry,
  FulfillmentMode,
  InquiryRecord,
  InquiryTopic,
  InspectionRecord,
  MaintenanceTask,
  PaymentLedgerEntry,
  QuoteBreakdown,
  QuoteRequest,
  TowVehicleCheck,
} from '../typesBooking.ts'
import type { SeedReviewItem } from '../data/contentSeed.ts'

export interface FleetReservationRecord {
  id: string
  code: string
  unitId: string
  unitNickname: string
  guestName: string
  guestEmail: string
  guestPhone: string
  checkIn: string
  checkOut: string
  fulfillmentMode: FulfillmentMode
  deliveryZoneId?: string
  addonIds: string[]
  status: BookingStatus
  totalCents: number
  downPaymentCents: number
  balanceDueCents: number
  securityDepositCents: number
  isRepeatRenter?: boolean
  isHeroDiscount?: boolean
  includeBoondocking?: boolean
  towCheck?: TowVehicleCheck
  agreement?: AgreementSignature
  holdExpiresAt?: string
  dlFileLabel?: string
  insuranceFileLabel?: string
  createdAt: string
}

export interface CreateHoldRequest {
  unitId: string
  checkIn: string
  checkOut: string
  fulfillmentMode: FulfillmentMode
  deliveryZoneId?: string
  addonIds: string[]
  guestName: string
  guestEmail: string
  guestPhone: string
  isRepeatRenter?: boolean
  isHeroDiscount?: boolean
  includeBoondocking?: boolean
  towCheck?: TowVehicleCheck
  agreement: AgreementSignature
}

export interface PayReservationRequest {
  paymentToken: string
  idempotencyKey: string
  chargeKind: 'down-payment' | 'balance' | 'full'
}

export interface CheckinSubmission {
  email: string
  towCheck: TowVehicleCheck
  dlFileLabel: string
  insuranceFileLabel: string
  signedByName: string
}

export interface InquirySubmission {
  name: string
  email: string
  phone: string
  topic: InquiryTopic
  preferredDates?: string
  message: string
}

export interface ReviewSubmission {
  unitSlug: string
  author: string
  rating: number
  comment: string
}

export interface AdminCalendarResponse {
  units: FleetUnit[]
  reservations: FleetReservationRecord[]
  blocks: BlockedDateRange[]
  seasonalRates: SeasonalRateRule[]
}

export interface BulkRateUpdateRequest {
  unitClass: UnitClass
  multiplier: number
  minNightsOverride?: number
}

export interface KpiReport {
  totalUnits: number
  activeUnits: number
  maintenanceUnits: number
  bookedTodayCount: number
  occupancyPct: number
  scheduled14DayBalancesCents: number
  openMaintenanceTasks: number
}

export interface ChangeRequestRecord {
  id: string
  reservationId: string
  reservationCode: string
  guestEmail: string
  desiredCheckIn: string
  desiredCheckOut: string
  note: string
  status: 'pending' | 'approved' | 'declined'
  createdAt: string
}

export interface RvApiClient {
  listUnits(query?: UnitFilterQuery): Promise<PaginatedResult<FleetUnit>>
  getUnitBySlug(slug: string): Promise<FleetUnit | null>
  createQuote(req: QuoteRequest): Promise<QuoteBreakdown>
  listDeliveryZones(): Promise<DeliveryZone[]>
  listAddons(): Promise<AddonItem[]>
  createReservationHold(req: CreateHoldRequest): Promise<FleetReservationRecord>
  payReservation(
    id: string,
    req: PayReservationRequest,
  ): Promise<{ reservation: FleetReservationRecord; ledgerEntry: PaymentLedgerEntry }>
  lookupReservation(code: string, email: string): Promise<FleetReservationRecord | null>
  submitCheckin(id: string, payload: CheckinSubmission): Promise<FleetReservationRecord>
  submitInquiry(req: InquirySubmission): Promise<InquiryRecord>
  listInquiries(): Promise<Array<InquiryRecord & { handled?: boolean }>>
  markInquiryHandled(id: string, handled: boolean): Promise<Array<InquiryRecord & { handled?: boolean }>>
  submitChangeRequest(
    reservationId: string,
    desiredCheckIn: string,
    desiredCheckOut: string,
    note: string,
  ): Promise<ChangeRequestRecord>
  listChangeRequests(guestEmail?: string): Promise<ChangeRequestRecord[]>
  resolveChangeRequest(id: string, status: 'approved' | 'declined'): Promise<ChangeRequestRecord>
  submitReview(req: ReviewSubmission): Promise<SeedReviewItem>
  deleteReview(id: string): Promise<SeedReviewItem[]>
  listReviews(unitSlug?: string): Promise<SeedReviewItem[]>
  listBlog(): Promise<CmsBlogPost[]>
  saveBlogPost(post: CmsBlogPost): Promise<CmsBlogPost[]>
  deleteBlogPost(id: string): Promise<CmsBlogPost[]>
  listFaqs(): Promise<CmsFaqItem[]>
  saveFaq(faq: CmsFaqItem): Promise<CmsFaqItem[]>
  deleteFaq(id: string): Promise<CmsFaqItem[]>
  listLedger(): Promise<PaymentLedgerEntry[]>
  listReservations(): Promise<FleetReservationRecord[]>
  updateReservationStatus(id: string, status: BookingStatus): Promise<FleetReservationRecord>
  listMaintenanceTasks(): Promise<MaintenanceTask[]>
  toggleMaintenanceTask(taskId: string): Promise<MaintenanceTask[]>
  saveUnit(unit: FleetUnit): Promise<FleetUnit>
  bulkUpdateRates(req: BulkRateUpdateRequest): Promise<number>
  listBlocks(): Promise<BlockedDateRange[]>
  addBlockedDate(block: Omit<BlockedDateRange, 'id'>): Promise<BlockedDateRange>
  deleteBlock(id: string): Promise<BlockedDateRange[]>
  getAdminCalendar(): Promise<AdminCalendarResponse>
  getDispatchSchedule(): Promise<DispatchEntry[]>
  refundReservation(id: string, amountCents: number, reason: string): Promise<PaymentLedgerEntry>
  triggerDepositHold(id: string): Promise<{ entry: PaymentLedgerEntry; warning?: string }>
  listInspections(): Promise<InspectionRecord[]>
  saveInspection(record: Omit<InspectionRecord, 'id' | 'completedAt'>): Promise<InspectionRecord>
  getKpiReport(): Promise<KpiReport>
}
