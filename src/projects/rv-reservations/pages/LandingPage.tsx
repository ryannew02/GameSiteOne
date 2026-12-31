// src/projects/rv-reservations/pages/LandingPage.tsx — Hero, search, featured listings

import { SearchBar } from '../components/SearchBar.tsx'
import { RVCard } from '../components/RVCard.tsx'
import { getAllRVListings } from '../data.ts'
import { navigate } from '../store.ts'

export function LandingPage() {
  const featured = getAllRVListings().filter((rv) => rv.featured)

  return (
    <div className="rvr-landing">
      <section className="rvr-hero">
        <h1 className="rvr-hero-title">Find Your Perfect RV Adventure</h1>
        <p className="rvr-hero-subtitle">
          Browse, compare, and book premium RVs for your next journey
        </p>
        <div className="rvr-hero-search">
          <SearchBar />
        </div>
      </section>

      <section className="rvr-section">
        <div className="rvr-section-header">
          <h2>Featured RVs</h2>
          <button className="rvr-link" onClick={() => navigate('search')}>View All</button>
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
          {[
            { icon: '👨‍👩‍👧‍👦', label: 'Family Trips', desc: 'Spacious RVs for the whole family' },
            { icon: '🏕️', label: 'Off-Grid', desc: 'Solar-powered adventures' },
            { icon: '✨', label: 'Luxury', desc: 'Premium comfort on wheels' },
            { icon: '🐾', label: 'Pet Friendly', desc: 'Bring Fido along' },
            { icon: '🏠', label: 'Full-Time', desc: 'Live the dream' },
            { icon: '🚗', label: 'Weekend', desc: 'Quick getaways nearby' },
          ].map((uc) => (
            <button key={uc.label} className="rvr-usecase-card">
              <span className="rvr-usecase-icon">{uc.icon}</span>
              <strong>{uc.label}</strong>
              <span>{uc.desc}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
