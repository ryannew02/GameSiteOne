// src/projects/rv-reservations/components/AdminBulkRates.tsx — Bulk class rate multiplier & min-night editor

import { useState } from 'react'
import { getApiClient } from '../services/apiFactory.ts'
import { UNIT_CLASS_LABELS } from '../services/formatters.ts'
import type { UnitClass } from '../typesFleet.ts'

const CLASSES: UnitClass[] = [
  'travel-trailer',
  'hybrid',
  'bunkhouse',
  'luxury-trailer',
  'fifth-wheel',
  'motorhome',
]

export function AdminBulkRates() {
  const [unitClass, setUnitClass] = useState<UnitClass>('bunkhouse')
  const [multiplier, setMultiplier] = useState('1.10')
  const [minNights, setMinNights] = useState('3')
  const [resultMsg, setResultMsg] = useState('')

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    const mult = Number(multiplier)
    const min = Number(minNights)
    if (!Number.isFinite(mult) || mult <= 0 || mult > 5) {
      setResultMsg('Enter a valid multiplier between 0.1 and 5.0.')
      return
    }
    const updatedCount = await getApiClient().bulkUpdateRates({
      unitClass,
      multiplier: mult,
      minNightsOverride: Number.isInteger(min) && min > 0 ? min : undefined,
    })
    setResultMsg(`Updated ${updatedCount} ${UNIT_CLASS_LABELS[unitClass]} units (×${mult}, min ${min} nights).`)
  }

  return (
    <form onSubmit={(e) => void handleApply(e)} className="rvr-ops-panel" style={{ maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: 0 }}>Bulk Seasonal Rate &amp; Min-Night Editor</h2>
      <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--rvr-muted)' }}>
        Update nightly base rates and minimum stays across an entire trailer class at once (persisted in mock fleet storage).
      </p>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="br-class">Unit Class</label>
        <select id="br-class" value={unitClass} onChange={(e) => setUnitClass(e.target.value as UnitClass)}>
          {CLASSES.map((c) => <option key={c} value={c}>{UNIT_CLASS_LABELS[c]}</option>)}
        </select>
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="br-mult">Rate Multiplier (e.g. 1.15 for +15% peak)</label>
        <input id="br-mult" type="number" step="0.01" min="0.5" max="3" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} />
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="br-min">Minimum Nights Override</label>
        <input id="br-min" type="number" min="1" max="30" value={minNights} onChange={(e) => setMinNights(e.target.value)} />
      </div>

      {resultMsg && <div className="rvr-alert-ok">{resultMsg}</div>}
      <button type="submit" className="rvr-btn-teal">Apply Bulk Update</button>
    </form>
  )
}
