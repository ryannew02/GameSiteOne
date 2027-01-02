// src/projects/rv-reservations/components/AdminLayout.tsx — Admin sidebar + content area

import type { ReactNode } from 'react'
import { navigate } from '../store.ts'

export type AdminTab =
  | 'calendar'
  | 'dispatch'
  | 'inspections'
  | 'payments'
  | 'bulk-rates'
  | 'cms'
  | 'listings'
  | 'reservations'
  | 'users'
  | 'reviews'

interface AdminLayoutProps {
  children: ReactNode
  activeTab: AdminTab
  onTabChange: (tab: AdminTab) => void
  onLogout: () => void
}

const TABS: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'calendar', label: 'Calendar (45)', icon: '🗓️' },
  { id: 'dispatch', label: 'Dispatch & Prep', icon: '🚚' },
  { id: 'inspections', label: 'Inspections', icon: '📋' },
  { id: 'payments', label: 'Payments', icon: '💳' },
  { id: 'bulk-rates', label: 'Bulk Rates', icon: '📈' },
  { id: 'cms', label: 'CMS & Inbox', icon: '📝' },
  { id: 'listings', label: 'Listings', icon: '🚐' },
  { id: 'reservations', label: 'Reservations', icon: '📅' },
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'reviews', label: 'Reviews', icon: '⭐' },
]

export function AdminLayout({ children, activeTab, onTabChange, onLogout }: AdminLayoutProps) {
  return (
    <div className="rvr-admin">
      <aside className="rvr-admin-sidebar">
        <button type="button" className="rvr-admin-brand" onClick={() => navigate('home')}>
          <span aria-hidden="true">🏕️</span> RV Ops Admin
        </button>

        <nav className="rvr-admin-nav" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`rvr-admin-nav-item${activeTab === tab.id ? ' rvr-admin-nav-item--active' : ''}`}
              onClick={() => onTabChange(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              <span aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="rvr-admin-sidebar-footer">
          <button type="button" className="rvr-btn rvr-btn--ghost rvr-btn--full" onClick={onLogout}>
            ← Exit Admin
          </button>
        </div>
      </aside>

      <section className="rvr-admin-content">
        <header className="rvr-admin-header">
          <h1>{TABS.find((t) => t.id === activeTab)?.label}</h1>
        </header>
        {children}
      </section>
    </div>
  )
}
