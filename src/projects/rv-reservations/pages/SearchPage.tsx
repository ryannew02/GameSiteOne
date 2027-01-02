// src/projects/rv-reservations/pages/SearchPage.tsx — Collapsible filters + reactive results grid

import { useState, useSyncExternalStore } from 'react'
import { SearchBar } from '../components/SearchBar.tsx'
import { RVCard } from '../components/RVCard.tsx'
import { DEFAULT_FILTERS, getFilteredRVs, getState, resetFilters, setFilters, subscribe } from '../store.ts'
import { AMENITIES } from '../data.ts'

export function SearchPage() {
  const { filters } = useSyncExternalStore(subscribe, getState, getState)
  const rvList = getFilteredRVs()
  const [filtersOpen, setFiltersOpen] = useState(true)

  const toggleAmenity = (amenityId: string) => {
    const current = filters.amenities
    const next = current.includes(amenityId)
      ? current.filter((a) => a !== amenityId)
      : [...current, amenityId]
    setFilters({ amenities: next })
  }

  const hasActiveFilters =
    filters.search !== '' ||
    filters.useCases.length > 0 ||
    filters.sleeps > 0 ||
    filters.priceRange[1] < DEFAULT_FILTERS.priceRange[1] ||
    filters.sqftRange[1] < DEFAULT_FILTERS.sqftRange[1] ||
    filters.amenities.length > 0

  return (
    <div className="rvr-search-page">
      <div className="rvr-search-page__header">
        <h1>Search RVs</h1>
        <SearchBar />
        <div className="rvr-search-toolbar">
          <p className="rvr-search-count">{rvList.length} RV{rvList.length !== 1 ? 's' : ''} found</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {hasActiveFilters && (
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={resetFilters}>
                Clear Filters
              </button>
            )}
            <button
              type="button"
              className="rvr-btn rvr-btn--ghost rvr-btn--sm"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              {filtersOpen ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
        </div>
      </div>

      <div className="rvr-search-layout">
        <aside className={`rvr-search-filters${filtersOpen ? '' : ' rvr-search-filters--collapsed'}`}>
          <div className="rvr-filter-group">
            <h3>Sleeps</h3>
            <select
              className="rvr-select"
              value={filters.sleeps}
              onChange={(e) => setFilters({ sleeps: Number(e.target.value) })}
              aria-label="Minimum sleeps"
            >
              <option value={0}>Any</option>
              {[2, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>{n}+</option>
              ))}
            </select>
          </div>

          <div className="rvr-filter-group">
            <h3>Price / Day</h3>
            <div className="rvr-range">
              <input
                type="range"
                min={100}
                max={600}
                step={25}
                value={Math.min(600, filters.priceRange[1])}
                onChange={(e) => setFilters({ priceRange: [0, Number(e.target.value)] })}
                aria-label="Maximum price per day"
              />
              <span>Up to ${filters.priceRange[1]}/day</span>
            </div>
          </div>

          <div className="rvr-filter-group">
            <h3>Interior Size</h3>
            <div className="rvr-range">
              <input
                type="range"
                min={100}
                max={500}
                step={25}
                value={Math.min(500, filters.sqftRange[1])}
                onChange={(e) => setFilters({ sqftRange: [0, Number(e.target.value)] })}
                aria-label="Maximum square feet"
              />
              <span>Up to {filters.sqftRange[1]} sq ft</span>
            </div>
          </div>

          <div className="rvr-filter-group">
            <h3>Sort By</h3>
            <select
              className="rvr-select"
              value={filters.sortBy}
              onChange={(e) => setFilters({ sortBy: e.target.value as 'price-asc' | 'price-desc' | 'rating' | 'newest' })}
              aria-label="Sort results by"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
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
        </aside>

        <section className="rvr-search-results" aria-label="Search results">
          {rvList.length > 0 ? (
            <div className="rvr-grid">
              {rvList.map((rv) => (
                <RVCard key={rv.id} rv={rv} />
              ))}
            </div>
          ) : (
            <div className="rvr-empty">
              <p>No RVs match your filters. Try adjusting your search.</p>
              <button type="button" className="rvr-btn rvr-btn--outline" onClick={resetFilters}>
                Reset All Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
