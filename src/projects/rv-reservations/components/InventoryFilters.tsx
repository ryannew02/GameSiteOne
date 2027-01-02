// src/projects/rv-reservations/components/InventoryFilters.tsx — Sidebar filters for 45-unit catalog

import { FEATURE_LABELS } from '../services/formatters.ts'
import type { TowClass, UnitFeature, UnitFilterQuery } from '../typesFleet.ts'

const FILTER_FEATURES: UnitFeature[] = [
  'bunkhouse',
  'outdoor-kitchen',
  'slide-out',
  'off-road',
  'hybrid',
  'pet-friendly',
]

interface InventoryFiltersProps {
  query: UnitFilterQuery
  onChange: (patch: Partial<UnitFilterQuery>) => void
  onReset: () => void
}

export function InventoryFilters({ query, onChange, onReset }: InventoryFiltersProps) {
  const activeFeatures = query.features ?? []

  const toggleFeature = (feat: UnitFeature) => {
    const next = activeFeatures.includes(feat)
      ? activeFeatures.filter((f) => f !== feat)
      : [...activeFeatures, feat]
    onChange({ features: next, page: 1 })
  }

  return (
    <aside
      aria-label="Inventory filters"
      style={{
        background: '#fff',
        border: '1px solid var(--rvr-slate-border)',
        borderRadius: 12,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        alignSelf: 'start',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: '1.02rem' }}>Filter Fleet</h2>
        <button type="button" className="rvr-link" style={{ fontSize: '0.84rem', whiteSpace: 'nowrap' }} onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-search">Search Name / Model</label>
        <input
          id="flt-search"
          type="text"
          value={query.search ?? ''}
          placeholder="e.g. Micro Minnie, Oasis"
          onChange={(e) => onChange({ search: e.target.value, page: 1 })}
        />
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-in">Check-In</label>
        <input id="flt-in" type="date" value={query.checkIn ?? ''} onChange={(e) => onChange({ checkIn: e.target.value, page: 1 })} />
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-out">Check-Out</label>
        <input id="flt-out" type="date" value={query.checkOut ?? ''} onChange={(e) => onChange({ checkOut: e.target.value, page: 1 })} />
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-tow">Tow Class</label>
        <select
          id="flt-tow"
          value={query.towClass ?? 'all'}
          onChange={(e) => onChange({ towClass: e.target.value as TowClass | 'all', page: 1 })}
        >
          <option value="all">All Tow Classes</option>
          <option value="midsize-suv">Midsize SUV Towable</option>
          <option value="half-ton">Half-Ton Truck</option>
          <option value="three-quarter-ton">3/4-Ton+ Truck</option>
          <option value="delivery-only">Delivery Only</option>
        </select>
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-sleeps">Min Sleeps: {query.guests ?? 0}</label>
        <input
          id="flt-sleeps"
          type="range"
          min={0}
          max={8}
          value={query.guests ?? 0}
          onChange={(e) => onChange({ guests: Number(e.target.value) || undefined, page: 1 })}
        />
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-max-price">Max Price / Night: ${Math.round((query.maxPriceCents ?? 30000) / 100)}</label>
        <input
          id="flt-max-price"
          type="range"
          min={10000}
          max={30000}
          step={1000}
          value={query.maxPriceCents ?? 30000}
          onChange={(e) => onChange({ maxPriceCents: Number(e.target.value), page: 1 })}
        />
      </div>

      <div className="rvr-form-group" style={{ margin: 0 }}>
        <label htmlFor="flt-len">Max Length: {query.maxLengthFt ?? 40} ft</label>
        <input
          id="flt-len"
          type="range"
          min={18}
          max={40}
          value={query.maxLengthFt ?? 40}
          onChange={(e) => onChange({ maxLengthFt: Number(e.target.value), page: 1 })}
        />
      </div>

      <fieldset style={{ border: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 5 }}>
        <legend style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>Features</legend>
        {FILTER_FEATURES.map((feat) => (
          <label key={feat} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.86rem' }}>
            <input type="checkbox" checked={activeFeatures.includes(feat)} onChange={() => toggleFeature(feat)} />
            {FEATURE_LABELS[feat]}
          </label>
        ))}
      </fieldset>

      <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.86rem' }}>
        <input
          type="checkbox"
          checked={Boolean(query.deliveryOnly)}
          onChange={(e) => onChange({ deliveryOnly: e.target.checked, page: 1 })}
        />
        Delivery-Only Units
      </label>

      <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.86rem' }}>
        <input
          type="checkbox"
          checked={Boolean(query.luxuryOnly)}
          onChange={(e) => onChange({ luxuryOnly: e.target.checked, page: 1 })}
        />
        Luxury Collection Only
      </label>
    </aside>
  )
}
