// src/projects/rv-reservations/components/Nav.tsx — Top navigation bar

import { useState } from 'react'
import { navigate } from '../store.ts'

interface NavProps {
  onLogin: (user: { id: string; name: string; email: string; password: string; role: 'guest' | 'admin' }) => void
  onLogout: () => void
  isLoggedIn: boolean
  isAdmin: boolean
}

export function Nav({ onLogin, onLogout, isLoggedIn, isAdmin }: NavProps) {
  const [showLogin, setShowLogin] = useState(false)

  return (
    <>
      <nav className="rvr-nav">
        <button className="rvr-nav-brand" onClick={() => navigate('home')}>
          <span className="rvr-nav-icon">🚐</span>
          <span className="rvr-nav-title">RV Reservations</span>
        </button>

        <div className="rvr-nav-links">
          <button className="rvr-nav-link" onClick={() => navigate('home')}>Browse</button>
          <button className="rvr-nav-link" onClick={() => navigate('search')}>Search</button>
          <button className="rvr-nav-link" onClick={() => navigate('checkin')}>Check In</button>
          {isAdmin && (
            <button className="rvr-nav-link rvr-nav-link--admin" onClick={() => navigate('admin')}>
              Admin
            </button>
          )}
        </div>

        <div className="rvr-nav-actions">
          {isLoggedIn ? (
            <button className="rvr-btn rvr-btn--ghost" onClick={onLogout}>
              Sign Out
            </button>
          ) : (
            <button className="rvr-btn rvr-btn--primary" onClick={() => setShowLogin(true)}>
              Sign In
            </button>
          )}
        </div>
      </nav>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLogin={onLogin}
        />
      )}
    </>
  )
}

function LoginModal({
  onClose,
  onLogin,
}: {
  onClose: () => void
  onLogin: (user: { id: string; name: string; email: string; password: string; role: 'guest' | 'admin' }) => void
}) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onLogin({
      id: `user-${Date.now()}`,
      name: name || 'User',
      email,
      password,
      role: email.includes('admin') ? 'admin' : 'guest',
    })
    onClose()
  }

  return (
    <div className="rvr-modal-overlay" onClick={onClose}>
      <div className="rvr-modal" onClick={(e) => e.stopPropagation()}>
        <button className="rvr-modal-close" onClick={onClose}>&times;</button>
        <h2>{isRegister ? 'Create Account' : 'Sign In'}</h2>

        <form onSubmit={handleSubmit} className="rvr-form">
          {isRegister && (
            <div className="rvr-form-group">
              <label>Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
          )}

          <div className="rvr-form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="rvr-form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="rvr-btn rvr-btn--primary rvr-btn--full">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="rvr-modal-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" className="rvr-link" onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  )
}
