// src/projects/rv-reservations/pages/CampingTipsPage.tsx — Photo-led Florida camping parks & tips guide

import { CAMPING_TIPS_SEED } from '../data/contentSeed.ts'
import { SITE_PHOTOS } from '../data/photoBank.ts'
import { navigate } from '../store.ts'

const TIP_PHOTOS = [
  SITE_PHOTOS.storyPalmHideaway,
  SITE_PHOTOS.storyJeepOak,
  SITE_PHOTOS.storyWaterfront,
  SITE_PHOTOS.storyPondCamp,
  SITE_PHOTOS.storyOutdoorKitchen,
  SITE_PHOTOS.storyEveningRow,
]

export function CampingTipsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="rvr-photo-banner">
        <img src={SITE_PHOTOS.storyWaterfront} alt="Palm trees swaying beside a travel trailer along Florida water" />
        <div className="rvr-photo-banner-scrim" aria-hidden="true" />
        <div className="rvr-photo-banner-body">
          <p className="rvr-eyebrow" style={{ color: '#f8d8b2' }}>Local Picks</p>
          <h1 className="rvr-display-heading" style={{ color: '#fffdf9', margin: '0 0 8px' }}>
            Florida RV Camping Tips &amp; Parks
          </h1>
          <p style={{ margin: 0, color: '#ede5d8' }}>
            Favorite Tampa Bay, Gulf Coast, and Central Florida parks with direct HTTPS booking links.
          </p>
        </div>
      </section>

      <div className="rvr-alert-warn">
        <strong>Snowbird Window (Nov–Apr):</strong> Florida State Parks open reservations up to 11 months ahead and sell
        out fast during winter months. Pair official park calendars with cancellation alerts like Wandering Labs.
      </div>

      <div className="rvr-photo-trio">
        {CAMPING_TIPS_SEED.map((tip, i) => {
          const photo = TIP_PHOTOS[i % TIP_PHOTOS.length] ?? SITE_PHOTOS.storyPondCamp
          return (
            <article key={tip.id} className="rvr-story-card">
              <div className="rvr-card-media-16x10">
                <img src={photo} alt={tip.title} loading="lazy" />
                <div className="rvr-media-scrim">
                  <span>{tip.region}</span>
                </div>
              </div>
              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                <h2 className="rvr-display-heading" style={{ margin: 0, fontSize: '1.16rem' }}>{tip.title}</h2>
                <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>{tip.summary}</p>
                <p style={{ margin: 'auto 0 0', fontSize: '0.82rem', fontWeight: 600, color: 'var(--rvr-bark-800)' }}>
                  Best for: {tip.bestFor}
                </p>
                <a href={tip.url} target="_blank" rel="noreferrer" style={{ color: 'var(--rvr-pine-700)', fontWeight: 700, fontSize: '0.88rem' }}>
                  Visit Official Site ↗
                </a>
              </div>
            </article>
          )
        })}
      </div>

      <button type="button" className="rvr-btn-amber" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('search')}>
        Find a Camper for Your Site →
      </button>
    </div>
  )
}
