// src/projects/rv-reservations/components/AdminUnitEditor.tsx — Add fleet unit & manage blocked date ranges

import { useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { getTodayLocalIso } from '../dateUtils.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { addDaysIso } from '../services/availabilityService.ts'
import type { BlockedDateRange, FleetUnit, TowClass, UnitClass } from '../typesFleet.ts'

interface AdminUnitEditorProps {
  units: FleetUnit[]
  blocks: BlockedDateRange[]
  onUnitAdded: (unit: FleetUnit) => void
  onBlocksChanged: (blocks: BlockedDateRange[]) => void
}

export function AdminUnitEditor({ units, blocks, onUnitAdded, onBlocksChanged }: AdminUnitEditorProps) {
  const today = getTodayLocalIso()
  const [showAddUnit, setShowAddUnit] = useState(false)
  const [nickname, setNickname] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('2026')
  const [rateDollars, setRateDollars] = useState('145')
  const [sleeps, setSleeps] = useState('5')
  const [lengthFt, setLengthFt] = useState('24')
  const [unitClass, setUnitClass] = useState<UnitClass>('bunkhouse')
  const [towClass, setTowClass] = useState<TowClass>('half-ton')

  const [blockUnitId, setBlockUnitId] = useState(units[0]?.id ?? 'unit-001')
  const [blockStart, setBlockStart] = useState(addDaysIso(today, 3))
  const [blockEnd, setBlockEnd] = useState(addDaysIso(today, 6))
  const [blockReason, setBlockReason] = useState<BlockedDateRange['reason']>('maintenance')
  const [blockNotes, setBlockNotes] = useState('')
  const [notice, setNotice] = useState('')

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nickname.trim() || !make.trim() || !model.trim()) return
    const nextNum = units.length + 1
    const id = `unit-${String(nextNum).padStart(3, '0')}`
    const slug = `${nickname.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${nextNum}`
    const created: FleetUnit = {
      id,
      slug,
      nickname: nickname.trim(),
      make: make.trim(),
      model: model.trim(),
      year: Number(year) || 2026,
      vinPlaceholder: `TODO-VIN-${nextNum}`,
      platePlaceholder: `FL-N${nextNum}`,
      status: 'active',
      unitClass,
      baseNightlyRateCents: Math.max(5000, Math.round(Number(rateDollars) * 100)),
      minNights: towClass === 'delivery-only' ? 4 : 2,
      deliveryMinNights: towClass === 'delivery-only' ? 4 : 3,
      turnaroundBufferDays: 1,
      securityDepositCents: BUSINESS_CONFIG.fees.securityDepositCents,
      specs: {
        lengthFt: Number(lengthFt) || 24,
        widthFt: towClass === 'midsize-suv' ? 7 : 8,
        dryWeightLbs: 4200,
        gvwrLbs: 6000,
        hitchWeightLbs: 500,
        sleeps: Number(sleeps) || 5,
        slideOuts: 0,
        freshGal: 38,
        grayGal: 30,
        blackGal: 30,
        towClass,
        features: ['pet-friendly'],
      },
      media: [{ id: `${id}-m1`, url: '', caption: `${nickname} — Placeholder`, alt: nickname, isPrimary: true, placeholderGradient: 'linear-gradient(135deg, #0f766e, #0f172a)' }],
      floorPlanId: 'bunk-22',
      featured: false,
      summary: 'Added via Admin Fleet Manager.',
      includedGear: ['Fresh & sewer hoses', '30-amp cord', 'Leveling blocks'],
    }
    await getApiClient().saveUnit(created)
    onUnitAdded(created)
    setNickname('')
    setMake('')
    setModel('')
    setShowAddUnit(false)
    setNotice(`Added ${created.nickname} (${created.id}).`)
  }

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (blockEnd <= blockStart) {
      setNotice('Block end date must be after start date.')
      return
    }
    await getApiClient().addBlockedDate({
      unitId: blockUnitId,
      startDate: blockStart,
      endDate: blockEnd,
      reason: blockReason,
      notes: blockNotes.trim() || 'Admin hold',
    })
    onBlocksChanged(await getApiClient().listBlocks())
    setBlockNotes('')
    setNotice(`Blocked ${blockUnitId} from ${blockStart} to ${blockEnd}.`)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {notice && <div className="rvr-alert-ok">{notice}</div>}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="rvr-btn-teal" onClick={() => setShowAddUnit(!showAddUnit)}>
          {showAddUnit ? 'Close Add Unit' : '+ Add Fleet Unit'}
        </button>
      </div>

      {showAddUnit && (
        <form onSubmit={(e) => void handleAddUnit(e)} className="rvr-ops-panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 8 }}>
          <input className="rvr-control" placeholder="Nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} required />
          <input className="rvr-control" placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} required />
          <input className="rvr-control" placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} required />
          <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Year<input className="rvr-control" type="number" value={year} onChange={(e) => setYear(e.target.value)} required /></label>
          <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Nightly $<input className="rvr-control" type="number" value={rateDollars} onChange={(e) => setRateDollars(e.target.value)} required /></label>
          <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Sleeps<input className="rvr-control" type="number" value={sleeps} onChange={(e) => setSleeps(e.target.value)} required /></label>
          <label style={{ fontSize: '0.78rem', fontWeight: 600 }}>Length ft<input className="rvr-control" type="number" value={lengthFt} onChange={(e) => setLengthFt(e.target.value)} required /></label>
          <select className="rvr-control" value={unitClass} onChange={(e) => setUnitClass(e.target.value as UnitClass)}>
            <option value="bunkhouse">Bunkhouse</option>
            <option value="travel-trailer">Travel Trailer</option>
            <option value="hybrid">Hybrid</option>
            <option value="luxury-trailer">Luxury Collection</option>
            <option value="fifth-wheel">Fifth Wheel</option>
          </select>
          <select className="rvr-control" value={towClass} onChange={(e) => setTowClass(e.target.value as TowClass)}>
            <option value="midsize-suv">Midsize SUV</option>
            <option value="half-ton">Half-Ton</option>
            <option value="three-quarter-ton">3/4-Ton+</option>
            <option value="delivery-only">Delivery Only</option>
          </select>
          <button type="submit" className="rvr-btn-teal">Save Unit</button>
        </form>
      )}

      <details className="rvr-ops-panel" style={{ padding: 12 }}>
        <summary style={{ fontWeight: 700, cursor: 'pointer' }}>
          Blocked Dates &amp; Maintenance Holds ({blocks.length})
        </summary>
        <form onSubmit={(e) => void handleAddBlock(e)} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 8, marginTop: 10 }}>
          <select className="rvr-control" value={blockUnitId} onChange={(e) => setBlockUnitId(e.target.value)}>
            {units.map((u) => <option key={u.id} value={u.id}>{u.nickname}</option>)}
          </select>
          <input className="rvr-control" type="date" value={blockStart} onChange={(e) => setBlockStart(e.target.value)} required />
          <input className="rvr-control" type="date" value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)} required />
          <select className="rvr-control" value={blockReason} onChange={(e) => setBlockReason(e.target.value as BlockedDateRange['reason'])}>
            <option value="maintenance">Maintenance</option>
            <option value="personal-hold">Personal Hold</option>
            <option value="prep">Prep</option>
            <option value="external-ical">External iCal</option>
          </select>
          <input className="rvr-control" placeholder="Notes" value={blockNotes} onChange={(e) => setBlockNotes(e.target.value)} />
          <button type="submit" className="rvr-btn-teal">Add Block</button>
        </form>
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {blocks.map((blk) => (
            <div key={blk.id} className="rvr-line-row" style={{ fontSize: '0.84rem', borderBottom: '1px solid #f1f5f9', padding: '4px 0' }}>
              <span><strong>{blk.unitId}</strong> · {blk.startDate} → {blk.endDate} ({blk.reason}) — {blk.notes}</span>
              <button
                type="button"
                className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                onClick={() => void getApiClient().deleteBlock(blk.id).then(onBlocksChanged)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}
