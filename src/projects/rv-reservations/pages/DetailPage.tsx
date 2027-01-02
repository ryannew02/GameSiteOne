// src/projects/rv-reservations/pages/DetailPage.tsx — Photo-first trailer showcase, specs & QuoteWidget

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

  const primary = unit.media[0]
  const secondary = unit.media.slice(1, 3)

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <button type="button" className="rvr-link" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('search')}>
        ← Back to 45-Unit Inventory
      </button>

      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 6 }}>
          <span className={`rvr-tow-badge${unit.specs.towClass === 'delivery-only' ? ' is-delivery' : ''}`}>
            {TOW_CLASS_LABELS[unit.specs.towClass]}
          </span>
          {unit.luxuryCollection && (
            <span className="rvr-tow-badge is-delivery">Luxury Collection</span>
          )}
        </div>
        <h1 className="rvr-display-heading" style={{ margin: '0 0 4px', fontSize: 'clamp(1.75rem, 3.6vw, 2.5rem)' }}>
          {unit.nickname}
        </h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '1rem' }}>
          {unit.year} {unit.make} {unit.model} · Sleeps {unit.specs.sleeps} · {unit.specs.lengthFt} ft
        </p>
      </div>

      <div className="rvr-detail-mosaic">
        <button
          type="button"
          className="rvr-card-media-16x10"
          style={{
            padding: 0,
            border: 'none',
            cursor: 'pointer',
            background: primary?.placeholderGradient ?? 'linear-gradient(135deg, #2d4a34, #231f1a)',
            minHeight: 260,
          }}
          onClick={() => navigate('gallery', unit.slug)}
          aria-label={`Open photo gallery for ${unit.nickname}`}
        >
          {primary?.url && <img src={primary.url} alt={primary.alt} />}
          <div className="rvr-media-scrim" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <span>{primary?.caption ?? unit.nickname}</span>
            <span style={{ background: 'rgba(255,253,249,0.22)', padding: '3px 10px', borderRadius: 999, whiteSpace: 'nowrap' }}>
              View {unit.media.length} Photos ↗
            </span>
          </div>
        </button>

        {secondary.length > 0 && (
          <div
            className="rvr-detail-mosaic-side"
            style={{ gridTemplateRows: secondary.length > 1 ? '1fr 1fr' : '1fr' }}
          >
            {secondary.map((item) => (
              <button
                key={item.id}
                type="button"
                className="rvr-card-media-16x10"
                style={{ padding: 0, border: 'none', cursor: 'pointer', background: item.placeholderGradient }}
                onClick={() => navigate('gallery', unit.slug)}
                aria-label={`Open ${item.caption}`}
              >
                {item.url && <img src={item.url} alt={item.alt} loading="lazy" />}
                <div className="rvr-media-scrim">
                  <span>{item.caption}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rvr-split-detail">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <section className="rvr-ops-panel" style={{ background: 'var(--rvr-ivory)' }}>
            <h2 className="rvr-display-heading" style={{ margin: '0 0 8px' }}>Overview &amp; Features</h2>
            <p style={{ margin: '0 0 12px', color: 'var(--rvr-muted)', lineHeight: 1.6 }}>{unit.summary}</p>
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
                All Unit Photos
              </button>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => navigate('faq')}>
                Towing &amp; Brake Guide
              </button>
            </div>
          </section>

          <section className="rvr-ops-panel" style={{ background: 'var(--rvr-ivory)' }}>
            <h2 className="rvr-display-heading" style={{ margin: '0 0 10px' }}>Tow &amp; Tank Specifications</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <tbody>
                {specRows.map(([k, v]) => (
                  <tr key={k}>
                    <td style={{ padding: '7px 0', color: 'var(--rvr-muted)', borderBottom: '1px solid var(--rvr-linen-100)' }}>{k}</td>
                    <td style={{ padding: '7px 0', textAlign: 'right', fontWeight: 600, borderBottom: '1px solid var(--rvr-linen-100)' }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="rvr-ops-panel" style={{ background: 'var(--rvr-ivory)' }}>
            <h2 className="rvr-display-heading" style={{ margin: '0 0 8px' }}>Included Gear (No Extra Cost)</h2>
            <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--rvr-muted)', lineHeight: 1.7 }}>
              {unit.includedGear.map((g) => <li key={g}>{g}</li>)}
            </ul>
          </section>

          <section className="rvr-ops-panel" style={{ background: 'var(--rvr-ivory)' }}>
            <h2 className="rvr-display-heading" style={{ margin: '0 0 8px' }}>Recent Renter Reviews</h2>
            {reviews.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>No trailer-specific reviews yet. See all verified reviews on our Reviews page.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--rvr-linen-100)' }}>
                  <strong style={{ color: 'var(--rvr-amber-700)' }}>{'★'.repeat(r.rating)}</strong>{' '}
                  <strong>{r.author}</strong>{' '}
                  <span style={{ fontSize: '0.8rem', color: 'var(--rvr-muted)' }}>({r.source} · {r.tripDate})</span>
                  <p style={{ margin: '4px 0 0', fontSize: '0.92rem', lineHeight: 1.55 }}>{r.comment}</p>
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
