// src/projects/rv-reservations/pages/SearchPage.tsx — Filters + results grid

import { useState, useMemo } from 'react'
import { SearchBar } from '../components/SearchBar.tsx'
import { RVCard } from '../components/RVCard.tsx'
import { getFilteredRVs, getState, setFilters } from '../store.ts'
import { AMENITIES } from '../data.ts'

export function SearchPage() {
  const rvList = getFilteredRVs()
  const { filters } = getState()
  const [showFilters, setShowFilters] = useState(false)

  const toggleAmenity = (amenityId: string) => {
    const current = filters.amenities
    const next = current.includes(amenityId)
      ? current.filter((a) => a !== amenityId)
      : [...current, amenityId]
    setFilters({ amenities: next })
  }

  return (
    <div className="rvr-search-page">
      <div className="rvr-search-page__header">
        <h1>Search RVs</h1>
        <SearchBar />
        <button className="rvr-btn rvr-btn--ghost" onClick={() => setShowFilters(!showFilters)}>
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      <div className="rvr-search-layout">
        <aside className={`rvr-search-filters${showFilters ? ' rvr-search-filters--open' : ''}`}>
          <div className="rvr-filter-group">
            <h3>Sleeps</h3>
            <select
              className="rvr-select"
              value={filters.sleeps}
              onChange={(e) => setFilters({ sleeps: Number(e.target.value) })}
            >
              <option value={0}>Any</option>
              {[2, 4, 5, 6, 7, 8, 10].map((n) => (
                <option key={n} value={n}>{n}+</option>
              ))}
            </select>
          </div>

          <div className="rvr-filter-group">
            <h3>Price/Day</h3>
            <div className="rvr-range">
              <input
                type="range" min={50} max={600} step={25}
                value={filters.priceRange[1]}
                onChange={(e) => setFilters({ priceRange: [0, Number(e.target.value)] })}
              />
              <span>Up to ${filters.priceRange[1]}</span>
            </div>
          </div>

          <div className="rvr-filter-group">
            <h3>Amenities</h3>
            <div className="rvr-amenity-grid">
              {AMENITIES.map((a) => (
                <label key={a.id} className="rvr-amenity-chip">
                  <input
                    type="checkbox"
                    checked={filters.amenities.includes(a.id)}
                    onChange={() => toggleAmenity(a.id)}
                  />
                  <span>{a.icon} {a.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rvr-filter-group">
            <h3>Sort By</h3>
            <select
              className="rvr-select"
              value={filters.sortBy}
              onChange={(e) => setFilters({ sortBy: e.target.value as 'price-asc' | 'price-desc' | 'rating' | 'newest' })}
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </aside>

        <main className="rvr-search-results">
          <p className="rvr-search-count">{rvList.length} RV{rvList.length !== 1 ? 's' : ''} found</p>
          <div className="rvr-grid">
            {rvList.map((rv) => (
              <RVCard key={rv.id} rv={rv} />
            ))}
          </div>
          {rvList.length === 0 && (
            <div className="rvr-empty">
              <p>No RVs match your filters. Try adjusting your search.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
