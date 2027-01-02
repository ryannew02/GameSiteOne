// src/projects/rv-reservations/typesBooking.ts — Payment, quote, agreement, CMS & ops types

export type FulfillmentMode = 'self-tow' | 'delivery'

export type BookingStatus =
  | 'draft-hold'
  | 'awaiting-approval'
  | 'confirmed'
  | 'checked-out'
  | 'returned'
  | 'completed'
  | 'cancelled'

export type PaymentKind =
  | 'down-payment'
  | 'balance'
  | 'addon'
  | 'deposit-hold'
  | 'deposit-capture'
  | 'late-fee'
  | 'damage-fee'
  | 'refund'

export type PaymentStatus =
  | 'pending'
  | 'authorized'
  | 'captured'
  | 'refunded'
  | 'failed'
  | 'voided'

export interface QuoteLineItem {
  id: string
  label: string
  amountCents: number
  kind: 'nightly' | 'seasonal' | 'discount' | 'addon' | 'delivery' | 'fee' | 'tax'
}

export interface QuoteRequest {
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

export interface QuoteBreakdown {
  isValid: boolean
  errors: string[]
  warnings: string[]
  nights: number
  baseSubtotalCents: number
  seasonalAdjustmentCents: number
  discountLabel: string | null
  discountCents: number
  addonsCents: number
  deliveryFeeCents: number
  serviceFeeCents: number
  taxableSubtotalCents: number
  taxCents: number
  totalCents: number
  downPaymentCents: number
  balanceDueCents: number
  securityDepositCents: number
  depositAuthDaysPrior: number
  depositRequiresRefreshOrCharge: boolean
  lineItems: QuoteLineItem[]
}

export interface PaymentLedgerEntry {
  id: string
  reservationId: string
  kind: PaymentKind
  provider: 'square' | 'mock-square'
  squarePaymentId: string
  squareCustomerId: string
  squareCardId?: string
  squareInvoiceId?: string
  idempotencyKey: string
  amountCents: number
  status: PaymentStatus
  note?: string
  createdAt: string
}

export interface AgreementSignature {
  signedByName: string
  signedAt: string
  driverAgeConfirmed: boolean
  nonDebitCardConfirmed: boolean
  winterizationAcknowledged: boolean
  dumpTankAndLateFeeConfirmed: boolean
  noSmokingConfirmed: boolean
  cancellationPolicyConfirmed: boolean
}

export interface TowVehicleCheck {
  hasFrameHitch: boolean
  hasSevenPin: boolean
  hasBrakeController: boolean
  vehicleYearMakeModel: string
}

export interface InspectionChecklistItem {
  id: string
  label: string
  passed: boolean
  notes: string
}

export interface InspectionRecord {
  id: string
  reservationId: string
  unitId: string
  phase: 'pre-trip' | 'post-trip'
  inspectorName: string
  completedAt: string
  items: InspectionChecklistItem[]
  damageNotes: string
}

export interface DispatchEntry {
  id: string
  reservationId: string
  unitId: string
  unitNickname: string
  date: string
  type: 'pickup' | 'delivery' | 'setup' | 'return'
  destination: string
  timeWindow: string
  assignedDriver: string
  status: 'scheduled' | 'in-progress' | 'complete'
}

export interface MaintenanceTask {
  id: string
  unitId: string
  title: string
  category: 'sanitizing' | 'propane' | 'tanks' | 'tires' | 'roof-seals' | 'inventory' | 'repair'
  completed: boolean
  assignedTo: string
  updatedAt: string
}

export type InquiryTopic =
  | 'general'
  | 'delivery-quote'
  | 'ocala-wec'
  | 'boondocking'
  | 'hero-discount'

export interface InquiryRecord {
  id: string
  name: string
  email: string
  phone: string
  topic: InquiryTopic
  preferredDates?: string
  message: string
  createdAt: string
}

export interface CmsBlogPost {
  id: string
  slug: string
  title: string
  category: string
  publishedAt: string
  excerpt: string
  bodyParagraphs: string[]
  readMinutes: number
  legacyPath?: string
}

export interface CmsFaqItem {
  id: string
  category:
    | 'booking-discounts'
    | 'towing-brakes'
    | 'delivery-wec'
    | 'included-addons'
    | 'pets-boondocking'
    | 'pickup-cancellation'
  question: string
  answer: string
}
