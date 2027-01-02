// src/projects/rv-reservations/pages/AdminPage.tsx — PIN-gated 45-unit ops & legacy admin dashboard

import { useEffect, useState, useSyncExternalStore } from 'react'
import { clearAdminVerified, getState, navigate, subscribe, verifyAdmin } from '../store.ts'
import { verifyAdminPin } from '../storage.ts'
import { AdminLayout, type AdminTab } from '../components/AdminLayout.tsx'
import { AdminUsersTable } from '../components/AdminCatalogForms.tsx'
import {
  AdminFleet45Listings,
  AdminFleet45Reservations,
} from '../components/AdminFleet45Tabs.tsx'
import { AdminFleet45Reviews } from '../components/AdminFleet45Reviews.tsx'
import { AdminGanttCalendar } from '../components/AdminGanttCalendar.tsx'
import { AdminDispatchOps } from '../components/AdminDispatchOps.tsx'
import { AdminInspections } from '../components/AdminInspections.tsx'
import { AdminPaymentsConsole } from '../components/AdminPaymentsConsole.tsx'
import { AdminBulkRates } from '../components/AdminBulkRates.tsx'
import { AdminCmsPanel } from '../components/AdminCmsPanel.tsx'
import type { KpiReport } from '../services/apiContracts.ts'
import { getApiClient } from '../services/apiFactory.ts'
import { formatCents } from '../services/formatters.ts'
import type { RouteName } from '../types.ts'

function routeToTab(route: RouteName): AdminTab {
  switch (route) {
    case 'admin-dispatch': return 'dispatch'
    case 'admin-maintenance': return 'inspections'
    case 'admin-payments': return 'payments'
    case 'admin-cms': return 'cms'
    case 'admin-listings': return 'listings'
    case 'admin-reservations': return 'reservations'
    case 'admin-users': return 'users'
    case 'admin-reviews': return 'reviews'
    default: return 'calendar'
  }
}

function tabToRoute(tab: AdminTab): RouteName {
  switch (tab) {
    case 'calendar': return 'admin-calendar'
    case 'dispatch': return 'admin-dispatch'
    case 'inspections': return 'admin-maintenance'
    case 'payments': return 'admin-payments'
    case 'cms': return 'admin-cms'
    case 'bulk-rates': return 'admin-cms'
    default: return `admin-${tab}` as RouteName
  }
}

export function AdminPage() {
  const { isAdmin, adminVerified, route } = useSyncExternalStore(subscribe, getState, getState)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [kpi, setKpi] = useState<KpiReport | null>(null)
  const [showBulkRates, setShowBulkRates] = useState(false)
  const activeTab: AdminTab = showBulkRates && route === 'admin-cms' ? 'bulk-rates' : routeToTab(route)

  useEffect(() => {
    if (!isAdmin && !adminVerified) return
    let active = true
    void getApiClient().getKpiReport().then((report) => {
      if (active) setKpi(report)
    })
    return () => { active = false }
  }, [isAdmin, adminVerified, activeTab])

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

  if (!isAdmin && !adminVerified) {
    return (
      <div className="rvr-admin-login">
        <div className="rvr-admin-login-card">
          <h1>🔒 Admin Access</h1>
          <p>Enter the admin PIN to access the 45-unit operations console.</p>
          <form onSubmit={handlePinSubmit} className="rvr-form">
            <div className="rvr-form-group">
              <label htmlFor="rvr-admin-pin">PIN</label>
              <input id="rvr-admin-pin" type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="••••" maxLength={4} autoFocus />
            </div>
            {error && <p className="rvr-error" role="alert">{error}</p>}
            <div className="rvr-admin-login-actions">
              <button type="submit" className="rvr-btn rvr-btn--primary rvr-btn--full">Access Admin</button>
              <button type="button" className="rvr-link" onClick={() => navigate('home')}>← Back to Site</button>
            </div>
          </form>
          {/* TODO(review): replace demo PIN with server-side RBAC auth */}
          <p className="rvr-hint">Demo PIN: 1234</p>
        </div>
      </div>
    )
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={(tab) => {
        setShowBulkRates(tab === 'bulk-rates')
        navigate(tabToRoute(tab))
      }}
      onLogout={() => { clearAdminVerified(); navigate('home') }}
    >
      {kpi && (
        <div className="rvr-kpi-grid" aria-label="Fleet KPIs">
          <div className="rvr-kpi-card"><div className="rvr-kpi-label">Active Units</div><div className="rvr-kpi-value">{kpi.activeUnits}/{kpi.totalUnits}</div></div>
          <div className="rvr-kpi-card"><div className="rvr-kpi-label">Booked Today</div><div className="rvr-kpi-value">{kpi.bookedTodayCount}</div></div>
          <div className="rvr-kpi-card"><div className="rvr-kpi-label">Occupancy</div><div className="rvr-kpi-value">{kpi.occupancyPct}%</div></div>
          <div className="rvr-kpi-card"><div className="rvr-kpi-label">14-Day Balances</div><div className="rvr-kpi-value">{formatCents(kpi.scheduled14DayBalancesCents)}</div></div>
          <div className="rvr-kpi-card"><div className="rvr-kpi-label">Open Maintenance</div><div className="rvr-kpi-value">{kpi.openMaintenanceTasks}</div></div>
        </div>
      )}

      <div className="rvr-admin-section">
        {activeTab === 'calendar' && <AdminGanttCalendar />}
        {activeTab === 'dispatch' && <AdminDispatchOps />}
        {activeTab === 'inspections' && <AdminInspections />}
        {activeTab === 'payments' && <AdminPaymentsConsole />}
        {activeTab === 'bulk-rates' && <AdminBulkRates />}
        {activeTab === 'cms' && <AdminCmsPanel />}
        {activeTab === 'listings' && <AdminFleet45Listings />}
        {activeTab === 'reservations' && <AdminFleet45Reservations />}
        {activeTab === 'reviews' && <AdminFleet45Reviews />}
        {activeTab === 'users' && <AdminUsersTable />}
      </div>
    </AdminLayout>
  )
}
