// src/projects/rv-reservations/pages/GalleryPage.tsx — Photo gallery with lightbox

import { getRV, navigate } from '../store.ts'
import { useState } from 'react'

export function GalleryPage() {
  const rv = getRV()
  const [selected, setSelected] = useState<number | null>(null)

  if (!rv) return <div className="rvr-empty">RV not found</div>

  return (
    <div className="rvr-gallery">
      <button className="rvr-link" onClick={() => navigate('detail', rv.id)}>
        ← Back to {rv.name}
      </button>

      <h1>{rv.name} — Gallery</h1>

      <div className="rvr-gallery-grid">
        {rv.galleryColors.map((color, i) => (
          <button
            key={i}
            className="rvr-gallery-item"
            style={{ background: color }}
            onClick={() => setSelected(i)}
          />
        ))}
      </div>

      {selected !== null && (
        <div className="rvr-lightbox" onClick={() => setSelected(null)}>
          <button className="rvr-lightbox-close" onClick={() => setSelected(null)}>&times;</button>
          <div className="rvr-lightbox-content" style={{ background: rv.galleryColors[selected] }}>
            <p>Image {selected + 1} of {rv.galleryColors.length}</p>
            <p className="rvr-muted">Replace with real images in production</p>
          </div>
          <button
            className="rvr-lightbox-nav"
            onClick={(e) => { e.stopPropagation(); setSelected(selected > 0 ? selected - 1 : rv.galleryColors.length - 1) }}
          >←</button>
          <button
            className="rvr-lightbox-nav rvr-lightbox-nav--right"
            onClick={(e) => { e.stopPropagation(); setSelected(selected < rv.galleryColors.length - 1 ? selected + 1 : 0) }}
          >→</button>
        </div>
      )}
    </div>
  )
}
