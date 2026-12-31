// src/projects/rv-reservations/components/SearchBar.tsx — Search input + quick filter chips

import { useState } from 'react'
import { setFilters, setSearchQuery, getState } from '../store.ts'
import type { UseCase } from '../types.ts'

const USE_CASES: { id: UseCase; label: string; icon: string }[] = [
  { id: 'family-trip', label: 'Family Trip', icon: '👨‍👩‍👧‍👦' },
  { id: 'off-grid', label: 'Off-Grid', icon: '🏕️' },
  { id: 'luxury', label: 'Luxury', icon: '✨' },
  { id: 'pet-friendly', label: 'Pet Friendly', icon: '🐾' },
  { id: 'full-time', label: 'Full-Time', icon: '🏠' },
  { id: 'weekend-camping', label: 'Weekend', icon: '🚗' },
]

interface SearchBarProps {
  compact?: boolean
}

export function SearchBar({ compact = false }: SearchBarProps) {
  const [query, setQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(query)
    setFilters({ search: query })
  }

  const toggleUseCase = (uc: UseCase) => {
    const { filters } = getState()
    const current = filters.useCases
    const next = current.includes(uc)
      ? current.filter((c) => c !== uc)
      : [...current, uc]
    setFilters({ useCases: next })
  }

  if (compact) {
    return (
      <form onSubmit={handleSearch} className="rvr-search-bar rvr-search-bar--compact">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search RVs by name, make, or model..."
          className="rvr-search-input"
        />
        <button type="submit" className="rvr-btn rvr-btn--primary">
          Search
        </button>
      </form>
    )
  }

  return (
    <div className="rvr-search-bar">
      <form onSubmit={handleSearch} className="rvr-search-bar__main">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search RVs by name, make, or model..."
          className="rvr-search-input"
        />
        <button type="submit" className="rvr-btn rvr-btn--primary">
          Search
        </button>
      </form>

      <div className="rvr-usecase-chips">
        {USE_CASES.map((uc) => (
          <button
            key={uc.id}
            type="button"
            className={`rvr-chip${getState().filters.useCases.includes(uc.id) ? ' rvr-chip--active' : ''}`}
            onClick={() => toggleUseCase(uc.id)}
          >
            <span>{uc.icon}</span>
            <span>{uc.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
