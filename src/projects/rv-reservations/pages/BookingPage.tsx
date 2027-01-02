// src/projects/rv-reservations/pages/BookingPage.tsx — Validated 3-step booking wizard with confirmation code

import { useState, useSyncExternalStore } from 'react'
import { findConflictingReservation, getNightsBetween } from '../dateUtils.ts'
import {
  createReservation,
  getRV,
  getState,
  navigate,
  setCheckinCode,
  subscribe,
} from '../store.ts'
import { DatePicker } from '../components/DatePicker.tsx'
import type { Reservation } from '../types.ts'

export function BookingPage() {
  const { bookingStep, reservations, user } = useSyncExternalStore(subscribe, getState, getState)
  const rv = getRV()
  const [step, setStep] = useState(bookingStep || 1)
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' })
  const [guests, setGuests] = useState(2)
  const [guestInfo, setGuestInfo] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
  })
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState<Reservation | null>(null)
  const [copied, setCopied] = useState(false)

  if (!rv) {
    return (
      <div className="rvr-empty">
        <p>RV not found.</p>
        <button type="button" className="rvr-btn rvr-btn--outline" onClick={() => navigate('search')}>
          Browse RVs
        </button>
      </div>
    )
  }

  const nights = dates.checkIn && dates.checkOut ? getNightsBetween(dates.checkIn, dates.checkOut) : 0
  const subtotal = nights > 0 ? nights * rv.pricePerDay : 0
  const fee = Math.round(subtotal * 0.1)
  const total = subtotal + fee

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault()
    if (!dates.checkIn || !dates.checkOut || nights <= 0) {
      setError('Please pick a check-out date after check-in.')
      return
    }
    if (guests < 1 || guests > rv.sleeps) {
      setError(`Guest count must be between 1 and ${rv.sleeps}.`)
      return
    }
    const conflict = findConflictingReservation(reservations, rv.id, dates.checkIn, dates.checkOut)
    if (conflict) {
      setError(`Those dates overlap an existing booking (${conflict.checkIn} to ${conflict.checkOut}).`)
      return
    }
    setError('')
    setStep(2)
  }

  const handleStep2 = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setStep(3)
  }

  const handleConfirm = () => {
    const result = createReservation({
      rvId: rv.id,
      rvName: rv.name,
      guestName: guestInfo.name.trim(),
      guestEmail: guestInfo.email.trim(),
      guestPhone: guestInfo.phone.trim(),
      guestCount: guests,
      checkIn: dates.checkIn,
      checkOut: dates.checkOut,
      totalPrice: total,
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    setConfirmation(result.reservation)
  }

  if (confirmation) {
    const copyCode = async () => {
      try {
        await navigator.clipboard.writeText(confirmation.id)
        setCopied(true)
      } catch {
        setCopied(false)
      }
    }
    return (
      <div className="rvr-booking rvr-booking--confirmed">
        <div className="rvr-booking-card">
          <div className="rvr-booking-check" aria-hidden="true">✓</div>
          <h2>Booking Confirmed!</h2>
          <p>Reservation for <strong>{rv.name}</strong> is locked in.</p>
          <div className="rvr-code-box">
            <code>{confirmation.id}</code>
            <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => void copyCode()}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="rvr-hint">Save this code — you&apos;ll need it on the Check In page.</p>
          <div className="rvr-booking-summary">
            <p><strong>Dates:</strong> {confirmation.checkIn} → {confirmation.checkOut} ({nights} night{nights === 1 ? '' : 's'})</p>
            <p><strong>Guests:</strong> {confirmation.guestCount}</p>
            <p><strong>Total:</strong> ${confirmation.totalPrice}</p>
          </div>
          <div className="rvr-booking-actions">
            <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => navigate('home')}>
              Back to Home
            </button>
            <button
              type="button"
              className="rvr-btn rvr-btn--primary"
              onClick={() => {
                setCheckinCode(confirmation.id)
                navigate('checkin')
              }}
            >
              Go to Check In →
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rvr-booking">
      <button type="button" className="rvr-link" onClick={() => navigate('detail', rv.id)}>
        ← Back to {rv.name}
      </button>
      <div className="rvr-booking-card">
        <div className="rvr-booking-steps">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`rvr-booking-step${s <= step ? ' rvr-booking-step--active' : ''}`}>
              <span className="rvr-booking-step-num">{s}</span>
              <span className="rvr-booking-step-label">{s === 1 ? 'Dates' : s === 2 ? 'Details' : 'Confirm'}</span>
            </div>
          ))}
        </div>

        {step === 1 && (
          <form onSubmit={handleStep1}>
            <h2>Select Your Dates</h2>
            <DatePicker value={dates} onChange={(d) => { setDates(d); setError('') }} />
            <div className="rvr-form-group">
              <label htmlFor="rvr-guest-count">Number of Guests (max {rv.sleeps})</label>
              <input
                id="rvr-guest-count"
                type="number"
                min={1}
                max={rv.sleeps}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                required
              />
            </div>
            {error && <p className="rvr-error" role="alert">{error}</p>}
            <button type="submit" className="rvr-btn rvr-btn--primary" disabled={!dates.checkIn || !dates.checkOut || nights <= 0}>
              Continue →
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleStep2} className="rvr-form">
            <h2>Your Details</h2>
            <div className="rvr-form-group">
              <label htmlFor="rvr-guest-name">Full Name</label>
              <input id="rvr-guest-name" type="text" required value={guestInfo.name} onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })} />
            </div>
            <div className="rvr-form-group">
              <label htmlFor="rvr-guest-email">Email</label>
              <input id="rvr-guest-email" type="email" required value={guestInfo.email} onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })} />
            </div>
            <div className="rvr-form-group">
              <label htmlFor="rvr-guest-phone">Phone</label>
              <input id="rvr-guest-phone" type="tel" required value={guestInfo.phone} onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })} />
            </div>
            <div className="rvr-booking-actions">
              <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => setStep(1)}>← Back</button>
              <button type="submit" className="rvr-btn rvr-btn--primary">Review Booking →</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div>
            <h2>Review &amp; Confirm</h2>
            <div className="rvr-booking-summary">
              <h3>{rv.name}</h3>
              <p><strong>Dates:</strong> {dates.checkIn} → {dates.checkOut} ({nights} night{nights === 1 ? '' : 's'})</p>
              <p><strong>Guests:</strong> {guests}</p>
              <p><strong>Guest:</strong> {guestInfo.name} ({guestInfo.email})</p>
              <hr />
              <div className="rvr-booking-pricing">
                <div><span>${rv.pricePerDay} × {nights} night{nights === 1 ? '' : 's'}</span><span>${subtotal}</span></div>
                <div><span>Service Fee (10%)</span><span>${fee}</span></div>
                <div className="rvr-booking-total"><strong>Total</strong><strong>${total}</strong></div>
              </div>
            </div>
            {error && <p className="rvr-error" role="alert">{error}</p>}
            <div className="rvr-booking-actions">
              <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => setStep(2)}>← Back</button>
              <button type="button" className="rvr-btn rvr-btn--primary" onClick={handleConfirm}>Confirm Booking</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
