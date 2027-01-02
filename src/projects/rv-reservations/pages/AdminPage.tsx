// src/projects/rv-reservations/pages/AdminPage.tsx — PIN gate + tabbed admin dashboard

import { useState } from 'react'
import { navigate, getState } from '../store.ts'
import { verifyAdminPin } from '../storage.ts'
import { AdminLayout } from '../components/AdminLayout.tsx'
import { RvrWindow } from '../types.ts'
import {
  AdminListingsForm,
  AdminReservationsForm,
  AdminReviewsForm,
} from '../components/AdminForms.tsx'
import type { AdminTab } from '../components/AdminLayout.tsx'

export function AdminPage() {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<AdminTab>('listings')

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (verifyAdminPin(pin)) {
      navigate('admin');
      (window as unknown as RvrWindow).__rvrAdminVerified = true
    } else {
      setError('Incorrect PIN')
      setPin('')
    }
  }

  if (!getState().isAdmin && !(window as unknown as RvrWindow).__rvrAdminVerified) {
    return (
      <div className="rvr-admin-login">
        <div className="rvr-admin-login-card">
          <h1>🔒 Admin Access</h1>
          <p>Enter the admin PIN to continue.</p>
          <form onSubmit={handlePinSubmit} className="rvr-form">
            <div className="rvr-form-group">
              <label>PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                maxLength={4}
                autoFocus
              />
            </div>
            {error && <p className="rvr-error">{error}</p>}
            <button type="submit" className="rvr-btn rvr-btn--primary">
              Access Admin
            </button>
          </form>
          <button className="rvr-link" onClick={() => navigate('home')}>
            ← Back to Site
          </button>
        </div>
      </div>
    )
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={() => {
        (window as unknown as RvrWindow).__rvrAdminVerified = false
        navigate('home')
      }}
    >
      <div className="rvr-admin-section">
        {activeTab === 'listings' && <AdminListingsForm onNotify={() => {}} />}
        {activeTab === 'reservations' && <AdminReservationsForm onNotify={() => {}} />}
        {activeTab === 'reviews' && <AdminReviewsForm onNotify={() => {}} />}
        {activeTab === 'users' && (
          <div className="rvr-admin-empty">
            <p>User management coming soon. Users are created during sign-up.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
