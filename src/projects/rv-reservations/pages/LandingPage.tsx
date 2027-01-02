// src/projects/rv-reservations/pages/LandingPage.tsx — Coastal Campers hero, quick search & spotlights

import { useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { FLEET_45 } from '../data/fleet45.ts'
import { getTodayLocalIso } from '../dateUtils.ts'
import { addDaysIso } from '../services/availabilityService.ts'
import { formatNightlyRate, TOW_CLASS_LABELS } from '../services/formatters.ts'
import { setPendingInventoryFilter } from '../services/inventoryNavState.ts'
import { navigate } from '../store.ts'
import type { TowClass } from '../typesFleet.ts'

export function LandingPage() {
  const today = getTodayLocalIso()
  const [checkIn, setCheckIn] = useState(addDaysIso(today, 3))
  const [checkOut, setCheckOut] = useState(addDaysIso(today, 7))
  const [guests, setGuests] = useState(4)
  const [towClass, setTowClass] = useState<TowClass | 'all'>('all')

  const featured = FLEET_45.filter((u) => u.featured).slice(0, 4)
  const luxuryUnits = FLEET_45.filter((u) => u.luxuryCollection).slice(0, 3)

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPendingInventoryFilter({ checkIn, checkOut, guests, towClass })
    navigate('search')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
      {/* TODO(review): replace CSS hero gradient with high-res CDN RV photography */}
      <section className="rvr-brand-hero">
        <div className="rvr-brand-pill">
          ★ {BUSINESS_CONFIG.serviceAreaSummary}
        </div>
        <h1>{BUSINESS_CONFIG.brandName} — Florida RV &amp; Trailer Rentals</h1>
        <p style={{ maxWidth: 660, color: '#e2e8f0', fontSize: '1.08rem', margin: 0 }}>
          {BUSINESS_CONFIG.tagline}. Browse our {BUSINESS_CONFIG.fleetCountTarget}-unit fleet with transparent
          pricing, easy self-tow options, and FREE delivery to Ocala / World Equestrian Center on 14+ night stays.
        </p>

        <form onSubmit={handleQuickSearch} className="rvr-quick-search" aria-label="Quick availability search">
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="rvr-hero-in">Check-In</label>
            <input id="rvr-hero-in" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          </div>
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="rvr-hero-out">Check-Out</label>
            <input id="rvr-hero-out" type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
          </div>
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="rvr-hero-guests">Guests</label>
            <select id="rvr-hero-guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
              {[2, 4, 5, 6, 8].map((n) => (
                <option key={n} value={n}>{n}+ Sleeps</option>
              ))}
            </select>
          </div>
          <div className="rvr-form-group" style={{ margin: 0 }}>
            <label htmlFor="rvr-hero-tow">Tow Class</label>
            <select id="rvr-hero-tow" value={towClass} onChange={(e) => setTowClass(e.target.value as TowClass | 'all')}>
              <option value="all">Any Tow Class / Delivery</option>
              <option value="midsize-suv">Midsize SUV Towable</option>
              <option value="half-ton">Half-Ton Truck</option>
              <option value="three-quarter-ton">3/4-Ton+ Truck</option>
              <option value="delivery-only">Delivery Only</option>
            </select>
          </div>
          <button type="submit" className="rvr-btn-teal">Search Fleet →</button>
        </form>
      </section>

      <section aria-labelledby="rvr-why-title">
        <h2 id="rvr-why-title" className="rvr-display-heading" style={{ marginBottom: 14 }}>Why Rent With {BUSINESS_CONFIG.brandName}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
          {[
            { icon: '🧼', title: 'Sanitized Gear Included', body: 'Hoses, surge protector, leveling blocks, camp chairs & basic kitchenware included.' },
            { icon: '🐕', title: 'Dog Friendly', body: `Bring your pup for $${BUSINESS_CONFIG.fees.petFeeCents / 100}/trip (dogs only; no cats or exotics).` },
            { icon: '🏇', title: 'Ocala / WEC Delivery', body: `Free delivery & setup at World Equestrian Center on ${BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights}+ night stays.` },
            { icon: '🎖️', title: 'Hero & Long-Term Savings', body: `${BUSINESS_CONFIG.discounts.heroPct}% hero discount (3+ nights) or ${BUSINESS_CONFIG.discounts.longTermPct}% auto long-term discount (${BUSINESS_CONFIG.discounts.longTermMinNights}+ nights).` },
          ].map((item) => (
            <div key={item.title} style={{ background: '#fff', border: '1px solid var(--rvr-slate-border)', borderRadius: 12, padding: 18 }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 6 }} aria-hidden="true">{item.icon}</div>
              <h3 style={{ margin: '0 0 6px', fontSize: '1.05rem' }}>{item.title}</h3>
              <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.9rem' }}>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="rvr-featured-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 id="rvr-featured-title" className="rvr-display-heading" style={{ margin: 0 }}>Featured Coastal Fleet</h2>
          <button type="button" className="rvr-link" onClick={() => navigate('search')}>View all 45 units →</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
          {featured.map((unit) => (
            <article key={unit.id} style={{ background: '#fff', border: '1px solid var(--rvr-slate-border)', borderRadius: 12, overflow: 'hidden' }}>
              <div className="rvr-card-media-16x10" style={{ background: unit.media[0]?.placeholderGradient }}>
                <span>{unit.year} {unit.make}</span>
              </div>
              <div style={{ padding: 14 }}>
                <span className="rvr-tow-badge">{TOW_CLASS_LABELS[unit.specs.towClass]}</span>
                <h3 style={{ margin: '8px 0 4px' }}>{unit.nickname}</h3>
                <p style={{ margin: '0 0 10px', color: 'var(--rvr-muted)', fontSize: '0.88rem' }}>
                  Sleeps {unit.specs.sleeps} · {unit.specs.lengthFt} ft · {unit.specs.dryWeightLbs.toLocaleString()} lbs dry
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{formatNightlyRate(unit.baseNightlyRateCents)}</strong>
                  <button type="button" className="rvr-btn-teal" onClick={() => navigate('detail', unit.slug)}>View Details</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section style={{ background: 'var(--rvr-navy-900)', color: '#fff', borderRadius: 16, padding: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="rvr-brand-pill" style={{ marginBottom: 8 }}>Luxury Collection</span>
            <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--rvr-font-display)' }}>Upgraded Comfort for Extended Stays</h2>
            <p style={{ margin: 0, color: '#cbd5e1' }}>
              Featuring {luxuryUnits.map((u) => u.nickname).join(', ')} — ideal for WEC Ocala &amp; Gulf Coast resorts.
            </p>
          </div>
          <button
            type="button"
            className="rvr-btn-amber"
            onClick={() => {
              setPendingInventoryFilter({ luxuryOnly: true })
              navigate('search')
            }}
          >
            Explore Luxury Collection →
          </button>
        </div>
      </section>

      <section style={{ background: 'var(--rvr-sand-100)', border: '1px solid var(--rvr-slate-border)', borderRadius: 14, padding: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 className="rvr-display-heading" style={{ margin: '0 0 4px' }}>Need a WEC Ocala, Monthly, or Delivery Quote?</h2>
          <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
            Call {BUSINESS_CONFIG.canonicalPhone} or send your dates — our Zephyrhills team replies quickly.
          </p>
        </div>
        <button type="button" className="rvr-btn-teal" onClick={() => navigate('contact')}>Request a Quote</button>
      </section>
    </div>
  )
}
