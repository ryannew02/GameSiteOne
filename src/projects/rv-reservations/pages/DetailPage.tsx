// src/projects/rv-reservations/pages/DetailPage.tsx — Interactive detail view & review submission

import { useState, useSyncExternalStore } from 'react'
import { AMENITIES } from '../data.ts'
import { GALLERY_CAPTIONS } from '../floorPlans.ts'
import {
  getRV,
  getRatingSummary,
  getReviewsForRV,
  getState,
  navigate,
  submitReview,
  subscribe,
} from '../store.ts'
import { StarRating } from '../components/StarRating.tsx'

export function DetailPage() {
  const { user } = useSyncExternalStore(subscribe, getState, getState)
  const rv = getRV()
  const [activeImage, setActiveImage] = useState(0)
  const [reviewName, setReviewName] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [submittedMsg, setSubmittedMsg] = useState('')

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

  const userReviews = getReviewsForRV(rv.id)
  const { average, totalCount } = getRatingSummary(rv)
  const safeIndex = Math.min(activeImage, Math.max(0, rv.galleryColors.length - 1))

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!reviewComment.trim()) return
    submitReview({
      rvId: rv.id,
      userName: reviewName || user?.name || 'Guest',
      rating: reviewRating,
      comment: reviewComment,
    })
    setReviewComment('')
    setReviewRating(5)
    setSubmittedMsg('Thanks! Your review has been posted.')
  }

  return (
    <div className="rvr-detail">
      <button type="button" className="rvr-link" onClick={() => navigate('search')}>
        ← Back to Results
      </button>

      <div className="rvr-detail-gallery">
        <div
          className="rvr-detail-main-img"
          style={{ background: rv.galleryColors[safeIndex] }}
        >
          <span className="rvr-card-caption">
            {GALLERY_CAPTIONS[safeIndex] ?? `View ${safeIndex + 1}`}
          </span>
        </div>
        <div className="rvr-detail-thumbs">
          {rv.galleryColors.map((color, i) => (
            <button
              key={i}
              type="button"
              className={`rvr-detail-thumb${safeIndex === i ? ' rvr-detail-thumb--active' : ''}`}
              style={{ background: color }}
              onClick={() => setActiveImage(i)}
              aria-label={`View ${GALLERY_CAPTIONS[i] ?? `photo ${i + 1}`}`}
              aria-pressed={safeIndex === i}
            />
          ))}
        </div>
      </div>

      <div className="rvr-detail-content">
        <div>
          <h1>{rv.name}</h1>
          <p className="rvr-detail-make">{rv.make} {rv.model} · {rv.year}</p>
          <StarRating rating={average} size="lg" readonly />
          <p className="rvr-detail-reviews">
            {totalCount} review{totalCount === 1 ? '' : 's'}
          </p>

          <div className="rvr-detail-ctas">
            <button
              type="button"
              className="rvr-btn rvr-btn--primary rvr-btn--lg"
              onClick={() => navigate('booking', rv.id)}
            >
              Book Now — ${rv.pricePerDay}/day
            </button>
            <button type="button" className="rvr-btn rvr-btn--outline rvr-btn--lg" onClick={() => navigate('floorplan', rv.id)}>
              View Floor Plans
            </button>
            <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--lg" onClick={() => navigate('gallery', rv.id)}>
              Open Full Gallery
            </button>
          </div>
        </div>

        <div className="rvr-detail-specs">
          <h2>Specifications</h2>
          <div className="rvr-specs-grid">
            <div className="rvr-spec-item"><span className="rvr-spec-label">Sleeps</span><span className="rvr-spec-value">{rv.sleeps} guests</span></div>
            <div className="rvr-spec-item"><span className="rvr-spec-label">Interior</span><span className="rvr-spec-value">{rv.sqft} sq ft</span></div>
            <div className="rvr-spec-item"><span className="rvr-spec-label">Dry Weight</span><span className="rvr-spec-value">{rv.dryWeight.toLocaleString()} lbs</span></div>
            <div className="rvr-spec-item"><span className="rvr-spec-label">Loaded Weight</span><span className="rvr-spec-value">{rv.loadedWeight.toLocaleString()} lbs</span></div>
            <div className="rvr-spec-item"><span className="rvr-spec-label">Power Draw</span><span className="rvr-spec-value">{rv.powerDraw}</span></div>
            <div className="rvr-spec-item"><span className="rvr-spec-label">Condition</span><span className="rvr-spec-value">{rv.condition}</span></div>
          </div>
        </div>

        <div className="rvr-detail-section">
          <h2>Amenities</h2>
          <div className="rvr-amenity-list">
            {rv.amenities.map((aId) => {
              const am = AMENITIES.find((a) => a.id === aId)
              return am ? <span key={aId} className="rvr-amenity-tag">{am.icon} {am.label}</span> : null
            })}
          </div>
        </div>

        <div className="rvr-detail-section">
          <h2>About This RV</h2>
          <p className="rvr-muted">{rv.description}</p>
        </div>

        <div className="rvr-detail-section">
          <h2>Guest Reviews ({userReviews.length} recent)</h2>
          {userReviews.length === 0 && (
            <p className="rvr-muted">No guest notes posted yet in this browser. Share your experience below.</p>
          )}
          {userReviews.map((r) => (
            <div key={r.id} className="rvr-review-card">
              <div className="rvr-review-header">
                <strong>{r.userName}</strong>
                <StarRating rating={r.rating} size="sm" readonly />
              </div>
              <p>{r.comment}</p>
            </div>
          ))}

          <form onSubmit={handleReviewSubmit} className="rvr-review-form">
            <h3>Write a Review</h3>
            <div className="rvr-form-group">
              <label htmlFor="rvr-review-name">Your Name</label>
              <input
                id="rvr-review-name"
                type="text"
                value={reviewName || user?.name || ''}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            <div className="rvr-form-group">
              <label>Rating</label>
              <StarRating rating={reviewRating} onChange={setReviewRating} size="md" />
            </div>
            <div className="rvr-form-group">
              <label htmlFor="rvr-review-comment">Comment</label>
              <textarea
                id="rvr-review-comment"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell travelers how this RV handled..."
                required
              />
            </div>
            {submittedMsg && <p className="rvr-success">{submittedMsg}</p>}
            <button type="submit" className="rvr-btn rvr-btn--primary">Post Review</button>
          </form>
        </div>
      </div>
    </div>
  )
}
