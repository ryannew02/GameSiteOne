// src/projects/rv-reservations/components/Nav.tsx — Warm local top navigation with custom pine & camper mark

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
  { route: 'gallery-hub', label: 'Gallery' },
  { route: 'camping-tips', label: 'Parks' },
  { route: 'faq', label: 'FAQ' },
  { route: 'reviews', label: 'Reviews' },
  { route: 'contact', label: 'Contact' },
  { route: 'checkin', label: 'Check In' },
]

export function BrandEmblem({ light = false }: { light?: boolean }) {
  const stroke = light ? '#f3bd82' : '#2d4a34'
  const pine = light ? '#a8cbb0' : '#3d6346'
  return (
    <svg width="26" height="22" viewBox="0 0 26 22" fill="none" aria-hidden="true">
      <path d="M2 18h22" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 15.5V9.5A2.5 2.5 0 0 1 6.5 7H14a2.5 2.5 0 0 1 2.5 2.5v6H4Z" stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="7.2" y="9.8" width="4.5" height="3.2" rx="0.8" stroke={stroke} strokeWidth="1.4" />
      <circle cx="9.2" cy="16.4" r="1.7" fill={light ? '#231f1a' : '#fffdf9'} stroke={stroke} strokeWidth="1.5" />
      <path d="M20.5 4.5 17.6 10.5h5.8L20.5 4.5Z" fill={pine} />
      <path d="M20.5 8.5 17.2 15h6.6L20.5 8.5Z" fill={pine} />
    </svg>
  )
}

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
        <button type="button" className="rvr-nav-brand" onClick={() => go('home')}>
          <BrandEmblem />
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
            <button type="button" className="rvr-btn-teal" style={{ padding: '7px 14px', fontSize: '0.84rem' }} onClick={() => setShowLogin(true)}>
              Sign In
            </button>
          )}
        </div>
      </nav>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  )
}
