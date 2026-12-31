// src/projects/rv-reservations/components/StarRating.tsx — Interactive 5-star rating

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
    <div className={`rvr-stars ${sizeClass}`}>
      {stars.map((star) => {
        const filled = hover ? star <= (hover || rating) : star <= Math.round(rating)
        return (
          <button
            key={star}
            type={readonly ? 'button' : 'button'}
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
