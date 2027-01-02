// src/projects/rv-reservations/components/AdminFleet45Tabs.tsx — Unified 45-unit Listings, Reservations & Reviews tabs

import { useEffect, useState } from 'react'
import type { SeedReviewItem } from '../data/contentSeed.ts'
import type { FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { formatCents, TOW_CLASS_LABELS, UNIT_CLASS_LABELS } from '../services/formatters.ts'
import type { FleetUnit, UnitStatus } from '../typesFleet.ts'

export function AdminFleet45Listings() {
  const [units, setUnits] = useState<FleetUnit[]>([])
  const [statusFilter, setStatusFilter] = useState<UnitStatus | 'all'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDollars, setEditDollars] = useState('')

  useEffect(() => {
    let active = true
    void getApiClient().listUnits({ status: 'all', limit: 100 }).then((res) => {
      if (active) setUnits(res.items)
    })
    return () => { active = false }
  }, [])

  const visible = statusFilter === 'all' ? units : units.filter((u) => u.status === statusFilter)

  const commitRate = async (unit: FleetUnit) => {
    const parsed = Number(editDollars)
    if (Number.isFinite(parsed) && parsed > 0) {
      const updated = await getApiClient().saveUnit({
        ...unit,
        baseNightlyRateCents: Math.round(parsed * 100),
      })
      setUnits((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    }
    setEditingId(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <strong>{visible.length} of {units.length} fleet units</strong>
        <select
          className="rvr-toolbar-select"
          aria-label="Filter listings by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as UnitStatus | 'all')}
        >
          <option value="all">All Statuses ({units.length})</option>
          <option value="active">Active</option>
          <option value="maintenance">Maintenance</option>
          <option value="storage">Storage</option>
        </select>
      </div>

      <div className="rvr-gantt-wrap">
        <table className="rvr-ops-table">
          <thead>
            <tr><th>ID</th><th>Nickname</th><th>Class / Tow</th><th>Sleeps / Length</th><th>Status</th><th>Base Nightly</th></tr>
          </thead>
          <tbody>
            {visible.map((u) => (
              <tr key={u.id}>
                <td><code>{u.id}</code></td>
                <td><strong>{u.nickname}</strong><br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{u.year} {u.make} {u.model}</span></td>
                <td>{UNIT_CLASS_LABELS[u.unitClass]}<br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{TOW_CLASS_LABELS[u.specs.towClass]}</span></td>
                <td>{u.specs.sleeps} / {u.specs.lengthFt} ft</td>
                <td><span className="rvr-tow-badge">{u.status}</span></td>
                <td>
                  {editingId === u.id ? (
                    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                      <input
                        className="rvr-control"
                        type="number"
                        min={50}
                        style={{ width: 84, padding: '4px 6px' }}
                        value={editDollars}
                        onChange={(e) => setEditDollars(e.target.value)}
                      />
                      <button type="button" className="rvr-btn-teal" onClick={() => void commitRate(u)}>Save</button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="rvr-link"
                      onClick={() => {
                        setEditingId(u.id)
                        setEditDollars(String(Math.round(u.baseNightlyRateCents / 100)))
                      }}
                    >
                      {formatCents(u.baseNightlyRateCents)}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function AdminFleet45Reservations() {
  const [reservations, setReservations] = useState<FleetReservationRecord[]>([])

  useEffect(() => {
    let active = true
    void getApiClient().listReservations().then((list) => {
      if (active) setReservations(list)
    })
    return () => { active = false }
  }, [])

  return (
    <div className="rvr-gantt-wrap">
      <table className="rvr-ops-table">
        <thead>
          <tr><th>Code</th><th>Guest</th><th>Trailer</th><th>Dates</th><th>Mode</th><th>Status</th><th>Total</th></tr>
        </thead>
        <tbody>
          {reservations.length === 0 ? (
            <tr><td colSpan={7}>No reservations yet.</td></tr>
          ) : (
            reservations.map((r) => (
              <tr key={r.id}>
                <td><code>{r.code}</code></td>
                <td>{r.guestName}<br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{r.guestEmail}</span></td>
                <td><strong>{r.unitNickname}</strong></td>
                <td>{r.checkIn} → {r.checkOut}</td>
                <td>{r.fulfillmentMode}</td>
                <td><span className="rvr-tow-badge">{r.status}</span></td>
                <td>{formatCents(r.totalCents)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export function AdminFleet45Reviews() {
  const [reviews, setReviews] = useState<SeedReviewItem[]>([])

  useEffect(() => {
    let active = true
    void getApiClient().listReviews().then((list) => {
      if (active) setReviews(list)
    })
    return () => { active = false }
  }, [])

  return (
    <div className="rvr-gantt-wrap">
      <table className="rvr-ops-table">
        <thead>
          <tr><th>Author</th><th>Trailer</th><th>Rating</th><th>Source</th><th>Date</th><th>Comment</th></tr>
        </thead>
        <tbody>
          {reviews.length === 0 ? (
            <tr><td colSpan={6}>No reviews yet.</td></tr>
          ) : (
            reviews.map((rev) => (
              <tr key={rev.id}>
                <td><strong>{rev.author}</strong></td>
                <td>{rev.unitSlug}</td>
                <td>{'★'.repeat(rev.rating)}</td>
                <td><span className="rvr-tow-badge">{rev.source}</span></td>
                <td>{rev.tripDate}</td>
                <td>{rev.comment}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
