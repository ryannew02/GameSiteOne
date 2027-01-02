// src/projects/rv-reservations/components/AdminFleet45Reviews.tsx — Review moderation panel backed by mockApiClient

import { useEffect, useState } from 'react'
import type { SeedReviewItem } from '../data/contentSeed.ts'
import { getApiClient } from '../services/apiFactory.ts'

export function AdminFleet45Reviews() {
  const [reviews, setReviews] = useState<SeedReviewItem[]>([])

  useEffect(() => {
    let active = true
    void getApiClient().listReviews().then((list) => {
      if (active) setReviews(list)
    })
    return () => { active = false }
  }, [])

  return (
    <div className="rvr-gantt-wrap">
      <table className="rvr-ops-table">
        <thead>
          <tr><th>Author</th><th>Trailer</th><th>Rating</th><th>Source</th><th>Date</th><th>Comment</th><th>Moderation</th></tr>
        </thead>
        <tbody>
          {reviews.length === 0 ? (
            <tr><td colSpan={7}>No reviews yet.</td></tr>
          ) : (
            reviews.map((rev) => (
              <tr key={rev.id}>
                <td><strong>{rev.author}</strong></td>
                <td>{rev.unitSlug}</td>
                <td>{'★'.repeat(rev.rating)}</td>
                <td><span className="rvr-tow-badge">{rev.source}</span></td>
                <td>{rev.tripDate}</td>
                <td>{rev.comment}</td>
                <td>
                  <button
                    type="button"
                    className="rvr-btn rvr-btn--ghost rvr-btn--sm"
                    onClick={() => void getApiClient().deleteReview(rev.id).then(setReviews)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
