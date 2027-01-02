// src/projects/rv-reservations/components/Footer.tsx — Warm espresso bark footer for Zephyrhills RV Rentals

import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { navigate } from '../store.ts'
import { BrandEmblem } from './Nav.tsx'

export function Footer() {
  return (
    <footer className="rvr-site-footer" aria-label={`${BUSINESS_CONFIG.brandName} Footer`}>
      <div className="rvr-footer-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
            <BrandEmblem light />
            <h3 style={{ margin: 0, color: '#fffdf9', fontFamily: 'var(--rvr-font-display)', fontSize: '1.2rem' }}>
              {BUSINESS_CONFIG.brandName}
            </h3>
          </div>
          <p style={{ margin: '0 0 12px', color: '#dfd6c7', fontSize: '0.9rem', lineHeight: 1.55 }}>
            {BUSINESS_CONFIG.tagline}. Family-run hospitality out of Zephyrhills, Florida.
          </p>
          <p style={{ margin: '0 0 4px', fontSize: '0.92rem' }}>
            <a href={BUSINESS_CONFIG.canonicalPhoneHref} style={{ color: '#f3bd82', fontWeight: 700, textDecoration: 'none' }}>
              {BUSINESS_CONFIG.canonicalPhone}
            </a>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: '0.9rem' }}>
            <a href={`mailto:${BUSINESS_CONFIG.canonicalEmail}`} style={{ color: '#dfd6c7', textDecoration: 'none' }}>
              {BUSINESS_CONFIG.canonicalEmail}
            </a>
          </p>
          <p style={{ margin: 0, color: '#b7aa97', fontSize: '0.83rem', lineHeight: 1.45 }}>
            {BUSINESS_CONFIG.baseCity}
            <br />
            {BUSINESS_CONFIG.pickupHours}
          </p>
        </div>

        <div>
          <h4 style={{ margin: '0 0 10px', color: '#f8d8b2', fontSize: '0.92rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Explore
          </h4>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('search')}>45-Unit Fleet</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('gallery-hub')}>Photo Gallery</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('camping-tips')}>Florida Parks &amp; Tips</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('blog')}>Trip Guides &amp; Blog</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('reviews')}>Camper Stories &amp; Reviews</button>
        </div>

        <div>
          <h4 style={{ margin: '0 0 10px', color: '#f8d8b2', fontSize: '0.92rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Where We Roll
          </h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: '#dfd6c7', fontSize: '0.9rem' }}>
            {BUSINESS_CONFIG.serviceAreas.map((area) => (
              <li key={area} style={{ padding: '2px 0' }}>{area}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 style={{ margin: '0 0 10px', color: '#f8d8b2', fontSize: '0.92rem', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Policies &amp; Connect
          </h4>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('faq')}>FAQ &amp; Towing Guide</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('contact')}>Contact &amp; Quotes</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('terms')}>Terms &amp; Conditions</button>
          <button type="button" className="rvr-footer-link" onClick={() => navigate('privacy')}>Privacy Policy</button>
          <div style={{ display: 'flex', gap: 14, marginTop: 12 }}>
            <a href={BUSINESS_CONFIG.social.facebookUrl} target="_blank" rel="noreferrer" style={{ color: '#f3bd82', fontSize: '0.86rem' }}>Facebook</a>
            <a href={BUSINESS_CONFIG.social.instagramUrl} target="_blank" rel="noreferrer" style={{ color: '#f3bd82', fontSize: '0.86rem' }}>Instagram</a>
            <a href={BUSINESS_CONFIG.social.outdoorsyUrl} target="_blank" rel="noreferrer" style={{ color: '#f3bd82', fontSize: '0.86rem' }}>Outdoorsy</a>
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
