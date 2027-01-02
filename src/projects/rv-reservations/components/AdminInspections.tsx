// src/projects/rv-reservations/components/AdminInspections.tsx — Pre-trip & post-trip inspection checklists

import { useEffect, useState } from 'react'
import type { FleetReservationRecord } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import type { InspectionChecklistItem, InspectionRecord } from '../typesBooking.ts'

const DEFAULT_ITEMS: InspectionChecklistItem[] = [
  { id: 'ext', label: 'Exterior walls, awning & roof seals intact', passed: true, notes: '' },
  { id: 'tires', label: 'Tire tread, pressure (65 psi) & hitch/7-pin OK', passed: true, notes: '' },
  { id: 'hvac', label: 'AC, heater, fridge & water heater tested', passed: true, notes: '' },
  { id: 'tanks', label: 'Fresh/gray/black tanks flushed & propane filled', passed: true, notes: '' },
  { id: 'gear', label: 'Included hoses, cords, leveling blocks & chairs verified', passed: true, notes: '' },
]

export function AdminInspections() {
  const [reservations, setReservations] = useState<FleetReservationRecord[]>([])
  const [records, setRecords] = useState<InspectionRecord[]>([])
  const [resId, setResId] = useState('')
  const [phase, setPhase] = useState<'pre-trip' | 'post-trip'>('pre-trip')
  const [inspector, setInspector] = useState('Ops Team A')
  const [damageNotes, setDamageNotes] = useState('')
  const [items, setItems] = useState<InspectionChecklistItem[]>(DEFAULT_ITEMS)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    const api = getApiClient()
    void Promise.all([api.listReservations(), api.listInspections()]).then(([r, insp]) => {
      if (!active) return
      setReservations(r)
      setRecords(insp)
      if (r[0]) setResId(r[0].id)
    })
    return () => { active = false }
  }, [])

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, passed: !it.passed } : it)))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const target = reservations.find((r) => r.id === resId)
    if (!target) return
    const saved = await getApiClient().saveInspection({
      reservationId: target.id,
      unitId: target.unitId,
      phase,
      inspectorName: inspector.trim() || 'Ops Team',
      items,
      damageNotes: damageNotes.trim(),
    })
    setRecords((prev) => [saved, ...prev])
    setDamageNotes('')
    setNotice(`Saved ${phase} inspection for ${target.unitNickname} (${target.code}).`)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {notice && <div className="rvr-alert-ok">{notice}</div>}

      <form onSubmit={(e) => void handleSave(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0 }}>Log Pre-Trip / Post-Trip Inspection</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
          <select className="rvr-control" value={resId} onChange={(e) => setResId(e.target.value)} required>
            {reservations.map((r) => <option key={r.id} value={r.id}>{r.code} — {r.unitNickname}</option>)}
          </select>
          <select className="rvr-control" value={phase} onChange={(e) => setPhase(e.target.value as 'pre-trip' | 'post-trip')}>
            <option value="pre-trip">Pre-Trip Check-Out</option>
            <option value="post-trip">Post-Trip Return</option>
          </select>
          <input className="rvr-control" placeholder="Inspector name" value={inspector} onChange={(e) => setInspector(e.target.value)} required />
        </div>

        <fieldset style={{ border: '1px solid var(--rvr-slate-border)', borderRadius: 8, padding: 10, margin: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <legend style={{ fontWeight: 700, padding: '0 6px' }}>Checklist (uncheck any failed item)</legend>
          {items.map((item) => (
            <label key={item.id} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.9rem' }}>
              <input type="checkbox" checked={item.passed} onChange={() => toggleItem(item.id)} />
              {item.label}
            </label>
          ))}
        </fieldset>

        <textarea
          className="rvr-control"
          rows={3}
          placeholder="Damage notes, missing gear, or follow-up maintenance..."
          value={damageNotes}
          onChange={(e) => setDamageNotes(e.target.value)}
        />
        <button type="submit" className="rvr-btn-teal" style={{ alignSelf: 'flex-start' }}>Save Inspection Record</button>
      </form>

      <section className="rvr-ops-panel">
        <h3 style={{ margin: '0 0 8px' }}>Completed Inspections ({records.length})</h3>
        {records.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>No inspection records saved yet.</p>
        ) : (
          records.map((rec) => {
            const passed = rec.items.filter((i) => i.passed).length
            return (
              <div key={rec.id} style={{ borderBottom: '1px solid #f1f5f9', padding: '8px 0', fontSize: '0.88rem' }}>
                <strong>{rec.unitId}</strong> · <span className="rvr-tow-badge">{rec.phase}</span> · {passed}/{rec.items.length} passed · {rec.inspectorName}
                {rec.damageNotes && (
                  <p style={{ margin: '4px 0 0', color: passed < rec.items.length ? 'var(--rvr-danger)' : 'var(--rvr-muted)' }}>
                    Notes: {rec.damageNotes}
                  </p>
                )}
              </div>
            )
          })
        )}
      </section>
    </div>
  )
}
