// src/projects/rv-reservations/components/UnitCard45.tsx — Photo-first warm fleet card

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
  const primary = unit.media[0]

  return (
    <article
      className="rvr-story-card"
      style={{
        borderColor: isCompared ? 'var(--rvr-pine-600)' : 'var(--rvr-cedar-border)',
        borderRadius: 14,
      }}
    >
      <div
        className="rvr-card-media-16x10"
        style={{ background: primary?.placeholderGradient ?? 'linear-gradient(135deg, #2d4a34, #231f1a)' }}
      >
        {primary?.url && (
          <img src={primary.url} alt={primary.alt} loading="lazy" />
        )}
        <div className="rvr-media-scrim">
          <span>{unit.year} {unit.make}</span>
          {unit.luxuryCollection && (
            <span style={{ background: 'var(--rvr-amber-600)', color: '#fffdf9', padding: '2px 9px', borderRadius: 999, fontSize: '0.72rem' }}>
              Luxury
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
          <span className={`rvr-tow-badge${isDeliveryOnly ? ' is-delivery' : ''}`}>
            {TOW_CLASS_LABELS[unit.specs.towClass]}
          </span>
          {unit.status !== 'active' && (
            <span className="rvr-alert-warn" style={{ padding: '2px 7px', fontSize: '0.72rem' }}>
              {unit.status}
            </span>
          )}
        </div>

        <div>
          <h3 className="rvr-display-heading" style={{ margin: '2px 0', fontSize: '1.16rem' }}>
            {unit.nickname}
          </h3>
          <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.84rem' }}>{unit.model}</p>
        </div>

        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rvr-muted)' }}>
          Sleeps {unit.specs.sleeps} · {unit.specs.lengthFt} ft · {unit.specs.dryWeightLbs.toLocaleString()} lbs dry
        </p>

        <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--rvr-linen-100)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px 10px', marginBottom: 10 }}>
            <strong style={{ fontSize: '1.08rem', color: 'var(--rvr-bark-900)', whiteSpace: 'nowrap' }}>
              {formatNightlyRate(unit.baseNightlyRateCents)}
            </strong>
            {estTripCents !== null && (
              <span style={{ fontSize: '0.8rem', color: 'var(--rvr-pine-700)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                Est. {formatCents(estTripCents)} ({selectedNights}n)
              </span>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: 'var(--rvr-muted)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isCompared}
                disabled={!isCompared && compareDisabled}
                onChange={() => onToggleCompare(unit)}
              />
              Compare
            </label>
            <button type="button" className="rvr-btn-teal" style={{ padding: '8px 14px', fontSize: '0.85rem' }} onClick={() => navigate('detail', unit.slug)}>
              View Trailer
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
