// src/projects/rv-reservations/components/Nav.tsx — Top navigation bar & demo account modal

import { useState } from 'react'
import { navigate, registerAccount, signInAccount } from '../store.ts'
import type { RouteName } from '../types.ts'

interface NavProps {
  route: RouteName
  userName: string | null
  onLogout: () => void
  isLoggedIn: boolean
  isAdmin: boolean
}

export function Nav({ route, userName, onLogout, isLoggedIn, isAdmin }: NavProps) {
  const [showLogin, setShowLogin] = useState(false)
  const isAdminRoute = route.startsWith('admin')

  return (
    <>
      <nav className="rvr-nav" aria-label="RV Reservations Navigation">
        <button type="button" className="rvr-nav-brand" onClick={() => navigate('home')}>
          <span aria-hidden="true">🚐</span>
          <span>RV Reservations</span>
        </button>

        <div className="rvr-nav-links">
          <button
            type="button"
            className={`rvr-nav-link${route === 'home' ? ' rvr-nav-link--active' : ''}`}
            onClick={() => navigate('home')}
          >
            Browse
          </button>
          <button
            type="button"
            className={`rvr-nav-link${route === 'search' ? ' rvr-nav-link--active' : ''}`}
            onClick={() => navigate('search')}
          >
            Search
          </button>
          <button
            type="button"
            className={`rvr-nav-link${route === 'checkin' ? ' rvr-nav-link--active' : ''}`}
            onClick={() => navigate('checkin')}
          >
            Check In
          </button>
          <button
            type="button"
            className={`rvr-nav-link rvr-nav-link--admin${isAdminRoute ? ' rvr-nav-link--active' : ''}`}
            onClick={() => navigate('admin')}
          >
            {isAdmin ? 'Admin' : 'Admin PIN'}
          </button>
        </div>

        <div className="rvr-nav-actions">
          {isLoggedIn ? (
            <>
              {userName && <span className="rvr-nav-user">{userName}</span>}
              <button type="button" className="rvr-btn rvr-btn--ghost" onClick={onLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <button type="button" className="rvr-btn rvr-btn--primary" onClick={() => setShowLogin(true)}>
              Sign In
            </button>
          )}
        </div>
      </nav>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  )
}

function LoginModal({ onClose }: { onClose: () => void }) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const result = isRegister
      ? registerAccount(name, email, password)
      : signInAccount(email, password)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    onClose()
  }

  return (
    <div className="rvr-modal-overlay" onClick={onClose}>
      <div className="rvr-modal" role="dialog" aria-modal="true" aria-labelledby="rvr-auth-title" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="rvr-modal-close" aria-label="Close modal" onClick={onClose}>
          &times;
        </button>
        <h2 id="rvr-auth-title">{isRegister ? 'Create Account' : 'Sign In'}</h2>

        <form onSubmit={handleSubmit} className="rvr-form">
          {isRegister && (
            <div className="rvr-form-group">
              <label htmlFor="rvr-auth-name">Name</label>
              <input
                id="rvr-auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
          )}

          <div className="rvr-form-group">
            <label htmlFor="rvr-auth-email">Email</label>
            <input
              id="rvr-auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="rvr-form-group">
            <label htmlFor="rvr-auth-password">Password</label>
            <input
              id="rvr-auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={isRegister ? 6 : undefined}
              required
            />
          </div>

          {error && <p className="rvr-error" role="alert">{error}</p>}

          <button type="submit" className="rvr-btn rvr-btn--primary rvr-btn--full">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="rvr-hint">Demo authentication stored in this browser only.</p>

        <p className="rvr-modal-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            className="rvr-link"
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
            }}
          >
            {isRegister ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  )
}
