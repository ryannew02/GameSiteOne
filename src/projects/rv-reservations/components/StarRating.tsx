// src/projects/rv-reservations/components/StarRating.tsx — Display or interactive 5-star rating

import { useState } from 'react'

interface StarRatingProps {
  rating: number
  onChange?: (rating: number) => void
  size?: 'sm' | 'md' | 'lg'
  readonly?: boolean
}

export function StarRating({ rating, onChange, size = 'md', readonly = false }: StarRatingProps) {
  const [hover, setHover] = useState(0)

  const sizeClass = `rvr-stars--${size}`
  const stars = [1, 2, 3, 4, 5]

  return (
    <div
      className={`rvr-stars ${sizeClass}`}
      aria-label={`Rated ${rating.toFixed(1)} out of 5 stars`}
    >
      {stars.map((star) => {
        const filled = !readonly && hover ? star <= hover : star <= Math.round(rating)
        return (
          <button
            key={star}
            type="button"
            className={`rvr-star${filled ? ' rvr-star--filled' : ''}`}
            onClick={() => !readonly && onChange?.(star)}
            onMouseEnter={() => !readonly && setHover(star)}
            onMouseLeave={() => !readonly && setHover(0)}
            disabled={readonly}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            &#9733;
          </button>
        )
      })}
      <span className="rvr-stars-value">{rating.toFixed(1)}</span>
    </div>
  )
}
