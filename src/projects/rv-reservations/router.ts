// src/projects/rv-reservations/router.ts — Subpath & hash routing aligned with PlatformShell

import { navigate } from './store.ts'
import type { RouteName } from './types.ts'

export const PROJECT_BASE_PATH = '/apps/rv-reservations'

export interface ParsedRoute {
  route: RouteName
  rvId: string | null
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

function extractSegments(input: string): string[] {
  const clean = input.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '')
  if (!clean) return []
  const raw = clean.split('/').filter(Boolean)
  if (raw[0] === 'apps' && raw[1] === 'rv-reservations') return raw.slice(2)
  return raw
}

const SINGLE_ROUTES: Readonly<Record<string, RouteName>> = {
  search: 'search',
  inventory: 'search',
  checkin: 'checkin',
  faq: 'faq',
  'camping-tips': 'camping-tips',
  gallery: 'gallery-hub',
  blog: 'blog',
  reviews: 'reviews',
  about: 'about',
  contact: 'contact',
  terms: 'terms',
  privacy: 'privacy',
  account: 'account',
}

const ADMIN_SUBROUTES: Readonly<Record<string, RouteName>> = {
  listings: 'admin-listings',
  reservations: 'admin-reservations',
  users: 'admin-users',
  reviews: 'admin-reviews',
  calendar: 'admin-calendar',
  dispatch: 'admin-dispatch',
  maintenance: 'admin-maintenance',
  payments: 'admin-payments',
  cms: 'admin-cms',
}

export function parseHash(hash: string): ParsedRoute {
  const [first, second, third, fourth] = extractSegments(hash)
  if (!first) return { route: 'home', rvId: null }

  if (!second && first in SINGLE_ROUTES) {
    const matched = SINGLE_ROUTES[first]
    return matched ? { route: matched, rvId: null } : { route: 'home', rvId: null }
  }

  if (first === 'blog' && second && !third) {
    return { route: 'blog-post', rvId: safeDecode(second) }
  }

  if ((first === 'rv' || first === 'trailers') && second) {
    const id = safeDecode(second)
    if (!third) return { route: 'detail', rvId: id }
    if (third === 'floorplan' && !fourth) return { route: 'floorplan', rvId: id }
    if (third === 'gallery' && !fourth) return { route: 'gallery', rvId: id }
    return { route: 'home', rvId: null }
  }

  if (first === 'book' && second && !third) {
    return { route: 'booking', rvId: safeDecode(second) }
  }

  if (first === 'admin') {
    if (!second) return { route: 'admin', rvId: null }
    if (!third && second in ADMIN_SUBROUTES) {
      const matched = ADMIN_SUBROUTES[second]
      return matched ? { route: matched, rvId: null } : { route: 'home', rvId: null }
    }
    return { route: 'home', rvId: null }
  }

  return { route: 'home', rvId: null }
}

export function buildPath(route: RouteName, rvId?: string): string {
  switch (route) {
    case 'home': return '/'
    case 'search': return '/search'
    case 'detail': return rvId ? `/rv/${encodeURIComponent(rvId)}` : '/search'
    case 'floorplan': return rvId ? `/rv/${encodeURIComponent(rvId)}/floorplan` : '/search'
    case 'gallery': return rvId ? `/rv/${encodeURIComponent(rvId)}/gallery` : '/search'
    case 'booking': return rvId ? `/book/${encodeURIComponent(rvId)}` : '/search'
    case 'checkin': return '/checkin'
    case 'faq': return '/faq'
    case 'camping-tips': return '/camping-tips'
    case 'gallery-hub': return '/gallery'
    case 'blog': return '/blog'
    case 'blog-post': return rvId ? `/blog/${encodeURIComponent(rvId)}` : '/blog'
    case 'reviews': return '/reviews'
    case 'about': return '/about'
    case 'contact': return '/contact'
    case 'terms': return '/terms'
    case 'privacy': return '/privacy'
    case 'account': return '/account'
    case 'admin': return '/admin'
    case 'admin-listings': return '/admin/listings'
    case 'admin-reservations': return '/admin/reservations'
    case 'admin-users': return '/admin/users'
    case 'admin-reviews': return '/admin/reviews'
    case 'admin-calendar': return '/admin/calendar'
    case 'admin-dispatch': return '/admin/dispatch'
    case 'admin-maintenance': return '/admin/maintenance'
    case 'admin-payments': return '/admin/payments'
    case 'admin-cms': return '/admin/cms'
    default: return '/'
  }
}

export function buildPlatformPath(route: RouteName, rvId?: string): string {
  const sub = buildPath(route, rvId)
  return sub === '/' ? PROJECT_BASE_PATH : `${PROJECT_BASE_PATH}${sub}`
}

export function listenToHashChanges(): () => void {
  const handler = () => {
    const { route, rvId } = parseHash(window.location.hash)
    navigate(route, rvId || undefined)
  }
  window.addEventListener('hashchange', handler)
  handler()
  return () => window.removeEventListener('hashchange', handler)
}
