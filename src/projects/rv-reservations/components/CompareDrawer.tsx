// src/projects/rv-reservations/components/CompareDrawer.tsx — Sticky bar & side-by-side trailer compare modal

import { useState } from 'react'
import { FEATURE_LABELS, formatNightlyRate, TOW_CLASS_LABELS } from '../services/formatters.ts'
import { navigate } from '../store.ts'
import type { FleetUnit } from '../typesFleet.ts'

interface CompareDrawerProps {
  units: FleetUnit[]
  onRemove: (unitId: string) => void
  onClear: () => void
}

export function CompareDrawer({ units, onRemove, onClear }: CompareDrawerProps) {
  const [open, setOpen] = useState(false)
  if (units.length === 0) return null

  return (
    <>
      <div
        role="region"
        aria-label="Compare selected trailers"
        style={{
          position: 'sticky',
          bottom: 12,
          zIndex: 30,
          background: 'var(--rvr-navy-900)',
          color: '#fff',
          borderRadius: 12,
          padding: '12px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          boxShadow: '0 10px 28px rgba(15, 23, 42, 0.3)',
          marginTop: 20,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <strong>Compare ({units.length}/3):</strong>
          {units.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => onRemove(u.id)}
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#fff',
                border: 'none',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              {u.nickname} ✕
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" style={{ color: '#fff', borderColor: '#64748b' }} onClick={onClear}>
            Clear
          </button>
          <button type="button" className="rvr-btn-amber" onClick={() => setOpen(true)}>
            Compare Side by Side
          </button>
        </div>
      </div>

      {open && (
        <div className="rvr-modal-overlay" onClick={() => setOpen(false)}>
          <div
            className="rvr-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Side-by-side trailer comparison"
            style={{ maxWidth: 880, width: '96vw', overflowX: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="rvr-modal-close" aria-label="Close comparison" onClick={() => setOpen(false)}>
              &times;
            </button>
            <h2 className="rvr-display-heading" style={{ marginTop: 0 }}>Side-by-Side Comparison</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: 8, borderBottom: '2px solid var(--rvr-slate-border)' }}>Spec</th>
                  {units.map((u) => (
                    <th key={u.id} style={{ textAlign: 'left', padding: 8, borderBottom: '2px solid var(--rvr-slate-border)' }}>
                      {u.nickname}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Nightly Rate', val: (u: FleetUnit) => formatNightlyRate(u.baseNightlyRateCents) },
                  { label: 'Tow Class', val: (u: FleetUnit) => TOW_CLASS_LABELS[u.specs.towClass] },
                  { label: 'Length', val: (u: FleetUnit) => `${u.specs.lengthFt} ft` },
                  { label: 'Dry Weight', val: (u: FleetUnit) => `${u.specs.dryWeightLbs.toLocaleString()} lbs` },
                  { label: 'GVWR', val: (u: FleetUnit) => `${u.specs.gvwrLbs.toLocaleString()} lbs` },
                  { label: 'Hitch Weight', val: (u: FleetUnit) => `${u.specs.hitchWeightLbs.toLocaleString()} lbs` },
                  { label: 'Sleeps', val: (u: FleetUnit) => String(u.specs.sleeps) },
                  { label: 'Slide-Outs', val: (u: FleetUnit) => String(u.specs.slideOuts) },
                  { label: 'Features', val: (u: FleetUnit) => u.specs.features.map((f) => FEATURE_LABELS[f]).join(', ') },
                ].map((row) => (
                  <tr key={row.label}>
                    <td style={{ padding: 8, fontWeight: 700, borderBottom: '1px solid #f1f5f9' }}>{row.label}</td>
                    {units.map((u) => (
                      <td key={u.id} style={{ padding: 8, borderBottom: '1px solid #f1f5f9' }}>{row.val(u)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td style={{ padding: 8 }} />
                  {units.map((u) => (
                    <td key={u.id} style={{ padding: 8 }}>
                      <button type="button" className="rvr-btn-teal" onClick={() => { setOpen(false); navigate('detail', u.slug) }}>
                        View Trailer
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
