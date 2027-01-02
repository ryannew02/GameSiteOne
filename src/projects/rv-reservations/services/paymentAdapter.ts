// src/projects/rv-reservations/services/paymentAdapter.ts — Square Business adapter interface + mock

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import type { PaymentKind, PaymentLedgerEntry } from '../typesBooking.ts'

export interface PaymentCallResult {
  ok: boolean
  entry?: PaymentLedgerEntry
  error?: string
  warning?: string
  replayed?: boolean
}

export interface ChargePaymentParams {
  reservationId: string
  customerId: string
  tokenOrCardId: string
  amountCents: number
  kind: PaymentKind
  idempotencyKey: string
  note?: string
}

export interface DepositAuthParams {
  reservationId: string
  customerId: string
  cardId: string
  amountCents: number
  stayNights: number
  idempotencyKey: string
}

export interface RefundParams {
  reservationId: string
  customerId: string
  originalPaymentId: string
  amountCents: number
  reason: string
  idempotencyKey: string
}

export interface PaymentProviderAdapter {
  tokenizeCard(rawMode: 'tok_ok' | 'tok_decline'): Promise<{ token: string; last4: string; brand: string }>
  chargePayment(params: ChargePaymentParams): Promise<PaymentCallResult>
  saveCardOnFile(customerId: string, token: string, idempotencyKey: string): Promise<{ cardId: string }>
  createDepositAuthorization(params: DepositAuthParams): Promise<PaymentCallResult>
  captureAuthorization(authPaymentId: string, amountCents: number, idempotencyKey: string): Promise<PaymentCallResult>
  voidAuthorization(authPaymentId: string, idempotencyKey: string): Promise<PaymentCallResult>
  createInvoice(reservationId: string, customerId: string, amountCents: number, idempotencyKey: string): Promise<{ invoiceId: string }>
  issueRefund(params: RefundParams): Promise<PaymentCallResult>
  getLedger(): PaymentLedgerEntry[]
}

