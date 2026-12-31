// src/projects/rv-reservations/pages/DetailPage.tsx — Full RV detail view

import { AMENITIES } from '../data.ts'
import { navigate, getRV, selectFloorPlan, getState } from '../store.ts'
import { StarRating } from '../components/StarRating.tsx'
import { getReviewsByRV } from '../storage.ts'

export function DetailPage() {
  const rv = getRV()
  if (!rv) return <div className="rvr-empty">RV not found</div>

  const reviews = getReviewsByRV(rv.id)
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : rv.rating

  return (
    <div className="rvr-detail">
      <button className="rvr-link" onClick={() => navigate('search')}>← Back to Results</button>

      <div className="rvr-detail-gallery">
        <div className="rvr-detail-main-img" style={{ background: rv.galleryColors[0] }} />
        <div className="rvr-detail-thumbs">
          {rv.galleryColors.map((color, i) => (
            <div key={i} className="rvr-detail-thumb" style={{ background: color }} />
          ))}
        </div>
      </div>

      <div className="rvr-detail-content">
        <div>
          <h1>{rv.name}</h1>
          <p className="rvr-detail-make">{rv.make} {rv.model} · {rv.year}</p>
          <StarRating rating={avgRating} size="lg" />
          <p className="rvr-detail-reviews">{reviews.length} reviews</p>

          <div className="rvr-detail-ctas">
            <button
              className="rvr-btn rvr-btn--primary rvr-btn--lg"
              onClick={() => navigate('booking', rv.id)}
            >
              Book Now — ${rv.pricePerDay}/day
            </button>
            <button className="rvr-btn rvr-btn--outline rvr-btn--lg" onClick={() => navigate('floorplan', rv.id)}>
              View Floor Plans
            </button>
            <button className="rvr-btn rvr-btn--outline rvr-btn--lg" onClick={() => navigate('gallery', rv.id)}>
              View Gallery
            </button>
          </div>
        </div>

        <div className="rvr-detail-specs">
          <h2>Specifications</h2>
          <div className="rvr-specs-grid">
            <div className="rvr-spec-item">
              <span className="rvr-spec-label">Sleeps</span>
              <span className="rvr-spec-value">{rv.sleeps} guests</span>
            </div>
            <div className="rvr-spec-item">
              <span className="rvr-spec-label">Interior</span>
              <span className="rvr-spec-value">{rv.sqft} sq ft</span>
            </div>
            <div className="rvr-spec-item">
              <span className="rvr-spec-label">Dry Weight</span>
              <span className="rvr-spec-value">{rv.dryWeight.toLocaleString()} lbs</span>
            </div>
            <div className="rvr-spec-item">
              <span className="rvr-spec-label">Loaded Weight</span>
              <span className="rvr-spec-value">{rv.loadedWeight.toLocaleString()} lbs</span>
            </div>
            <div className="rvr-spec-item">
              <span className="rvr-spec-label">Power Draw</span>
              <span className="rvr-spec-value">{rv.powerDraw}</span>
            </div>
            <div className="rvr-spec-item">
              <span className="rvr-spec-label">Condition</span>
              <span className="rvr-spec-value">{rv.condition}</span>
            </div>
          </div>
        </div>

        <div className="rvr-detail-amenities">
          <h2>Amenities</h2>
          <div className="rvr-amenity-list">
            {rv.amenities.map((aId) => {
              const am = AMENITIES.find((a) => a.id === aId)
              return am ? (
                <span key={aId} className="rvr-amenity-tag">
                  {am.icon} {am.label}
                </span>
              ) : null
            })}
          </div>
        </div>

        <div className="rvr-detail-desc">
          <h2>About This RV</h2>
          <p>{rv.description}</p>
        </div>

        {reviews.length > 0 && (
          <div className="rvr-detail-reviews-list">
            <h2>Reviews</h2>
            {reviews.map((r) => (
              <div key={r.id} className="rvr-review-card">
                <div className="rvr-review-header">
                  <strong>{r.userName}</strong>
                  <StarRating rating={r.rating} size="sm" />
                </div>
                <p>{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
