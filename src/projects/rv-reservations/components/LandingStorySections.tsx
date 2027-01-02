// src/projects/rv-reservations/components/LandingStorySections.tsx — Editorial story, lifestyle & mosaic bands

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { REVIEWS_SEED } from '../data/contentSeed.ts'
import { SITE_PHOTOS } from '../data/photoBank.ts'
import { navigate } from '../store.ts'

export function OurStorySection() {
  return (
    <section className="rvr-story-split" aria-labelledby="rvr-story-title">
      <div className="rvr-story-photo-frame">
        <img
          src={SITE_PHOTOS.storyFleetLawn}
          alt="Zephyrhills RV Rentals travel trailers lined up on lush green Florida pasture at sunset"
          loading="lazy"
        />
        <span className="rvr-story-note">Zephyrhills, Florida · Real Local Lot</span>
      </div>
      <div>
        <p className="rvr-eyebrow">Hometown Hospitality</p>
        <h2 id="rvr-story-title" className="rvr-display-heading" style={{ margin: '0 0 14px', fontSize: 'clamp(1.6rem, 3vw, 2.25rem)' }}>
          Clean campers, real people, and zero big-box runaround
        </h2>
        <p style={{ margin: '0 0 12px', color: 'var(--rvr-muted)', fontSize: '1.02rem', lineHeight: 1.65 }}>
          When you pick up from our Dogwood Street base in Zephyrhills, you meet the folks who actually clean,
          inspect, and walk through every trailer before your wheels hit the road. No call centers — just straight
          answers, honest pricing, and a camper stocked like home.
        </p>
        <p style={{ margin: '0 0 18px', color: 'var(--rvr-muted)', fontSize: '0.96rem', lineHeight: 1.6 }}>
          Whether you are sneaking out to Hillsborough River State Park for the weekend, chasing Gulf sunsets near
          Fort DeSoto, or spending two weeks at the World Equestrian Center in Ocala, we help you roll out ready.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="rvr-btn-teal" onClick={() => navigate('search')}>
            Browse Available Campers →
          </button>
          <a
            href={BUSINESS_CONFIG.canonicalPhoneHref}
            className="rvr-btn rvr-btn--ghost"
            style={{ textDecoration: 'none' }}
          >
            Call {BUSINESS_CONFIG.canonicalPhone}
          </a>
        </div>
      </div>
    </section>
  )
}

