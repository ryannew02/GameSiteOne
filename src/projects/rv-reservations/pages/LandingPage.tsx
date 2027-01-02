// src/projects/rv-reservations/pages/LandingPage.tsx — Photo-first storytelling homepage for Zephyrhills RV Rentals

import { useState } from 'react'
import {
  CampfireReviewsStrip,
  HomeComfortsStrip,
  LifeOnTheRoadMosaic,
  OurStorySection,
} from '../components/LandingStorySections.tsx'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { FLEET_45 } from '../data/fleet45.ts'
import { SITE_PHOTOS } from '../data/photoBank.ts'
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
  const luxuryUnit = FLEET_45.find((u) => u.luxuryCollection)

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPendingInventoryFilter({ checkIn, checkOut, guests, towClass })
    navigate('search')
  }

  return (
    <div className="rvr-story-stack">
      <section className="rvr-story-hero" aria-label="Welcome hero">
        <img
          src={SITE_PHOTOS.heroSunset}
          alt="Travel trailer parked along a peaceful Florida pasture road beneath Spanish-moss oak trees at sunset"
          className="rvr-story-hero-img"
        />
        <div className="rvr-story-hero-scrim" aria-hidden="true" />
        <div className="rvr-story-hero-inner">
          <div className="rvr-story-hero-meta">
            <span>Zephyrhills, Florida</span>
            <span aria-hidden="true">·</span>
            <span>Tampa Bay, Gulf Coast &amp; Ocala / WEC</span>
            <span aria-hidden="true">·</span>
            <a href={BUSINESS_CONFIG.canonicalPhoneHref} style={{ color: '#fffdf9', fontWeight: 700, textDecoration: 'none' }}>
              {BUSINESS_CONFIG.canonicalPhone}
            </a>
          </div>
          <h1>Feel at home under Florida skies</h1>
          <p className="rvr-story-hero-lead">
            Clean, family-ready travel trailers from a neighborly Zephyrhills team. Hitch up for the weekend
            or let us deliver and set up right at your site — including free delivery to Ocala / WEC on 14+ nights.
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
              <label htmlFor="rvr-hero-guests">Sleeps</label>
              <select id="rvr-hero-guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
                {[2, 4, 5, 6, 8].map((n) => (
                  <option key={n} value={n}>{n}+ Guests</option>
                ))}
              </select>
            </div>
            <div className="rvr-form-group" style={{ margin: 0 }}>
              <label htmlFor="rvr-hero-tow">Tow Class</label>
              <select id="rvr-hero-tow" value={towClass} onChange={(e) => setTowClass(e.target.value as TowClass | 'all')}>
                <option value="all">Any Tow Class</option>
                <option value="midsize-suv">Midsize SUV Towable</option>
                <option value="half-ton">Half-Ton Truck</option>
                <option value="three-quarter-ton">3/4-Ton+ Truck</option>
                <option value="delivery-only">Delivery Only</option>
              </select>
            </div>
            <button type="submit" className="rvr-btn-amber" style={{ padding: '11px 20px', whiteSpace: 'nowrap' }}>
              Find Your Camper →
            </button>
          </form>
        </div>
      </section>

      <OurStorySection />

      <section aria-labelledby="rvr-featured-title">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
          <div>
            <p className="rvr-eyebrow">Ready to Roll</p>
            <h2 id="rvr-featured-title" className="rvr-display-heading" style={{ margin: 0, fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)' }}>
              Featured Homes on Wheels
            </h2>
          </div>
          <button type="button" className="rvr-link" onClick={() => navigate('search')}>
            View all {BUSINESS_CONFIG.fleetCountTarget} units →
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 18 }}>
          {featured.map((unit) => {
            const media = unit.media[0]
            return (
              <article key={unit.id} className="rvr-story-card">
                <div className="rvr-card-media-16x10" style={{ background: media?.placeholderGradient }}>
                  {media?.url && <img src={media.url} alt={media.alt} loading="lazy" />}
                  <div className="rvr-media-scrim">
                    <span>{unit.year} {unit.make}</span>
                    {unit.luxuryCollection && (
                      <span style={{ background: 'var(--rvr-amber-600)', padding: '2px 8px', borderRadius: 999, fontSize: '0.7rem' }}>
                        Luxury
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ padding: 15, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                  <span className="rvr-tow-badge" style={{ alignSelf: 'flex-start' }}>
                    {TOW_CLASS_LABELS[unit.specs.towClass]}
                  </span>
                  <h3 className="rvr-display-heading" style={{ margin: '2px 0 0', fontSize: '1.16rem' }}>
                    {unit.nickname}
                  </h3>
                  <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.88rem' }}>
                    Sleeps {unit.specs.sleeps} · {unit.specs.lengthFt} ft · {unit.specs.dryWeightLbs.toLocaleString()} lbs dry
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: 8 }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--rvr-bark-900)' }}>
                      {formatNightlyRate(unit.baseNightlyRateCents)}
                    </strong>
                    <button type="button" className="rvr-btn-teal" style={{ padding: '8px 14px', fontSize: '0.85rem' }} onClick={() => navigate('detail', unit.slug)}>
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <HomeComfortsStrip />

      <section className="rvr-story-split" aria-labelledby="rvr-lux-title">
        <div>
          <p className="rvr-eyebrow">Extended Stays &amp; Ocala / WEC</p>
          <h2 id="rvr-lux-title" className="rvr-display-heading" style={{ margin: '0 0 12px', fontSize: 'clamp(1.5rem, 2.8vw, 2.15rem)' }}>
            Stretch out on longer horse-show &amp; snowbird stays
          </h2>
          <p style={{ margin: '0 0 16px', color: 'var(--rvr-muted)', lineHeight: 1.65 }}>
            Our Luxury Collection brings residential seating, generous kitchens, and spacious slide-outs directly
            to your pad — with <strong>FREE delivery &amp; setup to Ocala / World Equestrian Center</strong> on{' '}
            {BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights}+ night bookings.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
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
            {luxuryUnit && (
              <button type="button" className="rvr-btn rvr-btn--ghost" onClick={() => navigate('detail', luxuryUnit.slug)}>
                Tour {luxuryUnit.nickname}
              </button>
            )}
          </div>
        </div>
        <div className="rvr-story-photo-frame">
          <img
            src={SITE_PHOTOS.interiorLounge}
            alt="Spacious camper interior lounge with leather sofa, booth dinette, and large windows"
            loading="lazy"
          />
          <span className="rvr-story-note">Residential Lounge &amp; Booth Dinette</span>
        </div>
      </section>

      <LifeOnTheRoadMosaic />

      <CampfireReviewsStrip />

      <section className="rvr-photo-banner" aria-labelledby="rvr-cta-title">
        <img
          src={SITE_PHOTOS.storyTwilightColeman}
          alt="Warmly lit Coleman travel trailer glowing peacefully beneath a starry twilight sky"
          loading="lazy"
        />
        <div className="rvr-photo-banner-scrim" aria-hidden="true" />
        <div className="rvr-photo-banner-body">
          <p className="rvr-eyebrow" style={{ color: '#f8d8b2' }}>Questions Before You Hitch?</p>
          <h2 id="rvr-cta-title" className="rvr-display-heading" style={{ color: '#fffdf9', margin: '0 0 10px', fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>
            Let’s plan your next Florida getaway
          </h2>
          <p style={{ margin: '0 0 18px', color: '#ede5d8', fontSize: '1rem', lineHeight: 1.55 }}>
            Need help matching a trailer to your SUV, planning an Ocala WEC delivery, or booking a monthly snowbird
            rate? Call Brandon &amp; the Zephyrhills team directly at {BUSINESS_CONFIG.canonicalPhone}.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="rvr-btn-amber" onClick={() => navigate('contact')}>
              Request a Custom Quote
            </button>
            <a
              href={BUSINESS_CONFIG.canonicalPhoneHref}
              className="rvr-btn rvr-btn--ghost"
              style={{ textDecoration: 'none', background: 'rgba(255,253,249,0.14)', color: '#fffdf9', borderColor: 'rgba(255,253,249,0.45)' }}
            >
              Call {BUSINESS_CONFIG.canonicalPhone}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
