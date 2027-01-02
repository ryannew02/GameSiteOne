// src/projects/rv-reservations/components/SearchBar.tsx — Search input + quick filter chips

import { useState, useSyncExternalStore } from 'react'
import { getState, navigate, setFilters, setSearchQuery, subscribe } from '../store.ts'
import type { UseCase } from '../types.ts'

export const USE_CASES: { id: UseCase; label: string; icon: string; desc: string }[] = [
  { id: 'family-trip', label: 'Family Trip', icon: '👨‍👩‍👧‍👦', desc: 'Spacious RVs for the whole family' },
  { id: 'off-grid', label: 'Off-Grid', icon: '🏕️', desc: 'Solar-powered adventures' },
  { id: 'luxury', label: 'Luxury', icon: '✨', desc: 'Premium comfort on wheels' },
  { id: 'pet-friendly', label: 'Pet Friendly', icon: '🐾', desc: 'Bring pets along' },
  { id: 'full-time', label: 'Full-Time', icon: '🏠', desc: 'Built for extended travel' },
  { id: 'weekend-camping', label: 'Weekend', icon: '🚗', desc: 'Easy quick getaways' },
]

interface SearchBarProps {
  compact?: boolean
  navigateOnSubmit?: boolean
  variant?: 'default' | 'hero'
}

export function SearchBar({
  compact = false,
  navigateOnSubmit = false,
  variant = 'default',
}: SearchBarProps) {
  const { filters } = useSyncExternalStore(subscribe, getState, getState)
  const [prevSearch, setPrevSearch] = useState(filters.search)
  const [query, setQuery] = useState(filters.search)

  // Sync local input when filters are cleared or updated elsewhere without an effect
  if (prevSearch !== filters.search) {
    setPrevSearch(filters.search)
    setQuery(filters.search)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(query)
    if (navigateOnSubmit) navigate('search')
  }

  const toggleUseCase = (uc: UseCase) => {
    const current = filters.useCases
    const next = current.includes(uc)
      ? current.filter((c) => c !== uc)
      : [...current, uc]
    setFilters({ useCases: next })
    if (navigateOnSubmit) navigate('search')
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
          aria-label="Search RVs"
        />
        <button type="submit" className="rvr-btn rvr-btn--primary">Search</button>
      </form>
    )
  }

  const heroClass = variant === 'hero' ? ' rvr-chip--hero' : ''

  return (
    <div className="rvr-search-bar">
      <form onSubmit={handleSearch} className="rvr-search-bar__main">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search RVs by name, make, model, or keyword..."
          className="rvr-search-input"
          aria-label="Search RVs"
        />
        <button type="submit" className="rvr-btn rvr-btn--primary">Search</button>
      </form>

      <div className="rvr-usecase-chips">
        {USE_CASES.map((uc) => {
          const active = filters.useCases.includes(uc.id)
          return (
            <button
              key={uc.id}
              type="button"
              className={`rvr-chip${heroClass}${active ? ' rvr-chip--active' : ''}`}
              onClick={() => toggleUseCase(uc.id)}
              aria-pressed={active}
            >
              <span aria-hidden="true">{uc.icon}</span>
              <span>{uc.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
