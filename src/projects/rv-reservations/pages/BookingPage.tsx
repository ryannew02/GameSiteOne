// src/projects/rv-reservations/pages/BookingPage.tsx — 3-step booking wizard

import { useState } from 'react'
import { getRV, navigate, getState } from '../store.ts'
import { addReservation } from '../storage.ts'
import { DatePicker } from '../components/DatePicker.tsx'

export function BookingPage() {
  const rv = getRV()
  const [step, setStep] = useState(getState().bookingStep || 1)
  const [dates, setDates] = useState({ checkIn: '', checkOut: '' })
  const [guests, setGuests] = useState(2)
  const [guestInfo, setGuestInfo] = useState({
    name: '', email: '', phone: '',
  })
  const [confirmed, setConfirmed] = useState(false)

  if (!rv) return <div className="rvr-empty">RV not found</div>

  const nights = dates.checkIn && dates.checkOut
    ? Math.max(1, Math.ceil(
        (new Date(dates.checkOut).getTime() - new Date(dates.checkIn).getTime()) / 86400000
      ))
    : 0
  const subtotal = nights * rv.pricePerDay
  const fee = Math.round(subtotal * 0.1)
  const total = subtotal + fee

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    const res = {
      id: `res-${Date.now()}`,
      rvId: rv.id, rvName: rv.name,
      guestName: guestInfo.name,
      guestEmail: guestInfo.email,
      guestPhone: guestInfo.phone,
      guestCount: guests, checkIn: dates.checkIn,
      checkOut: dates.checkOut, totalPrice: total,
      status: 'confirmed' as const,
      createdAt: new Date().toISOString(),
    }
    addReservation(res)
    setConfirmed(true)
  }

  if (confirmed) {
    return (
      <div className="rvr-booking rvr-booking--confirmed">
        <div className="rvr-booking-card">
          <div className="rvr-booking-check">✓</div>
          <h2>Booking Confirmed!</h2>
          <p>Reservation for <strong>{rv.name}</strong> confirmed.</p>
          <div className="rvr-booking-summary">
            <p><strong>Dates:</strong> {dates.checkIn} → {dates.checkOut} ({nights} nights)</p>
            <p><strong>Guests:</strong> {guests}</p>
            <p><strong>Total:</strong> ${total}</p>
          </div>
          <button className="rvr-btn rvr-btn--primary" onClick={() => navigate('home')}>
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="rvr-booking">
      <button className="rvr-link" onClick={() => navigate('detail', rv.id)}>
        ← Back to {rv.name}
      </button>
      <div className="rvr-booking-card">
        <div className="rvr-booking-steps">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`rvr-booking-step${s <= step ? ' rvr-booking-step--active' : ''}`}>
              <span className="rvr-booking-step-num">{s}</span>
              <span className="rvr-booking-step-label">
                {s === 1 ? 'Dates' : s === 2 ? 'Details' : 'Confirm'}
              </span>
            </div>
          ))}
        </div>

        {step === 1 && (
          <div>
            <h2>Select Your Dates</h2>
            <DatePicker value={dates} onChange={setDates} />
            <div className="rvr-form-group">
              <label>Number of Guests</label>
              <input type="number" min={1} max={rv.sleeps}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))} />
            </div>
            <button className="rvr-btn rvr-btn--primary"
              disabled={!dates.checkIn || !dates.checkOut}
              onClick={() => setStep(2)}>Continue →</button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={() => setStep(3)} className="rvr-form">
            <h2>Your Details</h2>
            <div className="rvr-form-group">
              <label>Full Name</label>
              <input type="text" required value={guestInfo.name}
                onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })} />
            </div>
            <div className="rvr-form-group">
              <label>Email</label>
              <input type="email" required value={guestInfo.email}
                onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })} />
            </div>
            <div className="rvr-form-group">
              <label>Phone</label>
              <input type="tel" required value={guestInfo.phone}
                onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })} />
            </div>
            <div className="rvr-booking-actions">
              <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => setStep(1)}>← Back</button>
              <button type="submit" className="rvr-btn rvr-btn--primary">Review Booking →</button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div>
            <h2>Review & Confirm</h2>
            <div className="rvr-booking-summary">
              <h3>{rv.name}</h3>
              <p><strong>Dates:</strong> {dates.checkIn} → {dates.checkOut} ({nights} nights)</p>
              <p><strong>Guests:</strong> {guests}</p>
              <p><strong>Guest:</strong> {guestInfo.name} ({guestInfo.email})</p>
              <hr />
              <div className="rvr-booking-pricing">
                <div><span>${rv.pricePerDay} × {nights} nights</span><span>${subtotal}</span></div>
                <div><span>Service Fee (10%)</span><span>${fee}</span></div>
                <div className="rvr-booking-total"><strong>Total</strong><strong>${total}</strong></div>
              </div>
            </div>
            <div className="rvr-booking-actions">
              <button className="rvr-btn rvr-btn--ghost" onClick={() => setStep(2)}>← Back</button>
              <button className="rvr-btn rvr-btn--primary" onClick={handleConfirm}>Confirm Booking</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
