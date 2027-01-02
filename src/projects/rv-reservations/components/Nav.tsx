// src/projects/rv-reservations/components/Nav.tsx — Coastal Campers top navigation chrome

import { useState } from 'react'
import { BUSINESS_CONFIG } from '../config/businessConfig.ts'
import { navigate } from '../store.ts'
import type { RouteName } from '../types.ts'
import { LoginModal } from './LoginModal.tsx'

interface NavProps {
  route: RouteName
  userName: string | null
  onLogout: () => void
  isLoggedIn: boolean
  isAdmin: boolean
}

const NAV_ITEMS: ReadonlyArray<{ route: RouteName; label: string }> = [
  { route: 'home', label: 'Home' },
  { route: 'search', label: 'Inventory' },
  { route: 'camping-tips', label: 'Camping Tips' },
  { route: 'faq', label: 'FAQ' },
  { route: 'reviews', label: 'Reviews' },
  { route: 'contact', label: 'Contact' },
  { route: 'checkin', label: 'Check In' },
]

export function Nav({ route, userName, onLogout, isLoggedIn, isAdmin }: NavProps) {
  const [showLogin, setShowLogin] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const isAdminRoute = route.startsWith('admin')

  const go = (target: RouteName) => {
    setMobileOpen(false)
    navigate(target)
  }

  return (
    <>
      <nav className="rvr-nav" aria-label={`${BUSINESS_CONFIG.brandName} Navigation`}>
        <button type="button" className="rvr-nav-brand" style={{ color: 'var(--rvr-teal-700)' }} onClick={() => go('home')}>
          <span aria-hidden="true">🏕️</span>
          <span>{BUSINESS_CONFIG.brandName}</span>
        </button>

        <button
          type="button"
          className="rvr-btn rvr-btn--ghost rvr-btn--sm rvr-mobile-toggle"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? 'Close ✕' : 'Menu ☰'}
        </button>

        <div className={`rvr-nav-links${mobileOpen ? ' is-open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.route}
              type="button"
              className={`rvr-nav-link${route === item.route ? ' rvr-nav-link--active' : ''}`}
              onClick={() => go(item.route)}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            className={`rvr-nav-link${route === 'account' ? ' rvr-nav-link--active' : ''}`}
            onClick={() => go('account')}
          >
            Account
          </button>
          <button
            type="button"
            className={`rvr-nav-link rvr-nav-link--admin${isAdminRoute ? ' rvr-nav-link--active' : ''}`}
            onClick={() => go('admin')}
          >
            {isAdmin ? 'Admin' : 'Admin PIN'}
          </button>
        </div>

        <div className="rvr-nav-actions">
          <a
            href={BUSINESS_CONFIG.canonicalPhoneHref}
            className="rvr-btn rvr-btn--ghost rvr-btn--sm"
            style={{ textDecoration: 'none', whiteSpace: 'nowrap', padding: '5px 10px' }}
          >
            {BUSINESS_CONFIG.canonicalPhone}
          </a>
          {isLoggedIn ? (
            <>
              {userName && <span className="rvr-nav-user">{userName}</span>}
              <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--sm" onClick={onLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <button type="button" className="rvr-btn-teal" onClick={() => setShowLogin(true)}>
              Sign In
            </button>
          )}
        </div>
      </nav>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  )
}
