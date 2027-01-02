// src/projects/rv-reservations/pages/GalleryPage.tsx — Responsive photo grid with keyboard-ready lightbox

import { useEffect, useState } from 'react'
import { GALLERY_CAPTIONS } from '../floorPlans.ts'
import { getRV, navigate } from '../store.ts'

export function GalleryPage() {
  const rv = getRV()
  const [selected, setSelected] = useState<number | null>(null)
  const count = rv?.galleryColors.length ?? 0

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

  if (!rv) {
    return (
      <div className="rvr-empty">
        <p>RV not found.</p>
        <button type="button" className="rvr-btn rvr-btn--outline" onClick={() => navigate('search')}>
          Browse RVs
        </button>
      </div>
    )
  }

  return (
    <div className="rvr-gallery">
      <button type="button" className="rvr-link" onClick={() => navigate('detail', rv.id)}>
        ← Back to {rv.name}
      </button>

      <h1>{rv.name} — Gallery</h1>

      <div className="rvr-gallery-grid">
        {rv.galleryColors.map((color, i) => (
          <button
            key={i}
            type="button"
            className="rvr-gallery-item"
            style={{ background: color }}
            onClick={() => setSelected(i)}
            aria-label={`Open ${GALLERY_CAPTIONS[i] ?? `photo ${i + 1}`}`}
          >
            <span className="rvr-card-caption">{GALLERY_CAPTIONS[i] ?? `Photo ${i + 1}`}</span>
          </button>
        ))}
      </div>

      {selected !== null && (
        <div
          className="rvr-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo lightbox"
          onClick={() => setSelected(null)}
        >
          <button
            type="button"
            className="rvr-lightbox-close"
            aria-label="Close lightbox"
            onClick={(e) => {
              e.stopPropagation()
              setSelected(null)
            }}
          >
            &times;
          </button>
          <div
            className="rvr-lightbox-content"
            style={{ background: rv.galleryColors[selected] }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{GALLERY_CAPTIONS[selected] ?? `Photo ${selected + 1}`}</h2>
            <p>Image {selected + 1} of {count}</p>
            <p style={{ opacity: 0.85, fontSize: '0.88rem' }}>
              Gradient preview — swap with real RV photography in production.
            </p>
          </div>
          <button
            type="button"
            className="rvr-lightbox-nav"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation()
              setSelected((selected - 1 + count) % count)
            }}
          >
            ←
          </button>
          <button
            type="button"
            className="rvr-lightbox-nav rvr-lightbox-nav--right"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation()
              setSelected((selected + 1) % count)
            }}
          >
            →
          </button>
        </div>
      )}
    </div>
  )
}
