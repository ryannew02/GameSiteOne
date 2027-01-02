// src/projects/rv-reservations/pages/AdminPage.tsx — Store-backed PIN gate & URL-synced admin tabs

import { useState, useSyncExternalStore } from 'react'
import { clearAdminVerified, getState, navigate, subscribe, verifyAdmin } from '../store.ts'
import { verifyAdminPin } from '../storage.ts'
import { AdminLayout, type AdminTab } from '../components/AdminLayout.tsx'
import { AdminListingsForm, AdminUsersTable } from '../components/AdminCatalogForms.tsx'
import { AdminReservationsForm, AdminReviewsForm } from '../components/AdminForms.tsx'
import type { RouteName } from '../types.ts'

function routeToTab(route: RouteName): AdminTab {
  switch (route) {
    case 'admin-reservations': return 'reservations'
    case 'admin-users': return 'users'
    case 'admin-reviews': return 'reviews'
    default: return 'listings'
  }
}

export function AdminPage() {
  const { isAdmin, adminVerified, route } = useSyncExternalStore(subscribe, getState, getState)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  const activeTab = routeToTab(route)

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (verifyAdminPin(pin)) {
      setError('')
      setPin('')
      verifyAdmin()
    } else {
      setError('Incorrect PIN')
      setPin('')
    }
  }

  const handleTabChange = (tab: AdminTab) => {
    navigate(`admin-${tab}` as RouteName)
  }

  if (!isAdmin && !adminVerified) {
    return (
      <div className="rvr-admin-login">
        <div className="rvr-admin-login-card">
          <h1>🔒 Admin Access</h1>
          <p>Enter the admin PIN to continue.</p>
          <form onSubmit={handlePinSubmit} className="rvr-form">
            <div className="rvr-form-group">
              <label htmlFor="rvr-admin-pin">PIN</label>
              <input
                id="rvr-admin-pin"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                maxLength={4}
                autoFocus
              />
            </div>
            {error && <p className="rvr-error" role="alert">{error}</p>}
            <div className="rvr-admin-login-actions">
              <button type="submit" className="rvr-btn rvr-btn--primary rvr-btn--full">
                Access Admin
              </button>
              <button type="button" className="rvr-link" onClick={() => navigate('home')}>
                ← Back to Site
              </button>
            </div>
          </form>
          <p className="rvr-hint">Demo PIN: 1234</p>
        </div>
      </div>
    )
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={handleTabChange}
      onLogout={() => {
        clearAdminVerified()
        navigate('home')
      }}
    >
      <div className="rvr-admin-section">
        {activeTab === 'listings' && <AdminListingsForm />}
        {activeTab === 'reservations' && <AdminReservationsForm />}
        {activeTab === 'reviews' && <AdminReviewsForm />}
        {activeTab === 'users' && <AdminUsersTable />}
      </div>
    </AdminLayout>
  )
}
