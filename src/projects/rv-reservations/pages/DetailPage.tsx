// src/projects/rv-reservations/pages/DetailPage.tsx — Trailer specs, included gear, reviews & QuoteWidget

import { useEffect, useState, useSyncExternalStore } from 'react'
import { QuoteWidget } from '../components/QuoteWidget.tsx'
import { FLEET_45 } from '../data/fleet45.ts'
import type { SeedReviewItem } from '../data/contentSeed.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { FEATURE_LABELS, TOW_CLASS_LABELS, UNIT_CLASS_LABELS } from '../services/formatters.ts'
import { getState, navigate, subscribe } from '../store.ts'

export function DetailPage() {
  const { rvId } = useSyncExternalStore(subscribe, getState, getState)
  const unit = FLEET_45.find((u) => u.slug === rvId || u.id === rvId) ?? FLEET_45[0]
  const [reviews, setReviews] = useState<SeedReviewItem[]>([])

  useEffect(() => {
    if (!unit) return
    let active = true
    void getApiClient().listReviews(unit.slug).then((items) => {
      if (active) setReviews(items)
    })
    return () => { active = false }
  }, [unit])

  if (!unit) {
    return (
      <div className="rvr-empty">
        <p>Trailer not found.</p>
        <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>
          Back to Inventory
        </button>
      </div>
    )
  }

  const specRows: Array<[string, string]> = [
    ['Year / Make / Model', `${unit.year} ${unit.make} ${unit.model}`],
    ['Unit Class', UNIT_CLASS_LABELS[unit.unitClass]],
    ['Tow Class', TOW_CLASS_LABELS[unit.specs.towClass]],
    ['Length / Width', `${unit.specs.lengthFt} ft × ${unit.specs.widthFt} ft`],
    ['Dry Weight', `${unit.specs.dryWeightLbs.toLocaleString()} lbs`],
    ['GVWR', `${unit.specs.gvwrLbs.toLocaleString()} lbs`],
    ['Hitch Weight', `${unit.specs.hitchWeightLbs.toLocaleString()} lbs`],
    ['Sleeps / Slide-Outs', `${unit.specs.sleeps} / ${unit.specs.slideOuts}`],
    ['Fresh / Gray / Black Tanks', `${unit.specs.freshGal} / ${unit.specs.grayGal} / ${unit.specs.blackGal} gal`],
    ['Turnaround Prep Buffer', `${unit.turnaroundBufferDays} day(s) after return`],
    ['Min Stay (Self / Delivery)', `${unit.minNights} nights / ${unit.deliveryMinNights} nights`],
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <button type="button" className="rvr-link" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('search')}>
        ← Back to 45-Unit Inventory
      </button>

      <div className="rvr-split-detail">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            className="rvr-card-media-16x10"
            style={{
              borderRadius: 14,
              background: unit.media[0]?.placeholderGradient ?? 'linear-gradient(135deg, #0f766e, #0f172a)',
              padding: 20,
            }}
          >
            <div>
              <span className="rvr-brand-pill" style={{ marginBottom: 6 }}>
                {TOW_CLASS_LABELS[unit.specs.towClass]}
              </span>
              <h1 style={{ margin: 0, color: '#fff', fontFamily: 'var(--rvr-font-display)' }}>{unit.nickname}</h1>
              <p style={{ margin: '4px 0 0', color: '#e2e8f0' }}>{unit.year} {unit.make} {unit.model}</p>
            </div>
          </div>

          <section style={{ background: '#fff', border: '1px solid var(--rvr-slate-border)', borderRadius: 12, padding: 18 }}>
            <h2 style={{ margin: '0 0 8px' }}>Overview &amp; Features</h2>
            <p style={{ margin: '0 0 12px', color: 'var(--rvr-muted)' }}>{unit.summary}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {unit.specs.features.map((feat) => (
                <span key={feat} className="rvr-tow-badge">{FEATURE_LABELS[feat]}</span>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => navigate('floorplan', unit.slug)}>
                View Floor Plan
              </button>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => navigate('gallery', unit.slug)}>
                Unit Photos
              </button>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => navigate('faq')}>
                Towing &amp; Brake Guide
              </button>
            </div>
          </section>

          <section style={{ background: '#fff', border: '1px solid var(--rvr-slate-border)', borderRadius: 12, padding: 18 }}>
            <h2 style={{ margin: '0 0 10px' }}>Tow &amp; Tank Specifications</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {specRows.map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ padding: '7px 0', color: 'var(--rvr-muted)', borderBottom: '1px solid #f1f5f9' }}>{k}</td>
                    <td style={{ padding: '7px 0', textAlign: 'right', fontWeight: 600, borderBottom: '1px solid #f1f5f9' }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section style={{ background: '#fff', border: '1px solid var(--rvr-slate-border)', borderRadius: 12, padding: 18 }}>
            <h2 style={{ margin: '0 0 8px' }}>Included Gear (No Extra Cost)</h2>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--rvr-muted)' }}>
              {unit.includedGear.map((g) => <li key={g}>{g}</li>)}
            </ul>
          </section>

          <section style={{ background: '#fff', border: '1px solid var(--rvr-slate-border)', borderRadius: 12, padding: 18 }}>
            <h2 style={{ margin: '0 0 8px' }}>Recent Renter Reviews</h2>
            {reviews.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>No trailer-specific reviews yet. See all verified reviews on our Reviews page.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} style={{ padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <strong>{'★'.repeat(r.rating)} {r.author}</strong>{' '}
                  <span style={{ fontSize: '0.8rem', color: 'var(--rvr-muted)' }}>({r.source} · {r.tripDate})</span>
                  <p style={{ margin: '4px 0 0', fontSize: '0.9rem' }}>{r.comment}</p>
                </div>
              ))
            )}
          </section>
        </div>

        <QuoteWidget unit={unit} />
      </div>
    </div>
  )
}
