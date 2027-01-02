// src/projects/rv-reservations/pages/LandingPage.tsx — Hero, search, featured listings & use-case navigation

import { useSyncExternalStore } from 'react'
import { SearchBar, USE_CASES } from '../components/SearchBar.tsx'
import { RVCard } from '../components/RVCard.tsx'
import { getState, navigate, setFilters, subscribe } from '../store.ts'
import type { UseCase } from '../types.ts'

export function LandingPage() {
  const { listings } = useSyncExternalStore(subscribe, getState, getState)
  const featured = listings.filter((rv) => rv.featured)

  const browseUseCase = (id: UseCase) => {
    setFilters({ useCases: [id], search: '' })
    navigate('search')
  }

  return (
    <div className="rvr-landing">
      <section className="rvr-hero">
        <h1 className="rvr-hero-title">Find Your Perfect RV Adventure</h1>
        <p className="rvr-hero-subtitle">
          Browse, compare, and book premium RVs for your next journey
        </p>
        <div className="rvr-hero-search">
          <SearchBar navigateOnSubmit variant="hero" />
        </div>
      </section>

      <section className="rvr-section">
        <div className="rvr-section-header">
          <h2>Featured RVs</h2>
          <button type="button" className="rvr-link" onClick={() => navigate('search')}>
            View All →
          </button>
        </div>
        <div className="rvr-grid">
          {featured.map((rv) => (
            <RVCard key={rv.id} rv={rv} />
          ))}
        </div>
      </section>

      <section className="rvr-section">
        <h2>Browse by Use Case</h2>
        <div className="rvr-usecase-grid">
          {USE_CASES.map((uc) => (
            <button
              key={uc.id}
              type="button"
              className="rvr-usecase-card"
              onClick={() => browseUseCase(uc.id)}
            >
              <span className="rvr-usecase-icon" aria-hidden="true">{uc.icon}</span>
              <strong>{uc.label}</strong>
              <span>{uc.desc}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
