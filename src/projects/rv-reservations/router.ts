// src/projects/rv-reservations/router.ts — Hash-based router

import { navigate, getState } from './store.ts'
import type { RouteName } from './types.ts'

const ROUTE_MAP: Record<string, (params: string[]) => RouteName | string | null> = {
  '': () => 'home',
  'search': () => 'search',
  'rv': (p) => {
    if (p[1] && !p[2]) return `detail:${p[1]}`
    if (p[2] === 'floorplan') return `floorplan:${p[1]}`
    if (p[2] === 'gallery') return `gallery:${p[1]}`
    return null
  },
  'book': (p) => p[1] ? `booking:${p[1]}` : null,
  'checkin': () => 'checkin',
  'admin': () => 'admin',
}

export function parseHash(hash: string): { route: RouteName; rvId: string | null } {
  const clean = hash.replace('#/', '').replace('#', '')
  const parts = clean.split('/').filter(Boolean)

  for (const [prefix, handler] of Object.entries(ROUTE_MAP)) {
    if (prefix === '' && parts.length === 0) {
      const r = handler([])
      if (r) return { route: r as RouteName, rvId: null }
    }
    if (parts[0] === prefix) {
      const r = handler(parts.slice(1))
      if (r) {
        if (typeof r === 'string' && r.includes(':')) {
          const [name, id] = r.split(':') as [RouteName, string]
          return { route: name, rvId: id }
        }
        return { route: r as RouteName, rvId: null }
      }
    }
  }

  return { route: 'home', rvId: null }
}

export function buildPath(route: RouteName, rvId?: string): string {
  switch (route) {
    case 'home': return '/'
    case 'search': return '/search'
    case 'detail': return rvId ? `/rv/${rvId}` : '/search'
    case 'floorplan': return rvId ? `/rv/${rvId}/floorplan` : '/search'
    case 'gallery': return rvId ? `/rv/${rvId}/gallery` : '/search'
    case 'booking': return rvId ? `/book/${rvId}` : '/search'
    case 'checkin': return '/checkin'
    case 'admin':
    case 'admin-listings':
    case 'admin-reservations':
    case 'admin-users':
    case 'admin-reviews': return '/admin'
    default: return '/'
  }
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
