// src/projects/rv-reservations/components/AdminFleet45Tabs.tsx — Unified 45-unit Listings, Reservations & Reviews tabs

import { useEffect, useState } from 'react'
import type { ChangeRequestRecord, FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { formatCents, TOW_CLASS_LABELS, UNIT_CLASS_LABELS } from '../services/formatters.ts'
import type { BookingStatus } from '../typesBooking.ts'
import type { BlockedDateRange, FleetUnit, UnitStatus } from '../typesFleet.ts'
import { AdminUnitEditor } from './AdminUnitEditor.tsx'

export function AdminFleet45Listings() {
  const [units, setUnits] = useState<FleetUnit[]>([])
  const [blocks, setBlocks] = useState<BlockedDateRange[]>([])
  const [statusFilter, setStatusFilter] = useState<UnitStatus | 'all'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDollars, setEditDollars] = useState('')

  useEffect(() => {
    let active = true
    const api = getApiClient()
    void Promise.all([api.listUnits({ status: 'all', limit: 200 }), api.listBlocks()]).then(([res, blk]) => {
      if (!active) return
      setUnits(res.items)
      setBlocks(blk)
    })
    return () => { active = false }
  }, [])

  const visible = statusFilter === 'all' ? units : units.filter((u) => u.status === statusFilter)

  const commitRate = async (unit: FleetUnit) => {
    const parsed = Number(editDollars)
    if (Number.isFinite(parsed) && parsed > 0) {
      const updated = await getApiClient().saveUnit({ ...unit, baseNightlyRateCents: Math.round(parsed * 100) })
      setUnits((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    }
    setEditingId(null)
  }

  const changeStatus = async (unit: FleetUnit, status: UnitStatus) => {
    const updated = await getApiClient().saveUnit({ ...unit, status })
    setUnits((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <AdminUnitEditor
        units={units}
        blocks={blocks}
        onUnitAdded={(u) => setUnits((prev) => [...prev, u])}
        onBlocksChanged={setBlocks}
      />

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
          <option value="retired">Retired</option>
        </select>
      </div>

      <div className="rvr-gantt-wrap">
        <table className="rvr-ops-table">
          <thead>
            <tr><th>ID</th><th>Nickname</th><th>Class / Tow</th><th>Sleeps / Len</th><th>Status</th><th>Base Nightly</th></tr>
          </thead>
          <tbody>
            {visible.map((u) => (
              <tr key={u.id}>
                <td><code>{u.id}</code></td>
                <td><strong>{u.nickname}</strong><br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{u.year} {u.make} {u.model}</span></td>
                <td>{UNIT_CLASS_LABELS[u.unitClass]}<br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{TOW_CLASS_LABELS[u.specs.towClass]}</span></td>
                <td>{u.specs.sleeps} / {u.specs.lengthFt} ft</td>
                <td>
                  <select className="rvr-toolbar-select" value={u.status} onChange={(e) => void changeStatus(u, e.target.value as UnitStatus)}>
                    <option value="active">active</option>
                    <option value="maintenance">maintenance</option>
                    <option value="storage">storage</option>
                    <option value="retired">retired</option>
                  </select>
                </td>
                <td>
                  {editingId === u.id ? (
                    <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                      <input className="rvr-control" type="number" min={50} style={{ width: 84, padding: '4px 6px' }} value={editDollars} onChange={(e) => setEditDollars(e.target.value)} />
                      <button type="button" className="rvr-btn-teal" onClick={() => void commitRate(u)}>Save</button>
                    </span>
                  ) : (
                    <button type="button" className="rvr-link" onClick={() => { setEditingId(u.id); setEditDollars(String(Math.round(u.baseNightlyRateCents / 100))) }}>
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
  const [requests, setRequests] = useState<ChangeRequestRecord[]>([])

  useEffect(() => {
    let active = true
    const api = getApiClient()
    void Promise.all([api.listReservations(), api.listChangeRequests()]).then(([r, reqs]) => {
      if (!active) return
      setReservations(r)
      setRequests(reqs)
    })
    return () => { active = false }
  }, [])

  const resolveReq = async (id: string, status: 'approved' | 'declined') => {
    const api = getApiClient()
    await api.resolveChangeRequest(id, status)
    const [r, reqs] = await Promise.all([api.listReservations(), api.listChangeRequests()])
    setReservations(r)
    setRequests(reqs)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {requests.length > 0 && (
        <section className="rvr-ops-panel">
          <h3 style={{ margin: '0 0 8px' }}>Guest Date-Change Requests ({requests.filter((x) => x.status === 'pending').length} pending)</h3>
          {requests.map((req) => (
            <div key={req.id} className="rvr-line-row" style={{ borderBottom: '1px solid #f1f5f9', padding: '6px 0', flexWrap: 'wrap' }}>
              <span><strong>{req.reservationCode}</strong> ({req.guestEmail}): {req.desiredCheckIn} → {req.desiredCheckOut} {req.note ? `— ${req.note}` : ''}</span>
              {req.status === 'pending' ? (
                <span style={{ display: 'inline-flex', gap: 6 }}>
                  <button type="button" className="rvr-btn-teal" onClick={() => void resolveReq(req.id, 'approved')}>Approve</button>
                  <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => void resolveReq(req.id, 'declined')}>Decline</button>
                </span>
              ) : (
                <span className="rvr-tow-badge">{req.status}</span>
              )}
            </div>
          ))}
        </section>
      )}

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
                  <td style={{ whiteSpace: 'nowrap' }}><code>{r.code}</code></td>
                  <td>{r.guestName}<br /><span style={{ fontSize: '0.78rem', color: 'var(--rvr-muted)' }}>{r.guestEmail}</span></td>
                  <td><strong>{r.unitNickname}</strong></td>
                  <td>{r.checkIn} → {r.checkOut}</td>
                  <td>{r.fulfillmentMode}</td>
                  <td>
                    <select
                      className="rvr-toolbar-select"
                      value={r.status}
                      onChange={(e) => void getApiClient().updateReservationStatus(r.id, e.target.value as BookingStatus).then((updated) =>
                        setReservations((prev) => prev.map((x) => (x.id === updated.id ? updated : x))),
                      )}
                    >
                      {['draft-hold', 'awaiting-approval', 'confirmed', 'checked-out', 'returned', 'completed', 'cancelled'].map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td>{formatCents(r.totalCents)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
