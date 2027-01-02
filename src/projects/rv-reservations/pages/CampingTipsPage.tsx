// src/projects/rv-reservations/pages/CampingTipsPage.tsx — Florida RV camping tips (HTTPS only)

import { CAMPING_TIPS_SEED } from '../data/contentSeed.ts'
import { navigate } from '../store.ts'

export function CampingTipsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 className="rvr-display-heading" style={{ margin: '0 0 6px' }}>Florida RV Camping Tips &amp; Parks</h1>
        <p style={{ margin: 0, color: 'var(--rvr-muted)' }}>
          Curated Tampa Bay, Gulf Coast, and Central Florida parks paired with HTTPS booking links.
        </p>
      </div>

      <div className="rvr-alert-warn">
        <strong>Snowbird Window (Nov–Apr):</strong> Florida State Parks open reservations up to 11 months ahead and sell
        out fast during winter months. Pair official park calendars with cancellation alerts like Wandering Labs.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {CAMPING_TIPS_SEED.map((tip) => (
          <article key={tip.id} className="rvr-ops-panel" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="rvr-tow-badge">{tip.region}</span>
            <h2 style={{ margin: 0, fontSize: '1.12rem' }}>{tip.title}</h2>
            <p style={{ margin: 0, color: 'var(--rvr-muted)', fontSize: '0.9rem' }}>{tip.summary}</p>
            <p style={{ margin: 'auto 0 0', fontSize: '0.82rem', fontWeight: 600 }}>Best for: {tip.bestFor}</p>
            <a href={tip.url} target="_blank" rel="noreferrer" style={{ color: 'var(--rvr-teal-700)', fontWeight: 700, fontSize: '0.88rem' }}>
              Visit Official Site ↗
            </a>
          </article>
        ))}
      </div>

      <button type="button" className="rvr-btn-teal" style={{ alignSelf: 'flex-start' }} onClick={() => navigate('search')}>
        Find a Camper for Your Site →
      </button>
    </div>
  )
}