export function HomeComfortsStrip() {
  const highlights = [
    {
      photo: SITE_PHOTOS.storyOutdoorKitchen,
      alt: 'Travel trailer with open outdoor kitchen under shaded Florida trees',
      label: 'Included Essentials',
      title: 'Stocked for Easy Setup',
      body: 'Every camper includes sanitized hoses, surge protector, leveling blocks, camp chairs, cookware, and a coffee maker.',
    },
    {
      photo: SITE_PHOTOS.interiorLiving,
      alt: 'Warm wood-trimmed camper galley kitchen and cozy booth dinette',
      label: 'Feels Like Home',
      title: 'Cozy Wood Interiors',
      body: 'Warm cabinetry, comfortable seating, cold A/C, and room for the whole crew — dogs welcome for $75/trip.',
    },
    {
      photo: SITE_PHOTOS.storyFlagLot,
      alt: 'American flag flying above travel trailers on green Florida lawn',
      label: 'Local & Military Friendly',
      title: 'Honest Hometown Rates',
      body: `${BUSINESS_CONFIG.discounts.heroPct}% hero discount (3+ nights), ${BUSINESS_CONFIG.discounts.longTermPct}% long-term stays (${BUSINESS_CONFIG.discounts.longTermMinNights}+ nights), and free Ocala WEC delivery at ${BUSINESS_CONFIG.discounts.ocalaFreeDeliveryMinNights}+ nights.`,
    },
  ]

  return (
    <section className="rvr-story-band" aria-labelledby="rvr-comforts-title">
      <div style={{ marginBottom: 20 }}>
        <p className="rvr-eyebrow">Made for Real Weekends</p>
        <h2 id="rvr-comforts-title" className="rvr-display-heading" style={{ margin: 0, fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)' }}>
          Everything packed so you can just enjoy the fire
        </h2>
      </div>
      <div className="rvr-photo-trio">
        {highlights.map((item) => (
          <article key={item.title} className="rvr-story-card">
            <div className="rvr-card-media-16x10">
              <img src={item.photo} alt={item.alt} loading="lazy" />
              <div className="rvr-media-scrim">
                <span>{item.label}</span>
              </div>
            </div>
            <div style={{ padding: 16 }}>
              <h3 className="rvr-display-heading" style={{ margin: '0 0 6px', fontSize: '1.16rem' }}>
                {item.title}
              </h3>
              <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.91rem', lineHeight: 1.55 }}>
                {item.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function LifeOnTheRoadMosaic() {
  return (
    <section aria-labelledby="rvr-moments-title">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <p className="rvr-eyebrow">Real Trips · Real Skies</p>
          <h2 id="rvr-moments-title" className="rvr-display-heading" style={{ margin: 0, fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)' }}>
            Moments from the Road
          </h2>
        </div>
        <button type="button" className="rvr-link" onClick={() => navigate('gallery-hub')}>
          Open Full Photo Gallery →
        </button>
      </div>

      <div className="rvr-gallery-mosaic">
        <button
          type="button"
          className="rvr-mosaic-tile"
          style={{ minHeight: 340 }}
          onClick={() => navigate('gallery-hub')}
        >
          <img src={SITE_PHOTOS.storyWaterfront} alt="Travel trailer parked among palm trees beside sunlit Florida water" loading="lazy" />
          <span className="rvr-mosaic-tile-label">Palms &amp; Waterfront Mornings</span>
        </button>
        <div className="rvr-gallery-mosaic-sub">
          <button type="button" className="rvr-mosaic-tile" onClick={() => navigate('gallery-hub')}>
            <img src={SITE_PHOTOS.storyCampfire} alt="Warm roaring campfire beside lit travel trailer awning" loading="lazy" />
            <span className="rvr-mosaic-tile-label">Campfire Nights</span>
          </button>
          <button type="button" className="rvr-mosaic-tile" onClick={() => navigate('gallery-hub')}>
            <img src={SITE_PHOTOS.storyNightCamp} alt="Family camper glowing with string lights and camp chairs at night" loading="lazy" />
            <span className="rvr-mosaic-tile-label">String Lights</span>
          </button>
          <button type="button" className="rvr-mosaic-tile" onClick={() => navigate('gallery-hub')}>
            <img src={SITE_PHOTOS.storyPalmHideaway} alt="Shaded palm campsite with tent beside trailer" loading="lazy" />
            <span className="rvr-mosaic-tile-label">State Parks</span>
          </button>
          <button type="button" className="rvr-mosaic-tile" onClick={() => navigate('gallery-hub')}>
            <img src={SITE_PHOTOS.storyEveningRow} alt="Group of campers glowing warmly at night with Jeep" loading="lazy" />
            <span className="rvr-mosaic-tile-label">Weekend Rallies</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export function CampfireReviewsStrip() {
  const quotes = REVIEWS_SEED.slice(0, 3)
  return (
    <section aria-labelledby="rvr-reviews-title">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        <div>
          <p className="rvr-eyebrow">Camper Stories</p>
          <h2 id="rvr-reviews-title" className="rvr-display-heading" style={{ margin: 0, fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)' }}>
            Words from Fellow Campers
          </h2>
        </div>
        <button type="button" className="rvr-link" onClick={() => navigate('reviews')}>
          Read All Reviews →
        </button>
      </div>
      <div className="rvr-photo-trio">
        {quotes.map((r) => (
          <blockquote key={r.id} className="rvr-review-quote" style={{ margin: 0 }}>
            <span style={{ color: 'var(--rvr-amber-600)', fontSize: '0.95rem', letterSpacing: '0.06em' }}>
              {'★'.repeat(r.rating)}
            </span>
            <p style={{ margin: 0, fontFamily: 'var(--rvr-font-display)', fontSize: '1.03rem', lineHeight: 1.55, color: 'var(--rvr-bark-900)' }}>
              “{r.comment}”
            </p>
            <footer style={{ marginTop: 'auto', fontSize: '0.84rem', color: 'var(--rvr-muted)' }}>
              <strong style={{ color: 'var(--rvr-bark-800)' }}>{r.author}</strong> · {r.source}
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  )
}
