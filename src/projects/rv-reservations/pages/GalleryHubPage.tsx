// src/projects/rv-reservations/pages/GalleryHubPage.tsx — Multi-unit adventure gallery with keyboard lightbox

import { useEffect, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { COASTAL_SEED_UNITS } from '../data/coastalSeedUnits.ts'
import { navigate } from '../store.ts'

export function GalleryHubPage() {
  const slides = COASTAL_SEED_UNITS.map((u) => ({
    id: u.id,
    slug: u.slug,
    title: u.nickname,
    caption: `${u.year} ${u.make} ${u.model} — ${u.summary}`,
    gradient: u.media[0]?.placeholderGradient ?? 'linear-gradient(135deg, #0f766e, #0f172a)',
  }))

  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  useEffect(() => {
    if (activeIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIdx(null)
      if (e.key === 'ArrowRight') setActiveIdx((i) => (i === null ? null : (i + 1) % slides.length))
      if (e.key === 'ArrowLeft') setActiveIdx((i) => (i === null ? null : (i - 1 + slides.length) % slides.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIdx, slides.length])

  const activeSlide = activeIdx !== null ? slides[activeIdx] : undefined

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h1 className="rvr-display-heading" style={{ margin: '0 0 4px' }}>Adventure Gallery</h1>
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
            Select any tile to inspect in the keyboard-accessible lightbox (Escape, Left, Right).
          </p>
        </div>
        <a href={BUSINESS_CONFIG.social.instagramUrl} target="_blank" rel="noreferrer" className="rvr-btn-teal" style={{ textDecoration: 'none' }}>
          Follow on Instagram ↗
        </a>
      </div>

      {/* TODO(review): replace CSS gradient tiles with CDN adventure photography */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            style={{ padding: 0, border: 'none', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', textAlign: 'left', background: '#fff' }}
          >
            <div className="rvr-card-media-16x10" style={{ background: s.gradient, borderRadius: 0 }}>
              <span>{s.title}</span>
            </div>
          </button>
        ))}
      </div>

      {activeSlide && (
        <div className="rvr-modal-overlay" onClick={() => setActiveIdx(null)}>
          <div className="rvr-modal" role="dialog" aria-modal="true" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rvr-modal-close" aria-label="Close lightbox" onClick={() => setActiveIdx(null)}>&times;</button>
            <div className="rvr-card-media-16x10" style={{ background: activeSlide.gradient, borderRadius: 10, marginBottom: 12 }}>
              <span style={{ fontSize: '1.15rem' }}>{activeSlide.title}</span>
            </div>
            <p style={{ margin: '0 0 12px', color: 'var(--rvr-muted)' }}>{activeSlide.caption}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setActiveIdx((i) => (i === null ? 0 : (i - 1 + slides.length) % slides.length))}>← Prev</button>
              <button type="button" className="rvr-btn-teal" onClick={() => { setActiveIdx(null); navigate('detail', activeSlide.slug) }}>View Trailer</button>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setActiveIdx((i) => (i === null ? 0 : (i + 1) % slides.length))}>Next →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
