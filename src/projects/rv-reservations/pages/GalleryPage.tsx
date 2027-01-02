// src/projects/rv-reservations/pages/GalleryPage.tsx — Per-unit photo gallery & lightbox backed by FLEET_45

import { useEffect, useState, useSyncExternalStore } from 'react'
import { FLEET_45 } from '../data/fleet45.ts'
import { getState, navigate, subscribe } from '../store.ts'

export function GalleryPage() {
  const { rvId } = useSyncExternalStore(subscribe, getState, getState)
  const unit = FLEET_45.find((u) => u.slug === rvId || u.id === rvId) ?? FLEET_45[0]
  const [selected, setSelected] = useState<number | null>(null)
  const media = unit?.media ?? []
  const count = media.length

  useEffect(() => {
    if (selected === null || count === 0) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null)
      if (e.key === 'ArrowLeft') setSelected((prev) => (prev === null ? null : (prev - 1 + count) % count))
      if (e.key === 'ArrowRight') setSelected((prev) => (prev === null ? null : (prev + 1) % count))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected, count])

  if (!unit) {
    return (
      <div className="rvr-empty">
        <p>Trailer not found.</p>
        <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>Browse Fleet</button>
      </div>
    )
  }

  const activeItem = selected !== null ? media[selected] : undefined

  return (
    <div className="rvr-gallery">
      <button type="button" className="rvr-link" onClick={() => navigate('detail', unit.slug)}>
        ← Back to {unit.nickname}
      </button>

      <h1 className="rvr-display-heading">{unit.nickname} — Photo Gallery</h1>
      <p style={{ margin: '0 0 18px', color: 'var(--rvr-muted)' }}>
        {unit.year} {unit.make} {unit.model} · Click any photo to expand (Arrow keys &amp; Escape supported).
      </p>

      <div className="rvr-gallery-grid">
        {media.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className="rvr-story-card"
            style={{ padding: 0, cursor: 'pointer', textAlign: 'left' }}
            onClick={() => setSelected(i)}
            aria-label={`Open ${item.caption}`}
          >
            <div className="rvr-card-media-16x10" style={{ background: item.placeholderGradient }}>
              {item.url && <img src={item.url} alt={item.alt} loading="lazy" />}
              <div className="rvr-media-scrim">
                <span>{item.caption}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {activeItem && (
        <div className="rvr-modal-overlay" onClick={() => setSelected(null)}>
          <div className="rvr-modal" role="dialog" aria-modal="true" style={{ maxWidth: 780, width: '96vw', paddingTop: 40 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rvr-modal-close" aria-label="Close lightbox" onClick={() => setSelected(null)}>&times;</button>
            <div style={{ borderRadius: 12, overflow: 'hidden', background: 'var(--rvr-bark-900)', marginBottom: 12, maxHeight: '64vh', display: 'flex', justifyContent: 'center' }}>
              {activeItem.url ? (
                <img src={activeItem.url} alt={activeItem.alt} style={{ maxWidth: '100%', maxHeight: '64vh', objectFit: 'contain', display: 'block' }} />
              ) : (
                <div className="rvr-card-media-16x10" style={{ background: activeItem.placeholderGradient }} />
              )}
            </div>
            <p style={{ margin: '0 0 12px', color: 'var(--rvr-muted)' }}>{activeItem.caption}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setSelected((i) => (i === null ? 0 : (i - 1 + count) % count))}>← Prev</button>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setSelected((i) => (i === null ? 0 : (i + 1) % count))}>Next →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
