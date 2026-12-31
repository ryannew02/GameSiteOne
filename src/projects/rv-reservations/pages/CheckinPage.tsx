// src/projects/rv-reservations/pages/CheckinPage.tsx — Reservation lookup + check-in

import { useState } from 'react'
import { navigate } from '../store.ts'
import { getReservations, updateReservationStatus } from '../storage.ts'

export function CheckinPage() {
  const [code, setCode] = useState('')
  const [found, setFound] = useState<ReturnType<typeof getReservations>[number] | null>(null)
  const [error, setError] = useState('')

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault()
    const reservations = getReservations()
    const res = reservations.find((r) => r.id.toLowerCase() === code.toLowerCase())
    if (res) {
      setFound(res)
      setError('')
    } else {
      setFound(null)
      setError('Reservation not found. Check the code and try again.')
    }
  }

  const handleCheckIn = () => {
    if (!found) return
    updateReservationStatus(found.id, 'checked-in')
    setFound({ ...found, status: 'checked-in' })
  }

  return (
    <div className="rvr-checkin">
      <h1>Check In</h1>
      <p className="rvr-muted">Enter your reservation code to check in.</p>

      <form onSubmit={handleLookup} className="rvr-checkin-form">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Reservation Code"
          className="rvr-input rvr-input--lg"
          style={{ textTransform: 'uppercase' }}
        />
        <button type="submit" className="rvr-btn rvr-btn--primary">Look Up</button>
      </form>

      {error && <p className="rvr-error">{error}</p>}

      {found && (
        <div className="rvr-checkin-card">
          <h2>Reservation Found</h2>
          <div className="rvr-checkin-details">
            <p><strong>RV:</strong> {found.rvName}</p>
            <p><strong>Guest:</strong> {found.guestName}</p>
            <p><strong>Email:</strong> {found.guestEmail}</p>
            <p><strong>Check In:</strong> {found.checkIn}</p>
            <p><strong>Check Out:</strong> {found.checkOut}</p>
            <p><strong>Status:</strong> <span className={`rvr-badge rvr-badge--${found.status}`}>{found.status}</span></p>
          </div>
          {found.status === 'confirmed' && (
            <button className="rvr-btn rvr-btn--primary" onClick={handleCheckIn}>
              Check In
            </button>
          )}
          {found.status === 'checked-in' && (
            <p className="rvr-success">✓ You have checked in. Enjoy your stay!</p>
          )}
        </div>
      )}
    </div>
  )
}
