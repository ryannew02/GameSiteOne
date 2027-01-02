// src/projects/rv-reservations/pages/BookingPage.tsx — 5-step checkout with Square mock payment

import { useMemo, useState, useSyncExternalStore } from 'react'
import { BookingSteps, type CheckoutFormState } from '../components/BookingSteps.tsx'
import { SquareCardForm } from '../components/SquareCardForm.tsx'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { ADDON_CATALOG, DELIVERY_ZONES, SEASONAL_RATES } from '../data/catalogMeta.ts'
import { FLEET_45 } from '../data/fleet45.ts'
import { getTodayLocalIso } from '../dateUtils.ts'
import type { FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { addDaysIso, validateLeadTime } from '../services/availabilityService.ts'
import { formatCents } from '../services/formatters.ts'
import { getPendingBookingDraft } from '../services/inventoryNavState.ts'
import { calculateQuote } from '../services/pricingEngine.ts'
import { getState, navigate, subscribe } from '../store.ts'
import type { PaymentLedgerEntry } from '../typesBooking.ts'

export function BookingPage() {
  const { rvId, user } = useSyncExternalStore(subscribe, getState, getState)
  const unit = FLEET_45.find((u) => u.slug === rvId || u.id === rvId) ?? FLEET_45[0]
  const draft = unit ? getPendingBookingDraft(unit.id) : null
  const today = getTodayLocalIso()

  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState<{ res: FleetReservationRecord; entry: PaymentLedgerEntry } | null>(null)
  const [form, setForm] = useState<CheckoutFormState>({
    checkIn: draft?.checkIn ?? addDaysIso(today, 4),
    checkOut: draft?.checkOut ?? addDaysIso(today, 8),
    mode: draft?.fulfillmentMode ?? (unit?.specs.towClass === 'delivery-only' ? 'delivery' : 'self-tow'),
    zoneId: draft?.deliveryZoneId ?? DELIVERY_ZONES[0]?.id ?? 'hillsborough-river-sp',
    addonIds: draft?.addonIds ?? [],
    includeBoondocking: draft?.includeBoondocking ?? false,
    towCheck: { hasFrameHitch: false, hasSevenPin: false, hasBrakeController: false, vehicleYearMakeModel: '' },
    guestName: user?.name ?? '',
    guestEmail: user?.email ?? '',
    guestPhone: '',
    isRepeatRenter: draft?.isRepeatRenter ?? false,
    isHeroDiscount: draft?.isHeroDiscount ?? false,
    signedByName: user?.name ?? '',
    driverAgeConfirmed: false,
    nonDebitCardConfirmed: false,
    winterizationAcknowledged: false,
    dumpTankAndLateFeeConfirmed: false,
    noSmokingConfirmed: false,
    cancellationPolicyConfirmed: false,
  })

  const quote = useMemo(() => {
    if (!unit) return null
    return calculateQuote(
      unit,
      {
        unitId: unit.id,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        fulfillmentMode: form.mode,
        deliveryZoneId: form.mode === 'delivery' ? form.zoneId : undefined,
        addonIds: form.addonIds,
        isRepeatRenter: form.isRepeatRenter,
        isHeroDiscount: form.isHeroDiscount,
        includeBoondocking: form.includeBoondocking,
      },
      ADDON_CATALOG,
      DELIVERY_ZONES,
      SEASONAL_RATES,
    )
  }, [unit, form])

  if (!unit || !quote) return <div className="rvr-empty">Trailer not found.</div>

  const update = (patch: Partial<CheckoutFormState>) => {
    setError('')
    setForm((prev) => ({ ...prev, ...patch }))
  }

  const toggleAddon = (id: string) => {
    update({
      addonIds: form.addonIds.includes(id)
        ? form.addonIds.filter((a) => a !== id)
        : [...form.addonIds, id],
    })
  }

  const handleNext = () => {
    if (step === 1) {
      const lead = validateLeadTime(form.checkIn, BUSINESS_CONFIG.timing.minPickupNoticeHours)
      if (!lead.ok) { setError(lead.error ?? 'Check-in date is too soon.'); return }
      if (!quote.isValid) { setError(quote.errors.join(' ')); return }
    }
    if (step === 2 && form.mode === 'self-tow') {
      if (!form.towCheck.hasFrameHitch || !form.towCheck.hasSevenPin) {
        setError('Self-tow requires a frame hitch and 7-pin connector.')
        return
      }
      if (!form.towCheck.hasBrakeController && !form.addonIds.includes('brake-controller')) {
        setError('Add the $40 Curt Echo brake controller or confirm your vehicle has one wired.')
        return
      }
    }
    if (step === 3 && (!form.guestName.trim() || !form.guestEmail.trim() || !form.guestPhone.trim())) {
      setError('Complete guest name, email, and mobile phone.')
      return
    }
    if (step === 4) {
      const allChecked =
        form.driverAgeConfirmed && form.nonDebitCardConfirmed && form.winterizationAcknowledged &&
        form.dumpTankAndLateFeeConfirmed && form.noSmokingConfirmed && form.cancellationPolicyConfirmed
      if (!allChecked || !form.signedByName.trim()) {
        setError('Confirm all agreement checkboxes and type your legal name to sign.')
        return
      }
    }
    setError('')
    setStep((s) => Math.min(5, s + 1))
  }

  const handlePayment = async (token: 'tok_ok' | 'tok_decline') => {
    setSubmitting(true)
    setError('')
    try {
      const api = getApiClient()
      const hold = await api.createReservationHold({
        unitId: unit.id,
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        fulfillmentMode: form.mode,
        deliveryZoneId: form.mode === 'delivery' ? form.zoneId : undefined,
        addonIds: form.addonIds,
        guestName: form.guestName,
        guestEmail: form.guestEmail,
        guestPhone: form.guestPhone,
        isRepeatRenter: form.isRepeatRenter,
        isHeroDiscount: form.isHeroDiscount,
        includeBoondocking: form.includeBoondocking,
        towCheck: form.mode === 'self-tow' ? form.towCheck : undefined,
        agreement: {
          signedByName: form.signedByName,
          signedAt: new Date().toISOString(),
          driverAgeConfirmed: form.driverAgeConfirmed,
          nonDebitCardConfirmed: form.nonDebitCardConfirmed,
          winterizationAcknowledged: form.winterizationAcknowledged,
          dumpTankAndLateFeeConfirmed: form.dumpTankAndLateFeeConfirmed,
          noSmokingConfirmed: form.noSmokingConfirmed,
          cancellationPolicyConfirmed: form.cancellationPolicyConfirmed,
        },
      })
      const paid = await api.payReservation(hold.id, {
        paymentToken: token,
        idempotencyKey: `chk-${hold.id}-${token}`,
        chargeKind: 'down-payment',
      })
      setConfirmed({ res: paid.reservation, entry: paid.ledgerEntry })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking.')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmed) {
    return (
      <section className="rvr-ops-panel" style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="rvr-alert-ok"><strong>Booking Confirmed ({confirmed.res.status})!</strong></div>
        <h1 className="rvr-display-heading" style={{ margin: 0 }}>Reservation Code: {confirmed.res.code}</h1>
        <p style={{ margin: 0 }}>Trailer: <strong>{confirmed.res.unitNickname}</strong> · {confirmed.res.checkIn} to {confirmed.res.checkOut}</p>
        <p style={{ margin: 0 }}>Square Sandbox Receipt ID: <code>{confirmed.entry.squarePaymentId}</code> · Paid {formatCents(confirmed.entry.amountCents)}</p>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          Save your confirmation code and email ({confirmed.res.guestEmail}) for pre-trip Check-In.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="rvr-btn-teal" onClick={() => navigate('checkin')}>Go to Check-In</button>
          <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => navigate('account')}>My Bookings</button>
        </div>
      </section>
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(260px, 1fr)', gap: 20, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <button type="button" className="rvr-link" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('detail', unit.slug)}>← Back to {unit.nickname}</button>
        <h1 className="rvr-display-heading" style={{ margin: 0 }}>Reserve {unit.nickname} — Step {step} of 5</h1>
        {error && <div className="rvr-alert-err" role="alert">{error}</div>}
        {step < 5 ? (
          <BookingSteps step={step} unit={unit} form={form} update={update} onToggleAddon={toggleAddon} />
        ) : (
          <SquareCardForm
            downPaymentCents={quote.downPaymentCents}
            balanceDueCents={quote.balanceDueCents}
            securityDepositCents={quote.securityDepositCents}
            depositRequiresRefresh={quote.depositRequiresRefreshOrCharge}
            submitting={submitting}
            onSubmitToken={(tok) => void handlePayment(tok)}
          />
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button type="button" className="rvr-btn rvr-btn--ghost" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>← Previous</button>
          {step < 5 && <button type="button" className="rvr-btn-teal" onClick={handleNext}>Next Step →</button>}
        </div>
      </div>

      <aside className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
        <h3 style={{ margin: '0 0 6px' }}>Quote Summary</h3>
        {quote.lineItems.map((item) => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>{item.label}</span>
            <span>{formatCents(item.amountCents)}</span>
          </div>
        ))}
        <div style={{ borderTop: '1px solid var(--rvr-slate-border)', paddingTop: 8, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
          <span>Total</span>
          <span>{formatCents(quote.totalCents)}</span>
        </div>
        {quote.warnings.map((w) => <div key={w} className="rvr-alert-warn" style={{ marginTop: 6 }}>{w}</div>)}
      </aside>
    </div>
  )
}