// TODO(review): swap mockSquareAdapter with server-side Square Business API calls + HMAC webhooks
export function createMockSquareAdapter(): PaymentProviderAdapter {
  let seq = 1
  const ledger: PaymentLedgerEntry[] = []
  const byIdempotency = new Map<string, PaymentCallResult>()
  const nextId = (prefix: string): string => `sq_mock_${prefix}_${seq++}`

  function remember(key: string, result: PaymentCallResult): PaymentCallResult {
    byIdempotency.set(key, result)
    return result
  }

  return {
    async tokenizeCard(rawMode) {
      return { token: rawMode, last4: rawMode === 'tok_decline' ? '0002' : '4242', brand: 'VISA' }
    },

    async chargePayment(params) {
      const prior = byIdempotency.get(params.idempotencyKey)
      if (prior) return { ...prior, replayed: true }
      if (params.amountCents <= 0) {
        return remember(params.idempotencyKey, { ok: false, error: 'Charge amount must be positive.' })
      }
      if (params.tokenOrCardId === 'tok_decline') {
        return remember(params.idempotencyKey, { ok: false, error: 'Card declined by mock Square processor.' })
      }
      const entry: PaymentLedgerEntry = {
        id: nextId('led'),
        reservationId: params.reservationId,
        kind: params.kind,
        provider: 'mock-square',
        squarePaymentId: nextId('pay'),
        squareCustomerId: params.customerId,
        squareCardId: params.tokenOrCardId.startsWith('sq_mock_card') ? params.tokenOrCardId : undefined,
        idempotencyKey: params.idempotencyKey,
        amountCents: params.amountCents,
        status: 'captured',
        note: params.note,
        createdAt: new Date().toISOString(),
      }
      ledger.push(entry)
      return remember(params.idempotencyKey, { ok: true, entry })
    },

    async saveCardOnFile(customerId, token, idempotencyKey) {
      void customerId
      void token
      void idempotencyKey
      return { cardId: nextId('card') }
    },

    async createDepositAuthorization(params) {
      const prior = byIdempotency.get(params.idempotencyKey)
      if (prior) return { ...prior, replayed: true }
      if (params.amountCents <= 0) {
        return remember(params.idempotencyKey, { ok: false, error: 'Deposit hold amount must be positive.' })
      }
      const warning =
        params.stayNights > BUSINESS_CONFIG.timing.maxDepositAuthStayNights
          ? `Stay (${params.stayNights} nights) exceeds ${BUSINESS_CONFIG.timing.maxDepositAuthStayNights}-day Square pre-auth window; schedule refresh or refundable charge.`
          : undefined
      const entry: PaymentLedgerEntry = {
        id: nextId('led'),
        reservationId: params.reservationId,
        kind: 'deposit-hold',
        provider: 'mock-square',
        squarePaymentId: nextId('auth'),
        squareCustomerId: params.customerId,
        squareCardId: params.cardId,
        idempotencyKey: params.idempotencyKey,
        amountCents: params.amountCents,
        status: 'authorized',
        note: warning,
        createdAt: new Date().toISOString(),
      }
      ledger.push(entry)
      return remember(params.idempotencyKey, { ok: true, entry, warning })
    },

    async captureAuthorization(authPaymentId, amountCents, idempotencyKey) {
      const prior = byIdempotency.get(idempotencyKey)
      if (prior) return { ...prior, replayed: true }
      const auth = ledger.find((e) => e.squarePaymentId === authPaymentId && e.status === 'authorized')
      if (!auth) return remember(idempotencyKey, { ok: false, error: 'Active authorization not found.' })
      if (amountCents <= 0 || amountCents > auth.amountCents) {
        return remember(idempotencyKey, { ok: false, error: 'Capture amount exceeds authorization.' })
      }
      auth.status = 'captured'
      const entry: PaymentLedgerEntry = {
        ...auth, id: nextId('led'), kind: 'deposit-capture', amountCents, idempotencyKey,
        createdAt: new Date().toISOString(),
      }
      ledger.push(entry)
      return remember(idempotencyKey, { ok: true, entry })
    },

    async voidAuthorization(authPaymentId, idempotencyKey) {
      const prior = byIdempotency.get(idempotencyKey)
      if (prior) return { ...prior, replayed: true }
      const auth = ledger.find((e) => e.squarePaymentId === authPaymentId && e.status === 'authorized')
      if (!auth) return remember(idempotencyKey, { ok: false, error: 'Active authorization not found.' })
      auth.status = 'voided'
      return remember(idempotencyKey, { ok: true, entry: auth })
    },

    async createInvoice(reservationId, customerId, amountCents, idempotencyKey) {
      void reservationId
      void customerId
      void amountCents
      void idempotencyKey
      return { invoiceId: nextId('inv') }
    },

    async issueRefund(params) {
      const prior = byIdempotency.get(params.idempotencyKey)
      if (prior) return { ...prior, replayed: true }
      if (params.amountCents <= 0) {
        return remember(params.idempotencyKey, { ok: false, error: 'Refund amount must be positive.' })
      }
      const orig = ledger.find((e) => e.squarePaymentId === params.originalPaymentId && e.status === 'captured')
      if (!orig) return remember(params.idempotencyKey, { ok: false, error: 'Captured payment not found for refund.' })
      if (params.amountCents > orig.amountCents) {
        return remember(params.idempotencyKey, { ok: false, error: 'Refund cannot exceed original payment.' })
      }
      orig.status = 'refunded'
      const entry: PaymentLedgerEntry = {
        id: nextId('led'),
        reservationId: params.reservationId,
        kind: 'refund',
        provider: 'mock-square',
        squarePaymentId: nextId('ref'),
        squareCustomerId: params.customerId,
        idempotencyKey: params.idempotencyKey,
        amountCents: params.amountCents,
        status: 'refunded',
        note: params.reason,
        createdAt: new Date().toISOString(),
      }
      ledger.push(entry)
      return remember(params.idempotencyKey, { ok: true, entry })
    },

    getLedger() {
      return [...ledger]
    },
  }
}

export const mockSquareAdapter: PaymentProviderAdapter = createMockSquareAdapter()
