// src/projects/rv-reservations/components/AdminForms.tsx — CRUD forms for listings & reservations

import { useState } from 'react'
import { RV_LISTINGS } from '../data.ts'
import { getReservations, addReservation, updateReservationStatus, getReviews, deleteReview } from '../storage.ts'
import type { Reservation } from '../types.ts'

interface AdminFormsProps {
  onNotify: () => void
}

export function AdminListingsForm({ onNotify }: AdminFormsProps) {
  return (
    <div className="rvr-admin-table-wrap">
      <table className="rvr-admin-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Make/Model</th>
            <th>Price/Day</th>
            <th>Sleeps</th>
            <th>Sqft</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {RV_LISTINGS.map((rv) => (
            <tr key={rv.id}>
              <td><code>{rv.id}</code></td>
              <td>{rv.name}</td>
              <td>{rv.make} {rv.model}</td>
              <td>${rv.pricePerDay}</td>
              <td>{rv.sleeps}</td>
              <td>{rv.sqft}</td>
              <td>{rv.rating} ({rv.reviewCount})</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function AdminReservationsForm({ onNotify }: AdminFormsProps) {
  const [showForm, setShowForm] = useState(false)
  const reservations = getReservations()

  const handleStatusChange = (id: string, status: Reservation['status']) => {
    updateReservationStatus(id, status)
    onNotify()
  }

  const handleNewReservation = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const newRes: Reservation = {
      id: `res-${Date.now()}`,
      rvId: fd.get('rvId') as string,
      rvName: fd.get('rvName') as string,
      guestName: fd.get('guestName') as string,
      guestEmail: fd.get('guestEmail') as string,
      guestPhone: fd.get('guestPhone') as string,
      guestCount: Number(fd.get('guestCount')),
      checkIn: fd.get('checkIn') as string,
      checkOut: fd.get('checkOut') as string,
      totalPrice: Number(fd.get('totalPrice')),
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    addReservation(newRes)
    setShowForm(false)
    onNotify()
  }

  return (
    <div>
      <button className="rvr-btn rvr-btn--primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancel' : '+ New Reservation'}
      </button>

      {showForm && (
        <form onSubmit={handleNewReservation} className="rvr-admin-form">
          <div className="rvr-admin-form-grid">
            <select name="rvId" required>
              <option value="">Select RV</option>
              {RV_LISTINGS.map((rv) => (
                <option key={rv.id} value={rv.id}>{rv.name}</option>
              ))}
            </select>
            <input name="rvName" placeholder="RV Name" required />
            <input name="guestName" placeholder="Guest Name" required />
            <input name="guestEmail" type="email" placeholder="Email" required />
            <input name="guestPhone" placeholder="Phone" required />
            <input name="guestCount" type="number" placeholder="Guests" min={1} required />
            <input name="checkIn" type="date" required />
            <input name="checkOut" type="date" required />
            <input name="totalPrice" type="number" placeholder="Total Price" min={0} required />
          </div>
          <button type="submit" className="rvr-btn rvr-btn--primary">Create Reservation</button>
        </form>
      )}

      <div className="rvr-admin-table-wrap">
        <table className="rvr-admin-table">
          <thead>
            <tr>
              <th>Guest</th><th>RV</th><th>Check In</th><th>Check Out</th>
              <th>Total</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reservations.length === 0 && (
              <tr><td colSpan={7} className="rvr-admin-empty">No reservations yet</td></tr>
            )}
            {reservations.map((r) => (
              <tr key={r.id}>
                <td>{r.guestName}</td><td>{r.rvName}</td>
                <td>{r.checkIn}</td><td>{r.checkOut}</td>
                <td>${r.totalPrice}</td>
                <td><span className={`rvr-badge rvr-badge--${r.status}`}>{r.status}</span></td>
                <td>
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r.id, e.target.value as Reservation['status'])}
                    className="rvr-select rvr-select--sm"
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

export function AdminReviewsForm({ onNotify }: AdminFormsProps) {
  const reviews = getReviews()

  const handleDelete = (id: string) => {
    deleteReview(id)
    onNotify()
  }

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
            <tr><td colSpan={6} className="rvr-admin-empty">No reviews yet</td></tr>
          )}
          {reviews.map((r) => (
            <tr key={r.id}>
              <td>{r.rvId}</td><td>{r.userName}</td>
              <td>{'⭐'.repeat(r.rating)}</td><td>{r.comment}</td>
              <td>{r.createdAt}</td>
              <td>
                <button className="rvr-btn rvr-btn--danger rvr-btn--sm" onClick={() => handleDelete(r.id)}>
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
