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
  // Strip PlatformShell prefix when a full hash like #/apps/rv-reservations/search is passed
  if (raw[0] === 'apps' && raw[1] === 'rv-reservations') {
    return raw.slice(2)
  }
  return raw
}

export function parseHash(hash: string): ParsedRoute {
  const parts = extractSegments(hash)
  const [first, second, third, fourth] = parts

  if (!first) return { route: 'home', rvId: null }

  if (first === 'search' && !second) return { route: 'search', rvId: null }
  if (first === 'checkin' && !second) return { route: 'checkin', rvId: null }

  if (first === 'rv' && second) {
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
    if (second === 'listings' && !third) return { route: 'admin-listings', rvId: null }
    if (second === 'reservations' && !third) return { route: 'admin-reservations', rvId: null }
    if (second === 'users' && !third) return { route: 'admin-users', rvId: null }
    if (second === 'reviews' && !third) return { route: 'admin-reviews', rvId: null }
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
    case 'admin': return '/admin'
    case 'admin-listings': return '/admin/listings'
    case 'admin-reservations': return '/admin/reservations'
    case 'admin-users': return '/admin/users'
    case 'admin-reviews': return '/admin/reviews'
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
