// src/projects/rv-reservations/pages/ReviewsPage.tsx — Warm campfire-style renter reviews & photo banner

import { useEffect, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { COASTAL_SEED_UNITS } from '../data/coastalSeedUnits.ts'
import type { SeedReviewItem } from '../data/contentSeed.ts'
import { SITE_PHOTOS } from '../data/photoBank.ts'
import { getApiClient } from '../services/apiFactory.ts'

export function ReviewsPage() {
  const [reviews, setReviews] = useState<SeedReviewItem[]>([])
  const [filterSlug, setFilterSlug] = useState('')
  const [author, setAuthor] = useState('')
  const [unitSlug, setUnitSlug] = useState(COASTAL_SEED_UNITS[0]?.slug ?? 'coastal-oasis')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  useEffect(() => {
    let active = true
    void getApiClient().listReviews(filterSlug || undefined).then((list) => {
      if (active) setReviews(list)
    })
    return () => { active = false }
  }, [filterSlug])

  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !comment.trim()) return
    await getApiClient().submitReview({ unitSlug, author, rating, comment })
    const updated = await getApiClient().listReviews(filterSlug || undefined)
    setReviews(updated)
    setAuthor('')
    setComment('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="rvr-photo-banner">
        <img src={SITE_PHOTOS.storyNightCamp} alt="Family campsite glowing warmly with string lights after sunset" />
        <div className="rvr-photo-banner-scrim" aria-hidden="true" />
        <div className="rvr-photo-banner-body">
          <p className="rvr-eyebrow" style={{ color: '#f8d8b2' }}>Camper Stories</p>
          <h1 className="rvr-display-heading" style={{ color: '#fffdf9', margin: '0 0 8px' }}>Renter Reviews</h1>
          <p style={{ margin: '0 0 14px', color: '#ede5d8' }}>
            Average Rating: <strong>{avg} / 5.0</strong> ({reviews.length} displayed · additional verified Wheelbase reviews pending import).
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <a href={BUSINESS_CONFIG.social.googleReviewsUrl} target="_blank" rel="noreferrer" className="rvr-btn-amber" style={{ textDecoration: 'none' }}>
              Google Reviews ↗
            </a>
            <a href={BUSINESS_CONFIG.social.outdoorsyUrl} target="_blank" rel="noreferrer" className="rvr-btn rvr-btn--ghost" style={{ textDecoration: 'none', background: 'rgba(255,253,249,0.16)', color: '#fffdf9', borderColor: 'rgba(255,253,249,0.45)' }}>
              Outdoorsy ↗
            </a>
          </div>
        </div>
      </section>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>Filter by trailer:</span>
        <select className="rvr-toolbar-select" value={filterSlug} onChange={(e) => setFilterSlug(e.target.value)}>
          <option value="">All Trailers</option>
          {COASTAL_SEED_UNITS.map((u) => (
            <option key={u.slug} value={u.slug}>{u.nickname}</option>
          ))}
        </select>
      </label>

      <div className="rvr-photo-trio">
        {reviews.map((r) => {
          const unitName = COASTAL_SEED_UNITS.find((u) => u.slug === r.unitSlug)?.nickname ?? r.unitSlug
          return (
            <blockquote key={r.id} className="rvr-review-quote" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ color: 'var(--rvr-amber-600)' }}>{'★'.repeat(r.rating)}</strong>
                <span className="rvr-tow-badge" style={{ whiteSpace: 'nowrap' }}>{r.source}</span>
              </div>
              <p style={{ margin: 0, fontFamily: 'var(--rvr-font-display)', fontSize: '1.02rem', lineHeight: 1.55 }}>
                “{r.comment}”
              </p>
              <footer style={{ fontSize: '0.82rem', color: 'var(--rvr-muted)', marginTop: 'auto' }}>
                — <strong>{r.author}</strong> · {unitName} ({r.tripDate})
              </footer>
            </blockquote>
          )
        })}
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="rvr-ops-panel" style={{ background: 'var(--rvr-ivory)', display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 560 }}>
        <h2 className="rvr-display-heading" style={{ margin: 0 }}>Leave a Review (Mock)</h2>
        <select value={unitSlug} onChange={(e) => setUnitSlug(e.target.value)}>
          {COASTAL_SEED_UNITS.map((u) => <option key={u.slug} value={u.slug}>{u.nickname}</option>)}
        </select>
        <input type="text" placeholder="Your name" value={author} onChange={(e) => setAuthor(e.target.value)} required />
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
        </select>
        <textarea rows={3} placeholder="Share your trip experience..." value={comment} onChange={(e) => setComment(e.target.value)} required />
        <button type="submit" className="rvr-btn-teal">Submit Review</button>
      </form>
    </div>
  )
}
