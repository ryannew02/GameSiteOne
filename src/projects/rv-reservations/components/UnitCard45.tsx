// src/projects/rv-reservations/components/UnitCard45.tsx — 45-unit catalog card with compare & trip estimate

import { formatCents, formatNightlyRate, TOW_CLASS_LABELS } from '../services/formatters.ts'
import { navigate } from '../store.ts'
import type { FleetUnit } from '../typesFleet.ts'

interface UnitCard45Props {
  unit: FleetUnit
  selectedNights: number
  isCompared: boolean
  compareDisabled: boolean
  onToggleCompare: (unit: FleetUnit) => void
}

export function UnitCard45({
  unit,
  selectedNights,
  isCompared,
  compareDisabled,
  onToggleCompare,
}: UnitCard45Props) {
  const isDeliveryOnly = unit.specs.towClass === 'delivery-only'
  const estTripCents = selectedNights > 0 ? unit.baseNightlyRateCents * selectedNights : null

  return (
    <article
      style={{
        background: '#fff',
        border: `1px solid ${isCompared ? 'var(--rvr-teal-600)' : 'var(--rvr-slate-border)'}`,
        borderRadius: 12,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--rvr-shadow-card)',
      }}
    >
      <div
        className="rvr-card-media-16x10"
        style={{ background: unit.media[0]?.placeholderGradient ?? 'linear-gradient(135deg, #0f766e, #0f172a)' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <span>{unit.year} {unit.make}</span>
          {unit.luxuryCollection && (
            <span style={{ background: '#d97706', padding: '2px 8px', borderRadius: 999, fontSize: '0.72rem' }}>
              Luxury
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
          <span className={`rvr-tow-badge${isDeliveryOnly ? ' is-delivery' : ''}`}>
            {TOW_CLASS_LABELS[unit.specs.towClass]}
          </span>
          {unit.status !== 'active' && (
            <span className="rvr-alert-warn" style={{ padding: '2px 6px', fontSize: '0.72rem' }}>
              {unit.status}
            </span>
          )}
        </div>

        <div>
          <h3 style={{ margin: '2px 0', fontSize: '1.08rem' }}>{unit.nickname}</h3>
          <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.84rem' }}>{unit.model}</p>
        </div>

        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rvr-muted)' }}>
          Sleeps {unit.specs.sleeps} · {unit.specs.lengthFt} ft · {unit.specs.dryWeightLbs.toLocaleString()} lbs dry
        </p>

        <div style={{ marginTop: 'auto', paddingTop: 8, borderTop: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px 10px', marginBottom: 8 }}>
            <strong style={{ fontSize: '1.05rem', color: 'var(--rvr-navy-900)', whiteSpace: 'nowrap' }}>
              {formatNightlyRate(unit.baseNightlyRateCents)}
            </strong>
            {estTripCents !== null && (
              <span style={{ fontSize: '0.8rem', color: 'var(--rvr-teal-700)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                Est. {formatCents(estTripCents)} ({selectedNights}n)
              </span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isCompared}
                disabled={!isCompared && compareDisabled}
                onChange={() => onToggleCompare(unit)}
              />
              Compare
            </label>
            <button type="button" className="rvr-btn-teal" onClick={() => navigate('detail', unit.slug)}>
              View Trailer
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
