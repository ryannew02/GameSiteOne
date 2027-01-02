// src/projects/rv-reservations/components/AdminGanttCalendar.tsx — 45-unit availability Gantt matrix

import { useEffect, useMemo, useState } from 'react'
import { getTodayLocalIso } from '../dateUtils.ts'
import type { AdminCalendarResponse } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { addDaysIso } from '../services/availabilityService.ts'
import type { TowClass, UnitStatus } from '../typesFleet.ts'

export function AdminGanttCalendar() {
  const [data, setData] = useState<AdminCalendarResponse | null>(null)
  const [startOffsetDays, setStartOffsetDays] = useState(0)
  const [horizon, setHorizon] = useState<14 | 30>(14)
  const [statusFilter, setStatusFilter] = useState<UnitStatus | 'all'>('all')
  const [towFilter, setTowFilter] = useState<TowClass | 'all'>('all')
  const [selectedNote, setSelectedNote] = useState('')

  useEffect(() => {
    let active = true
    void getApiClient().getAdminCalendar().then((cal) => {
      if (active) setData(cal)
    })
    return () => { active = false }
  }, [])

  const dates = useMemo(() => {
    const base = addDaysIso(getTodayLocalIso(), startOffsetDays)
    return Array.from({ length: horizon }, (_, i) => addDaysIso(base, i))
  }, [startOffsetDays, horizon])

  const filteredUnits = useMemo(() => {
    if (!data) return []
    return data.units.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false
      if (towFilter !== 'all' && u.specs.towClass !== towFilter) return false
      return true
    })
  }, [data, statusFilter, towFilter])

  if (!data) return <p>Loading 45-unit availability matrix…</p>

  const getCell = (unitId: string, day: string, bufferDays: number) => {
    const blk = data.blocks.find((b) => b.unitId === unitId && day >= b.startDate && day < b.endDate)
    if (blk) return { cls: 'rvr-gantt-maintenance', label: 'M', note: `${blk.reason}: ${blk.notes}` }

    const res = data.reservations.find(
      (r) => r.unitId === unitId && r.status !== 'cancelled' && r.status !== 'completed' && r.status !== 'returned' && day >= r.checkIn && day < r.checkOut,
    )
    if (res) {
      const cls =
        res.status === 'checked-out' ? 'rvr-gantt-checked-out'
          : res.status === 'draft-hold' ? 'rvr-gantt-hold'
            : 'rvr-gantt-confirmed'
      const code = res.status === 'checked-out' ? 'O' : res.status === 'draft-hold' ? 'H' : 'C'
      return { cls, label: code, note: `${res.code} · ${res.guestName} (${res.status}) ${res.checkIn}→${res.checkOut}` }
    }

    const prep = data.reservations.find(
      (r) =>
        r.unitId === unitId &&
        r.status !== 'cancelled' &&
        day >= r.checkOut &&
        day < addDaysIso(r.checkOut, bufferDays),
    )
    if (prep) return { cls: 'rvr-gantt-prep', label: 'P', note: `Prep turnaround buffer after ${prep.code}` }

    return { cls: '', label: '', note: '' }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setStartOffsetDays((d) => d - 7)}>← Prev Week</button>
          <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setStartOffsetDays(0)}>Today</button>
          <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setStartOffsetDays((d) => d + 7)}>Next Week →</button>
          <select className="rvr-toolbar-select" value={horizon} onChange={(e) => setHorizon(Number(e.target.value) as 14 | 30)}>
            <option value={14}>14 Days</option>
            <option value={30}>30 Days</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <select className="rvr-toolbar-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as UnitStatus | 'all')}>
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="maintenance">Maintenance</option>
            <option value="storage">Storage</option>
          </select>
          <select className="rvr-toolbar-select" value={towFilter} onChange={(e) => setTowFilter(e.target.value as TowClass | 'all')}>
            <option value="all">All Tow Classes</option>
            <option value="midsize-suv">Midsize SUV</option>
            <option value="half-ton">Half-Ton</option>
            <option value="three-quarter-ton">3/4-Ton+</option>
            <option value="delivery-only">Delivery Only</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.78rem' }}>
        <span className="rvr-gantt-confirmed" style={{ padding: '2px 8px', borderRadius: 4 }}>C = Confirmed</span>
        <span className="rvr-gantt-checked-out" style={{ padding: '2px 8px', borderRadius: 4 }}>O = Checked Out</span>
        <span className="rvr-gantt-hold" style={{ padding: '2px 8px', borderRadius: 4 }}>H = Draft Hold</span>
        <span className="rvr-gantt-prep" style={{ padding: '2px 8px', borderRadius: 4 }}>P = Prep Buffer</span>
        <span className="rvr-gantt-maintenance" style={{ padding: '2px 8px', borderRadius: 4 }}>M = Maintenance</span>
      </div>

      {selectedNote && <div className="rvr-alert-ok">{selectedNote}</div>}

      <div className="rvr-gantt-wrap">
        <table className="rvr-gantt-table">
          <thead>
            <tr>
              <th className="rvr-gantt-unit">Unit ({filteredUnits.length})</th>
              {dates.map((d) => <th key={d}>{d.slice(5)}</th>)}
            </tr>
          </thead>
          <tbody>
            {filteredUnits.map((unit) => (
              <tr key={unit.id}>
                <td className="rvr-gantt-unit">{unit.nickname}</td>
                {dates.map((d) => {
                  const cell = getCell(unit.id, d, unit.turnaroundBufferDays)
                  return (
                    <td
                      key={d}
                      className={cell.cls}
                      title={cell.note || 'Available'}
                      style={{ cursor: cell.note ? 'pointer' : 'default' }}
                      onClick={() => cell.note && setSelectedNote(`${unit.nickname} (${d}): ${cell.note}`)}
                    >
                      {cell.label}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
