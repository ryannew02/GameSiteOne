// src/projects/rv-reservations/pages/GalleryHubPage.tsx — Curated real-photo adventure gallery & lightbox

import { useEffect, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { GALLERY_STORY_PHOTOS, SITE_PHOTOS, type GalleryCategory } from '../data/photoBank.ts'
import { navigate } from '../store.ts'

const TABS: ReadonlyArray<{ id: GalleryCategory; label: string }> = [
  { id: 'all', label: 'All Photos' },
  { id: 'life', label: 'Campgrounds & Life' },
  { id: 'evenings', label: 'Evenings & Glow' },
  { id: 'interiors', label: 'Cozy Interiors' },
  { id: 'fleet', label: 'Fleet Exteriors' },
]

export function GalleryHubPage() {
  const [category, setCategory] = useState<GalleryCategory>('all')
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const slides =
    category === 'all'
      ? GALLERY_STORY_PHOTOS
      : GALLERY_STORY_PHOTOS.filter((p) => p.category === category)

  useEffect(() => {
    if (activeIdx === null || slides.length === 0) return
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="rvr-photo-banner">
        <img src={SITE_PHOTOS.storyEveningRow} alt="Evening lineup of campers glowing beneath Florida twilight" />
        <div className="rvr-photo-banner-scrim" aria-hidden="true" />
        <div className="rvr-photo-banner-body">
          <p className="rvr-eyebrow" style={{ color: '#f8d8b2' }}>Real Trips · Real Fleet</p>
          <h1 className="rvr-display-heading" style={{ color: '#fffdf9', margin: '0 0 8px' }}>Adventure Gallery</h1>
          <p style={{ margin: '0 0 14px', color: '#ede5d8' }}>
            Snapshots from Zephyrhills pickups, shady Florida campgrounds, glowing dusk awnings, and cozy interiors.
          </p>
          <a href={BUSINESS_CONFIG.social.facebookUrl} target="_blank" rel="noreferrer" className="rvr-btn-amber" style={{ textDecoration: 'none', display: 'inline-block' }}>
            More on Facebook ↗
          </a>
        </div>
      </section>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={category === tab.id ? 'rvr-btn-teal' : 'rvr-btn rvr-btn--ghost rvr-btn--sm'}
            onClick={() => {
              setCategory(tab.id)
              setActiveIdx(null)
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className="rvr-story-card"
            onClick={() => setActiveIdx(idx)}
            style={{ padding: 0, cursor: 'pointer', textAlign: 'left' }}
            aria-label={`Open ${s.title}`}
          >
            <div className="rvr-card-media-16x10">
              <img src={s.url} alt={s.caption} loading="lazy" />
              <div className="rvr-media-scrim">
                <span>{s.title}</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {activeSlide && (
        <div className="rvr-modal-overlay" onClick={() => setActiveIdx(null)}>
          <div className="rvr-modal" role="dialog" aria-modal="true" style={{ maxWidth: 780, width: '96vw', paddingTop: 40 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rvr-modal-close" aria-label="Close lightbox" onClick={() => setActiveIdx(null)}>&times;</button>
            <div style={{ borderRadius: 12, overflow: 'hidden', background: 'var(--rvr-bark-900)', marginBottom: 14, maxHeight: '64vh', display: 'flex', justifyContent: 'center' }}>
              <img
                src={activeSlide.url}
                alt={activeSlide.caption}
                style={{ maxWidth: '100%', maxHeight: '64vh', objectFit: 'contain', display: 'block' }}
              />
            </div>
            <h2 className="rvr-display-heading" style={{ margin: '0 0 4px', fontSize: '1.35rem' }}>{activeSlide.title}</h2>
            <p style={{ margin: '0 0 14px', color: 'var(--rvr-muted)' }}>{activeSlide.caption}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setActiveIdx((i) => (i === null ? 0 : (i - 1 + slides.length) % slides.length))}>← Prev</button>
              {activeSlide.unitSlug && (
                <button type="button" className="rvr-btn-teal" onClick={() => { setActiveIdx(null); navigate('detail', activeSlide.unitSlug) }}>
                  Tour Related Trailer
                </button>
              )}
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={() => setActiveIdx((i) => (i === null ? 0 : (i + 1) % slides.length))}>Next →</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
