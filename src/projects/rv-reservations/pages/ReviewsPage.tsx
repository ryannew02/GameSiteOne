// src/projects/rv-reservations/pages/ReviewsPage.tsx — Aggregate ratings, trailer filter & review list

import { useEffect, useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { COASTAL_SEED_UNITS } from '../data/coastalSeedUnits.ts'
import type { SeedReviewItem } from '../data/contentSeed.ts'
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="rvr-display-heading" style={{ margin: '0 0 4px' }}>Renter Reviews</h1>
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
            Average Rating: <strong>{avg} / 5.0</strong> ({reviews.length} displayed · TODO(review): import all 58 verified Wheelbase reviews)
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <a href={BUSINESS_CONFIG.social.googleReviewsUrl} target="_blank" rel="noreferrer" className="rvr-btn rvr-btn--ghost rvr-btn--sm" style={{ textDecoration: 'none' }}>
            Google Reviews ↗
          </a>
          <a href={BUSINESS_CONFIG.social.outdoorsyUrl} target="_blank" rel="noreferrer" className="rvr-btn rvr-btn--ghost rvr-btn--sm" style={{ textDecoration: 'none' }}>
            Outdoorsy ↗
          </a>
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>Filter by trailer:</span>
        <select value={filterSlug} onChange={(e) => setFilterSlug(e.target.value)}>
          <option value="">All Trailers</option>
          {COASTAL_SEED_UNITS.map((u) => (
            <option key={u.slug} value={u.slug}>{u.nickname}</option>
          ))}
        </select>
      </label>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
        {reviews.map((r) => (
          <article key={r.id} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
              <strong style={{ color: '#b45309' }}>{'★'.repeat(r.rating)}</strong>
              <span className="rvr-tow-badge">{r.source}</span>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem' }}>{r.comment}</p>
            <span style={{ fontSize: '0.8rem', color: 'var(--rvr-muted)', marginTop: 'auto' }}>
              — {r.author} · {r.unitSlug} ({r.tripDate})
            </span>
          </article>
        ))}
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 560 }}>
        <h2 style={{ margin: 0 }}>Leave a Review (Mock)</h2>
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
