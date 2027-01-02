// src/projects/rv-reservations/services/paymentAdapter.test.ts — Tests for mockSquareAdapter

import { describe, expect, it } from 'vitest'
import { createMockSquareAdapter } from './paymentAdapter.ts'

describe('mockSquareAdapter', () => {
  it('charges a valid token and replays idempotent keys without double charging', async () => {
    const adapter = createMockSquareAdapter()
    const first = await adapter.chargePayment({
      reservationId: 'res-1',
      customerId: 'cust-1',
      tokenOrCardId: 'tok_ok',
      amountCents: 25000,
      kind: 'down-payment',
      idempotencyKey: 'idem-pay-1',
    })
    const replay = await adapter.chargePayment({
      reservationId: 'res-1',
      customerId: 'cust-1',
      tokenOrCardId: 'tok_ok',
      amountCents: 25000,
      kind: 'down-payment',
      idempotencyKey: 'idem-pay-1',
    })
    expect(first.ok).toBe(true)
    expect(first.entry?.squarePaymentId).toMatch(/^sq_mock_pay_/)
    expect(replay.replayed).toBe(true)
    expect(replay.entry?.squarePaymentId).toBe(first.entry?.squarePaymentId)
    expect(adapter.getLedger()).toHaveLength(1)
  })

  it('declines zero amounts and tok_decline tokens', async () => {
    const adapter = createMockSquareAdapter()
    const declined = await adapter.chargePayment({
      reservationId: 'res-2',
      customerId: 'cust-1',
      tokenOrCardId: 'tok_decline',
      amountCents: 15000,
      kind: 'down-payment',
      idempotencyKey: 'idem-dec-1',
    })
    const zero = await adapter.chargePayment({
      reservationId: 'res-2',
      customerId: 'cust-1',
      tokenOrCardId: 'tok_ok',
      amountCents: 0,
      kind: 'down-payment',
      idempotencyKey: 'idem-zero-1',
    })
    expect(declined.ok).toBe(false)
    expect(zero.ok).toBe(false)
  })

  it('warns on deposit pre-auths for stays longer than 7 nights', async () => {
    const adapter = createMockSquareAdapter()
    const res = await adapter.createDepositAuthorization({
      reservationId: 'res-3',
      customerId: 'cust-1',
      cardId: 'sq_mock_card_1',
      amountCents: 100000,
      stayNights: 14,
      idempotencyKey: 'idem-auth-1',
    })
    expect(res.ok).toBe(true)
    expect(res.entry?.status).toBe('authorized')
    expect(res.warning).toContain('7-day')
  })

  it('validates refund amounts against original captured payment', async () => {
    const adapter = createMockSquareAdapter()
    const pay = await adapter.chargePayment({
      reservationId: 'res-4',
      customerId: 'cust-1',
      tokenOrCardId: 'tok_ok',
      amountCents: 30000,
      kind: 'down-payment',
      idempotencyKey: 'idem-pay-4',
    })
    const payId = pay.entry?.squarePaymentId ?? ''
    const tooHigh = await adapter.issueRefund({
      reservationId: 'res-4',
      customerId: 'cust-1',
      originalPaymentId: payId,
      amountCents: 40000,
      reason: 'over-refund',
      idempotencyKey: 'idem-ref-bad',
    })
    const okRef = await adapter.issueRefund({
      reservationId: 'res-4',
      customerId: 'cust-1',
      originalPaymentId: payId,
      amountCents: 15000,
      reason: '30+ day policy refund',
      idempotencyKey: 'idem-ref-ok',
    })
    expect(tooHigh.ok).toBe(false)
    expect(okRef.ok).toBe(true)
    expect(okRef.entry?.kind).toBe('refund')
  })
})
