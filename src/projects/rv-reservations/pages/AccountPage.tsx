// src/projects/rv-reservations/pages/AccountPage.tsx — Guest booking portal & cancellation preview

import { useEffect, useState, useSyncExternalStore } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getNightsBetween, getTodayLocalIso } from '../dateUtils.ts'
import type { FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { formatCents } from '../services/formatters.ts'
import { getState, navigate, subscribe } from '../store.ts'

function getCancellationPreview(checkIn: string, totalCents: number, downPaymentCents: number): string {
  const daysPrior = getNightsBetween(getTodayLocalIso(), checkIn)
  const tier =
    BUSINESS_CONFIG.cancellationTiers.find((t) => daysPrior >= t.minDaysPrior) ??
    BUSINESS_CONFIG.cancellationTiers[BUSINESS_CONFIG.cancellationTiers.length - 1]
  if (!tier || tier.refundPercent === 0) return '0% refundable (0–14 days or holiday blackout).'
  const refundable = Math.max(0, Math.round((totalCents * tier.refundPercent) / 100) - downPaymentCents)
  return `${tier.label}: estimated ${formatCents(refundable)} refund (${tier.notes})`
}

export function AccountPage() {
  const { isLoggedIn, user } = useSyncExternalStore(subscribe, getState, getState)
  const [bookings, setBookings] = useState<FleetReservationRecord[]>([])
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!isLoggedIn || !user) return
    let active = true
    void getApiClient().listReservations().then((all) => {
      if (!active) return
      const email = user.email.trim().toLowerCase()
      setBookings(all.filter((r) => r.guestEmail.trim().toLowerCase() === email))
    })
    return () => { active = false }
  }, [isLoggedIn, user])

  if (!isLoggedIn || !user) {
    return (
      <section className="rvr-ops-panel" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
        <h1 className="rvr-display-heading" style={{ marginTop: 0 }}>Guest Account Portal</h1>
        <p style={{ color: 'var(--rvr-muted)' }}>
          Sign in via the top navigation bar to view your bookings, payment schedule, and repeat-renter status.
        </p>
        <p style={{ fontSize: '0.86rem', color: 'var(--rvr-muted)' }}>
          Just need to complete pre-trip orientation? Use your confirmation code and email on Check-In.
        </p>
        <button type="button" className="rvr-btn-teal" onClick={() => navigate('checkin')}>
          Go to Check-In
        </button>
      </section>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 className="rvr-display-heading" style={{ margin: '0 0 4px' }}>Welcome back, {user.name}</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>{user.email}</p>
      </div>

      <div className="rvr-alert-ok">
        Repeat-renter perk: Eligible returning guests save {BUSINESS_CONFIG.discounts.repeatRenterPct}% on 3–7 night stays
        (automatically overridden by {BUSINESS_CONFIG.discounts.longTermPct}% on {BUSINESS_CONFIG.discounts.longTermMinNights}+ nights).
      </div>

      {note && <div className="rvr-alert-warn">{note}</div>}

      {bookings.length === 0 ? (
        <div className="rvr-ops-panel">
          <p style={{ margin: '0 0 12px' }}>No bookings found under {user.email}.</p>
          <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>
            Browse 45-Unit Fleet
          </button>
        </div>
      ) : (
        bookings.map((res) => (
          <article key={res.id} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <strong>{res.unitNickname} · {res.code}</strong>
              <span className="rvr-tow-badge">{res.status}</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              Dates: {res.checkIn} to {res.checkOut} · Total: {formatCents(res.totalCents)} · Balance Due: {formatCents(res.balanceDueCents)}
            </p>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--rvr-muted)' }}>
              Security Deposit Pre-Auth: {formatCents(res.securityDepositCents)} ({BUSINESS_CONFIG.timing.depositAuthDaysPrior} days prior) ·{' '}
              {getCancellationPreview(res.checkIn, res.totalCents, res.downPaymentCents)}
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button
                type="button"
                className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                onClick={() => setNote(`Change request logged for ${res.code} (TODO(review): wire to /api/account/bookings/:id/change-request). No card refunded automatically.`)}
              >
                Request Date Change
              </button>
              <button type="button" className="rvr-btn-teal" onClick={() => navigate('checkin')}>
                Pre-Trip Check-In
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  )
}
