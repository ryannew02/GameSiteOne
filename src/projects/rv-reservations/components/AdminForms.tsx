// src/projects/rv-reservations/components/AdminForms.tsx — Reactive Reservations & Reviews admin panels

import { useState, useSyncExternalStore } from 'react'
import { getNightsBetween } from '../dateUtils.ts'
import {
  createReservation,
  getState,
  removeReview,
  setReservationStatus,
  subscribe,
} from '../store.ts'
import type { Reservation } from '../types.ts'

export function AdminReservationsForm() {
  const { listings, reservations } = useSyncExternalStore(subscribe, getState, getState)
  const [showForm, setShowForm] = useState(false)
  const [selectedRvId, setSelectedRvId] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [error, setError] = useState('')

  const selectedRv = listings.find((rv) => rv.id === selectedRvId)
  const nights = checkIn && checkOut ? getNightsBetween(checkIn, checkOut) : 0
  const subtotal = selectedRv && nights > 0 ? selectedRv.pricePerDay * nights : 0
  const computedTotal = subtotal > 0 ? subtotal + Math.round(subtotal * 0.1) : 0

  const handleNewReservation = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedRv) {
      setError('Please select an RV.')
      return
    }
    const fd = new FormData(e.currentTarget)
    const result = createReservation({
      rvId: selectedRv.id,
      rvName: selectedRv.name,
      guestName: String(fd.get('guestName') ?? '').trim(),
      guestEmail: String(fd.get('guestEmail') ?? '').trim(),
      guestPhone: String(fd.get('guestPhone') ?? '').trim(),
      guestCount: Number(fd.get('guestCount')),
      checkIn,
      checkOut,
      totalPrice: computedTotal,
      status: 'confirmed',
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    setSelectedRvId('')
    setCheckIn('')
    setCheckOut('')
    setShowForm(false)
  }

  return (
    <div>
      <button type="button" className="rvr-btn rvr-btn--primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancel' : '+ New Reservation'}
      </button>

      {showForm && (
        <form onSubmit={handleNewReservation} className="rvr-admin-form">
          <div className="rvr-admin-form-grid">
            <select
              name="rvId"
              value={selectedRvId}
              onChange={(e) => setSelectedRvId(e.target.value)}
              required
            >
              <option value="">Select RV</option>
              {listings.map((rv) => (
                <option key={rv.id} value={rv.id}>
                  {rv.name} (${rv.pricePerDay}/day)
                </option>
              ))}
            </select>
            <input name="guestCount" type="number" placeholder="Guests" min={1} max={selectedRv?.sleeps ?? 12} defaultValue={2} required />
            <input name="guestName" placeholder="Guest Name" required />
            <input name="guestEmail" type="email" placeholder="Email" required />
            <input name="guestPhone" placeholder="Phone" required />
            <input name="checkIn" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} required />
            <input name="checkOut" type="date" value={checkOut} min={checkIn || undefined} onChange={(e) => setCheckOut(e.target.value)} required />
          </div>
          {selectedRv && nights > 0 && (
            <p className="rvr-admin-form-preview">
              <strong>{selectedRv.name}</strong> · {nights} night{nights === 1 ? '' : 's'} · Total (incl. 10% fee): <strong>${computedTotal}</strong>
            </p>
          )}
          {error && <p className="rvr-error" role="alert">{error}</p>}
          <button type="submit" className="rvr-btn rvr-btn--primary">Create Reservation</button>
        </form>
      )}

      <div className="rvr-admin-table-wrap">
        <table className="rvr-admin-table">
          <thead>
            <tr>
              <th>Code</th><th>Guest</th><th>RV</th><th>Check In</th><th>Check Out</th>
              <th>Total</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 && (
              <tr><td colSpan={8} className="rvr-admin-empty">No reservations yet</td></tr>
            )}
            {reservations.map((r) => (
              <tr key={r.id}>
                <td><code>{r.id}</code></td>
                <td>{r.guestName}</td><td>{r.rvName}</td>
                <td>{r.checkIn}</td><td>{r.checkOut}</td>
                <td>${r.totalPrice}</td>
                <td><span className={`rvr-badge rvr-badge--${r.status}`}>{r.status}</span></td>
                <td>
                  <select
                    value={r.status}
                    onChange={(e) => setReservationStatus(r.id, e.target.value as Reservation['status'])}
                    className="rvr-select rvr-select--sm"
                    aria-label={`Status for ${r.guestName}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="checked-in">Checked In</option>
                    <option value="checked-out">Checked Out</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminReviewsForm() {
  const { reviews } = useSyncExternalStore(subscribe, getState, getState)

  return (
    <div className="rvr-admin-table-wrap">
      <table className="rvr-admin-table">
        <thead>
          <tr>
            <th>RV</th><th>User</th><th>Rating</th>
            <th>Comment</th><th>Date</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reviews.length === 0 && (
            <tr><td colSpan={6} className="rvr-admin-empty">No user reviews yet</td></tr>
          )}
          {reviews.map((r) => (
            <tr key={r.id}>
              <td><code>{r.rvId}</code></td><td>{r.userName}</td>
              <td>{'⭐'.repeat(r.rating)}</td><td>{r.comment}</td>
              <td>{r.createdAt.slice(0, 10)}</td>
              <td>
                <button type="button" className="rvr-btn rvr-btn--danger rvr-btn--sm" onClick={() => removeReview(r.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
