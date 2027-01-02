// src/projects/rv-reservations/pages/GalleryPage.tsx — Per-unit gallery & keyboard lightbox backed by FLEET_45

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

      <h1>{unit.nickname} — Gallery</h1>

      <div className="rvr-gallery-grid">
        {media.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className="rvr-gallery-item"
            style={{ background: item.placeholderGradient ?? 'linear-gradient(135deg, #0f766e, #0f172a)' }}
            onClick={() => setSelected(i)}
            aria-label={`Open ${item.caption}`}
          >
            <span className="rvr-card-caption">{item.caption}</span>
          </button>
        ))}
      </div>

      {activeItem && (
        <div className="rvr-modal-overlay" onClick={() => setSelected(null)}>
          <div className="rvr-modal" role="dialog" aria-modal="true" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rvr-modal-close" aria-label="Close lightbox" onClick={() => setSelected(null)}>&times;</button>
            <div
              className="rvr-card-media-16x10"
              style={{ background: activeItem.placeholderGradient ?? 'linear-gradient(135deg, #0f766e, #0f172a)', borderRadius: 10, marginBottom: 12 }}
            >
              <span>{activeItem.caption}</span>
            </div>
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
