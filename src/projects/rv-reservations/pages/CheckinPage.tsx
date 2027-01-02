// src/projects/rv-reservations/pages/CheckinPage.tsx — Reactive reservation lookup & check-in

import { useState, useSyncExternalStore } from 'react'
import { getState, setCheckinCode, setReservationStatus, subscribe } from '../store.ts'

export function CheckinPage() {
  const { reservations, checkinCode } = useSyncExternalStore(subscribe, getState, getState)
  const [code, setCode] = useState(checkinCode)
  const [matchedId, setMatchedId] = useState<string | null>(() => {
    if (!checkinCode) return null
    const hit = reservations.find((r) => r.id.toLowerCase() === checkinCode.trim().toLowerCase())
    return hit?.id ?? null
  })
  const [error, setError] = useState('')

  const found = matchedId ? (reservations.find((r) => r.id === matchedId) ?? null) : null

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault()
    const target = code.trim().toLowerCase()
    setCheckinCode(code.trim().toUpperCase())
    const res = reservations.find((r) => r.id.toLowerCase() === target)
    if (res) {
      setMatchedId(res.id)
      setError('')
    } else {
      setMatchedId(null)
      setError('Reservation not found. Check the code and try again.')
    }
  }

  return (
    <div className="rvr-checkin">
      <h1>Check In</h1>
      <p className="rvr-muted">Enter your reservation code (for example, from your booking confirmation).</p>

      <form onSubmit={handleLookup} className="rvr-checkin-form">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="RES-..."
          className="rvr-input rvr-input--lg"
          style={{ textTransform: 'uppercase' }}
          aria-label="Reservation code"
          required
        />
        <button type="submit" className="rvr-btn rvr-btn--primary">Look Up</button>
      </form>

      {error && <p className="rvr-error" role="alert">{error}</p>}

      {found && (
        <div className="rvr-checkin-card">
          <h2>Reservation Found</h2>
          <div className="rvr-checkin-details">
            <p><strong>Code:</strong> <code>{found.id}</code></p>
            <p><strong>RV:</strong> {found.rvName}</p>
            <p><strong>Guest:</strong> {found.guestName}</p>
            <p><strong>Email:</strong> {found.guestEmail}</p>
            <p><strong>Check In:</strong> {found.checkIn}</p>
            <p><strong>Check Out:</strong> {found.checkOut}</p>
            <p>
              <strong>Status:</strong>{' '}
              <span className={`rvr-badge rvr-badge--${found.status}`}>{found.status}</span>
            </p>
          </div>
          {found.status === 'confirmed' && (
            <button
              type="button"
              className="rvr-btn rvr-btn--primary"
              onClick={() => setReservationStatus(found.id, 'checked-in')}
            >
              Confirm Check In
            </button>
          )}
          {found.status === 'pending' && (
            <p className="rvr-hint">This reservation is still pending confirmation by an admin.</p>
          )}
          {found.status === 'checked-in' && (
            <p className="rvr-success">✓ You have checked in. Enjoy your stay!</p>
          )}
          {found.status === 'checked-out' && (
            <p className="rvr-hint">This reservation has already been completed.</p>
          )}
          {found.status === 'cancelled' && (
            <p className="rvr-error">This reservation was cancelled.</p>
          )}
        </div>
      )}
    </div>
  )
}
