// src/projects/rv-reservations/index.tsx — Root component with router

import { useEffect, useState } from 'react'
import type { PlatformProjectProps } from '../../platform/types.ts'
import { listenToHashChanges } from './router.ts'
import { getState, login as doLogin, logout as doLogout } from './store.ts'
import { Nav } from './components/Nav.tsx'
import { LandingPage } from './pages/LandingPage.tsx'
import { SearchPage } from './pages/SearchPage.tsx'
import { DetailPage } from './pages/DetailPage.tsx'
import { FloorPlanPage } from './pages/FloorPlanPage.tsx'
import { GalleryPage } from './pages/GalleryPage.tsx'
import { BookingPage } from './pages/BookingPage.tsx'
import { CheckinPage } from './pages/CheckinPage.tsx'
import { AdminPage } from './pages/AdminPage.tsx'
import './styles.css'

export default function RvReservationsApp() {
  const [state, setState] = useState(getState)

  useEffect(() => {
    listenToHashChanges()
    const id = setInterval(() => setState(getState()), 500)
    return () => clearInterval(id)
  }, [])

  const handleLogin = (user: { id: string; name: string; email: string; role: 'guest' | 'admin' }) => {
    doLogin(user)
    setState(getState())
  }

  const handleLogout = () => {
    doLogout()
    setState(getState())
  }

  const renderPage = () => {
    switch (state.route) {
      case 'home': return <LandingPage />
      case 'search': return <SearchPage />
      case 'detail': return <DetailPage />
      case 'floorplan': return <FloorPlanPage />
      case 'gallery': return <GalleryPage />
      case 'booking': return <BookingPage />
      case 'checkin': return <CheckinPage />
      case 'admin':
      case 'admin-listings':
      case 'admin-reservations':
      case 'admin-users':
      case 'admin-reviews': return <AdminPage />
      default: return <LandingPage />
    }
  }

  return (
    <div className="proj-rv-reservations">
      <Nav
        onLogin={handleLogin}
        onLogout={handleLogout}
        isLoggedIn={state.isLoggedIn}
        isAdmin={state.isAdmin}
      />
      <main className="rvr-main">
        {renderPage()}
      </main>
    </div>
  )
}

