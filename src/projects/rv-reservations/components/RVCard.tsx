// src/projects/rv-reservations/components/RVCard.tsx — Semantic listing card with stretched title trigger

import { getRatingSummary, navigate } from '../store.ts'
import type { RVListing } from '../types.ts'

interface RVCardProps {
  rv: RVListing
}

export function RVCard({ rv }: RVCardProps) {
  const { average, totalCount } = getRatingSummary(rv)

  return (
    <article className="rvr-card">
      <div className="rvr-card-gallery">
        <div
          className="rvr-card-thumb"
          style={{ background: rv.galleryColors[0] }}
        >
          <span className="rvr-card-caption">{rv.condition}</span>
        </div>
        <span className="rvr-card-badge">{rv.year}</span>
      </div>

      <div className="rvr-card-body">
        <div>
          <h3 className="rvr-card-title">
            <button
              type="button"
              className="rvr-card-title-btn"
              onClick={() => navigate('detail', rv.id)}
            >
              {rv.name}
            </button>
          </h3>
          <span className="rvr-card-make">{rv.make} {rv.model}</span>
        </div>

        <div className="rvr-card-specs">
          <span className="rvr-spec">
            <span aria-hidden="true">🛏️</span>
            {rv.sleeps} sleeps
          </span>
          <span className="rvr-spec">
            <span aria-hidden="true">📐</span>
            {rv.sqft} sqft
          </span>
          <span className="rvr-spec">
            <span aria-hidden="true">⭐</span>
            {average.toFixed(1)} ({totalCount})
          </span>
        </div>

        <div className="rvr-card-footer">
          <span className="rvr-card-price">
            <strong>${rv.pricePerDay}</strong>
            <span>/day</span>
          </span>
          <span className="rvr-card-uses">
            {rv.useCases.slice(0, 2).map((uc) => (
              <span key={uc} className="rvr-chip rvr-chip--sm">{uc.replace(/-/g, ' ')}</span>
            ))}
          </span>
        </div>
      </div>
    </article>
  )
}
