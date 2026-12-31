// src/projects/rv-reservations/components/AdminLayout.tsx — Admin sidebar + content area

import type { ReactNode } from 'react'
import { navigate, getState } from '../store.ts'

type AdminTab = 'listings' | 'reservations' | 'users' | 'reviews'

interface AdminLayoutProps {
  children: ReactNode
  activeTab: AdminTab
  onTabChange: (tab: AdminTab) => void
  onLogout: () => void
}

const TABS: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'listings', label: 'Listings', icon: '🚐' },
  { id: 'reservations', label: 'Reservations', icon: '📅' },
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'reviews', label: 'Reviews', icon: '⭐' },
]

export function AdminLayout({ children, activeTab, onTabChange, onLogout }: AdminLayoutProps) {
  return (
    <div className="rvr-admin">
      <aside className="rvr-admin-sidebar">
        <button className="rvr-admin-brand" onClick={() => navigate('home')}>
          <span>🚐</span> RV Admin
        </button>

        <nav className="rvr-admin-nav">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`rvr-admin-nav-item${activeTab === tab.id ? ' rvr-admin-nav-item--active' : ''}`}
              onClick={() => onTabChange(tab.id)}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="rvr-admin-sidebar-footer">
          <button className="rvr-btn rvr-btn--ghost rvr-btn--full" onClick={onLogout}>
            ← Back to Site
          </button>
        </div>
      </aside>

      <main className="rvr-admin-content">
        <header className="rvr-admin-header">
          <h1>{TABS.find((t) => t.id === activeTab)?.label}</h1>
        </header>
        {children}
      </main>
    </div>
  )
}
