// src/projects/rv-reservations/components/LoginModal.tsx — Demo guest authentication modal

import { useState } from 'react'
import { registerAccount, signInAccount } from '../store.ts'

export function LoginModal({ onClose }: { onClose: () => void }) {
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
      <div
        className="rvr-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rvr-auth-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="rvr-modal-close" aria-label="Close modal" onClick={onClose}>
          &times;
        </button>
        <h2 id="rvr-auth-title">{isRegister ? 'Create Account' : 'Sign In'}</h2>
        <form onSubmit={handleSubmit} className="rvr-form">
          {isRegister && (
            <div className="rvr-form-group">
              <label htmlFor="rvr-auth-name">Name</label>
              <input id="rvr-auth-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
          )}
          <div className="rvr-form-group">
            <label htmlFor="rvr-auth-email">Email</label>
            <input id="rvr-auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="rvr-form-group">
            <label htmlFor="rvr-auth-password">Password</label>
            <input
              id="rvr-auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
