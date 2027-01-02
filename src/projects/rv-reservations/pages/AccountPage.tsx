// src/projects/rv-reservations/pages/AccountPage.tsx — Guest booking portal & persisted date-change requests

import { useEffect, useState, useSyncExternalStore } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getNightsBetween, getTodayLocalIso } from '../dateUtils.ts'
import type { ChangeRequestRecord, FleetReservationRecord } from '../services/apiContracts.ts'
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
  const [requests, setRequests] = useState<ChangeRequestRecord[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newIn, setNewIn] = useState('')
  const [newOut, setNewOut] = useState('')
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isLoggedIn || !user) return
    let active = true
    const email = user.email.trim().toLowerCase()
    const api = getApiClient()
    void Promise.all([api.listReservations(), api.listChangeRequests(email)]).then(([all, reqs]) => {
      if (!active) return
      setBookings(all.filter((r) => r.guestEmail.trim().toLowerCase() === email))
      setRequests(reqs)
    })
    return () => { active = false }
  }, [isLoggedIn, user])

  if (!isLoggedIn || !user) {
    return (
      <section className="rvr-ops-panel" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
        <h1 className="rvr-display-heading" style={{ marginTop: 0 }}>Guest Account Portal</h1>
        <p style={{ color: 'var(--rvr-muted)' }}>
          Sign in via the top navigation bar to view your bookings, payment schedule, change requests, and repeat-renter status.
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

  const handleSubmitRequest = async (e: React.FormEvent, res: FleetReservationRecord) => {
    e.preventDefault()
    setError('')
    try {
      const created = await getApiClient().submitChangeRequest(res.id, newIn, newOut, reason)
      setRequests((prev) => [created, ...prev])
      setNotice(`Change request submitted for ${res.code} (awaiting staff review; no card refunded automatically).`)
      setEditingId(null)
      setReason('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request.')
    }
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

      {notice && <div className="rvr-alert-ok">{notice}</div>}
      {error && <div className="rvr-alert-err" role="alert">{error}</div>}

      {bookings.length === 0 ? (
        <div className="rvr-ops-panel">
          <p style={{ margin: '0 0 12px' }}>No bookings found under {user.email}.</p>
          <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>
            Browse Fleet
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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              <button
                type="button"
                className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                onClick={() => {
                  setEditingId(editingId === res.id ? null : res.id)
                  setNewIn(res.checkIn)
                  setNewOut(res.checkOut)
                }}
              >
                {editingId === res.id ? 'Cancel' : 'Request Date Change'}
              </button>
              <button type="button" className="rvr-btn-teal" onClick={() => navigate('checkin')}>
                Pre-Trip Check-In
              </button>
            </div>

            {editingId === res.id && (
              <form onSubmit={(e) => void handleSubmitRequest(e, res)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8, marginTop: 8 }}>
                <input className="rvr-control" type="date" value={newIn} onChange={(e) => setNewIn(e.target.value)} required />
                <input className="rvr-control" type="date" value={newOut} onChange={(e) => setNewOut(e.target.value)} required />
                <input className="rvr-control" type="text" placeholder="Optional note" value={reason} onChange={(e) => setReason(e.target.value)} />
                <button type="submit" className="rvr-btn-teal">Send Request</button>
              </form>
            )}
          </article>
        ))
      )}

      {requests.length > 0 && (
        <section className="rvr-ops-panel">
          <h2 style={{ margin: '0 0 8px' }}>My Date-Change Requests</h2>
          {requests.map((req) => (
            <div key={req.id} className="rvr-line-row" style={{ borderBottom: '1px solid #f1f5f9', padding: '6px 0' }}>
              <span>{req.reservationCode}: {req.desiredCheckIn} → {req.desiredCheckOut} {req.note ? `(${req.note})` : ''}</span>
              <span className="rvr-tow-badge">{req.status}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
