// src/projects/rv-reservations/index.tsx — Root component integrated with PlatformShell

import { useEffect, useSyncExternalStore } from 'react'
import type { PlatformProjectProps } from '../../platform/types.ts'
import {
  getState,
  logout,
  setRouteChangeHandler,
  subscribe,
  syncRouteFromSubpath,
} from './store.ts'
import { Nav } from './components/Nav.tsx'
import { Footer } from './components/Footer.tsx'
import { LandingPage } from './pages/LandingPage.tsx'
import { SearchPage } from './pages/SearchPage.tsx'
import { DetailPage } from './pages/DetailPage.tsx'
import { FloorPlanPage } from './pages/FloorPlanPage.tsx'
import { GalleryPage } from './pages/GalleryPage.tsx'
import { BookingPage } from './pages/BookingPage.tsx'
import { CheckinPage } from './pages/CheckinPage.tsx'
import { AccountPage } from './pages/AccountPage.tsx'
import { ContactPage } from './pages/ContactPage.tsx'
import { FaqPage } from './pages/FaqPage.tsx'
import { CampingTipsPage } from './pages/CampingTipsPage.tsx'
import { ReviewsPage } from './pages/ReviewsPage.tsx'
import { BlogPage } from './pages/BlogPage.tsx'
import { GalleryHubPage } from './pages/GalleryHubPage.tsx'
import { TermsPage } from './pages/TermsPage.tsx'
import { PrivacyPage } from './pages/PrivacyPage.tsx'
import { AdminPage } from './pages/AdminPage.tsx'
import './styles.css'
import './styles-brand.css'
import './styles-story.css'
import './styles-gallery.css'
import './styles-pages.css'
import './styles-admin.css'
import './styles-ops.css'

export default function RvReservationsApp({ subpath, navigate: platformNavigate }: PlatformProjectProps) {
  const state = useSyncExternalStore(subscribe, getState, getState)

  useEffect(() => {
    setRouteChangeHandler(platformNavigate)
    return () => setRouteChangeHandler(null)
  }, [platformNavigate])

  useEffect(() => {
    syncRouteFromSubpath(subpath)
  }, [subpath])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [state.route, state.rvId])

  const renderPage = () => {
    switch (state.route) {
      case 'home': return <LandingPage />
      case 'search': return <SearchPage />
      case 'detail': return <DetailPage />
      case 'floorplan': return <FloorPlanPage />
      case 'gallery': return <GalleryPage />
      case 'booking': return <BookingPage />
      case 'checkin': return <CheckinPage />
      case 'account': return <AccountPage />
      case 'about':
      case 'contact': return <ContactPage />
      case 'faq': return <FaqPage />
      case 'camping-tips': return <CampingTipsPage />
      case 'reviews': return <ReviewsPage />
      case 'blog':
      case 'blog-post': return <BlogPage />
      case 'gallery-hub': return <GalleryHubPage />
      case 'terms': return <TermsPage />
      case 'privacy': return <PrivacyPage />
      case 'admin':
      case 'admin-listings':
      case 'admin-reservations':
      case 'admin-users':
      case 'admin-reviews':
      case 'admin-calendar':
      case 'admin-dispatch':
      case 'admin-maintenance':
      case 'admin-payments':
      case 'admin-cms': return <AdminPage />
      default: return <LandingPage />
    }
  }

  return (
    <div className="proj-rv-reservations">
      <Nav
        route={state.route}
        userName={state.user?.name ?? null}
        isLoggedIn={state.isLoggedIn}
        isAdmin={state.isAdmin || state.adminVerified}
        onLogout={logout}
      />
      <main className="rvr-main">
        {renderPage()}
      </main>
      <Footer />
    </div>
  )
}
