// src/projects/rv-reservations/components/Footer.tsx — Coastal Campers canonical footer

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { navigate } from '../store.ts'

export function Footer() {
  return (
    <footer className="rvr-site-footer" aria-label={`${BUSINESS_CONFIG.brandName} Footer`}>
      <div className="rvr-footer-grid">
        <div>
          <h3 style={{ margin: '0 0 8px', color: '#fff' }}>{BUSINESS_CONFIG.brandName}</h3>
          <p style={{ margin: '0 0 10px', color: '#cbd5e1', fontSize: '0.9rem' }}>
            {BUSINESS_CONFIG.tagline}
          </p>
          <p style={{ margin: '0 0 4px', fontSize: '0.9rem' }}>
            <a href={BUSINESS_CONFIG.canonicalPhoneHref} style={{ color: '#5eead4', textDecoration: 'none' }}>
              {BUSINESS_CONFIG.canonicalPhone}
            </a>
          </p>
          <p style={{ margin: '0 0 4px', fontSize: '0.9rem' }}>
            <a href={`mailto:${BUSINESS_CONFIG.canonicalEmail}`} style={{ color: '#cbd5e1', textDecoration: 'none' }}>
              {BUSINESS_CONFIG.canonicalEmail}
            </a>
          </p>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.84rem' }}>
            Base: {BUSINESS_CONFIG.baseCity} · {BUSINESS_CONFIG.pickupHours}
          </p>
        </div>

        <div>
          <h4 style={{ margin: '0 0 8px', color: '#fff' }}>Explore</h4>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('search')}>45-Unit Inventory</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('camping-tips')}>Florida Camping Tips</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('blog')}>Blog & Trip Guides</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('gallery-hub')}>Adventure Gallery</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('reviews')}>Renter Reviews</button>
        </div>

        <div>
          <h4 style={{ margin: '0 0 8px', color: '#fff' }}>Service Areas</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: '#cbd5e1', fontSize: '0.9rem' }}>
            {BUSINESS_CONFIG.serviceAreas.map((area) => (
              <li key={area} style={{ padding: '2px 0' }}>{area}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 style={{ margin: '0 0 8px', color: '#fff' }}>Policies & Connect</h4>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('faq')}>FAQ & Towing Guide</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('contact')}>Contact & Quotes</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('terms')}>Terms & Conditions</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('privacy')}>Privacy Policy</button>
          <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            <a href={BUSINESS_CONFIG.social.facebookUrl} target="_blank" rel="noreferrer" style={{ color: '#5eead4', fontSize: '0.86rem' }}>Facebook</a>
            <a href={BUSINESS_CONFIG.social.instagramUrl} target="_blank" rel="noreferrer" style={{ color: '#5eead4', fontSize: '0.86rem' }}>Instagram</a>
            <a href={BUSINESS_CONFIG.social.googleReviewsUrl} target="_blank" rel="noreferrer" style={{ color: '#5eead4', fontSize: '0.86rem' }}>Google</a>
          </div>
        </div>
      </div>

      <div className="rvr-footer-bottom">
        <span>© {new Date().getFullYear()} {BUSINESS_CONFIG.brandName}. All rights reserved.</span>
        <span>Payments powered by Square Business (Sandbox Mock) · No customer vehicle storage on site.</span>
      </div>
    </footer>
  )
}
