// src/projects/rv-reservations/components/RVCard.tsx — Listing card

import { navigate } from '../store.ts'
import { buildPath } from '../router.ts'
import type { RVListing } from '../types.ts'

interface RVCardProps {
  rv: RVListing
}

export function RVCard({ rv }: RVCardProps) {
  const handleNavigate = () => {
    navigate('detail', rv.id)
  }

  return (
    <button className="rvr-card" onClick={handleNavigate}>
      <div className="rvr-card-gallery">
        <div
          className="rvr-card-thumb"
          style={{ background: rv.galleryColors[0] }}
        />
        <span className="rvr-card-badge">{rv.year}</span>
      </div>

      <div className="rvr-card-body">
        <div className="rvr-card-header">
          <h3 className="rvr-card-title">{rv.name}</h3>
          <span className="rvr-card-make">{rv.make} {rv.model}</span>
        </div>

        <div className="rvr-card-specs">
          <span className="rvr-spec">
            <span className="rvr-spec-icon">🛏️</span>
            {rv.sleeps} sleeps
          </span>
          <span className="rvr-spec">
            <span className="rvr-spec-icon">📐</span>
            {rv.sqft} sqft
          </span>
          <span className="rvr-spec">
            <span className="rvr-spec-icon">⭐</span>
            {rv.rating}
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
    </button>
  )
}
