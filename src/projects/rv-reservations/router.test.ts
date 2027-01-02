import { describe, it, expect, vi, beforeEach } from 'vitest'
import { parseHash, buildPath, buildPlatformPath, listenToHashChanges } from './router.ts'
import type { RouteName } from './types.ts'
import * as store from './store.ts'

vi.mock('./store.ts', () => ({
  navigate: vi.fn(),
  getState: vi.fn(() => ({ route: 'home' as RouteName })),
}))

describe('router', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  describe('parseHash', () => {
    it('returns home for empty string and root hash', () => {
      expect(parseHash('')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('/')).toEqual({ route: 'home', rvId: null })
    })

    it('parses search, checkin, and admin routes', () => {
      expect(parseHash('#/search')).toEqual({ route: 'search', rvId: null })
      expect(parseHash('#/checkin')).toEqual({ route: 'checkin', rvId: null })
      expect(parseHash('#/admin')).toEqual({ route: 'admin', rvId: null })
      expect(parseHash('#/admin/listings')).toEqual({ route: 'admin-listings', rvId: null })
      expect(parseHash('#/admin/reservations')).toEqual({ route: 'admin-reservations', rvId: null })
      expect(parseHash('#/admin/users')).toEqual({ route: 'admin-users', rvId: null })
      expect(parseHash('#/admin/reviews')).toEqual({ route: 'admin-reviews', rvId: null })
    })

    it('parses rv detail, floorplan, gallery, and booking routes accurately', () => {
      expect(parseHash('#/rv/rv-001')).toEqual({ route: 'detail', rvId: 'rv-001' })
      expect(parseHash('/rv/rv-001')).toEqual({ route: 'detail', rvId: 'rv-001' })
      expect(parseHash('#/rv/rv-001/floorplan')).toEqual({ route: 'floorplan', rvId: 'rv-001' })
      expect(parseHash('#/rv/rv-001/gallery')).toEqual({ route: 'gallery', rvId: 'rv-001' })
      expect(parseHash('#/book/rv-042')).toEqual({ route: 'booking', rvId: 'rv-042' })
    })

    it('strips PlatformShell /apps/rv-reservations prefix when present', () => {
      expect(parseHash('#/apps/rv-reservations')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/apps/rv-reservations/search')).toEqual({ route: 'search', rvId: null })
      expect(parseHash('#/apps/rv-reservations/rv/rv-002/floorplan')).toEqual({
        route: 'floorplan',
        rvId: 'rv-002',
      })
      expect(parseHash('#/apps/rv-reservations/book/rv-003')).toEqual({
        route: 'booking',
        rvId: 'rv-003',
      })
    })

    it('falls back to home for unknown or malformed routes', () => {
      expect(parseHash('#/book')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/rv/rv-001/unknown')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/unknown/path')).toEqual({ route: 'home', rvId: null })
    })
  })

  describe('buildPath and buildPlatformPath', () => {
    it('builds relative project paths', () => {
      expect(buildPath('home')).toBe('/')
      expect(buildPath('search')).toBe('/search')
      expect(buildPath('detail', 'rv-001')).toBe('/rv/rv-001')
      expect(buildPath('detail')).toBe('/search')
      expect(buildPath('floorplan', 'rv-001')).toBe('/rv/rv-001/floorplan')
      expect(buildPath('gallery', 'rv-001')).toBe('/rv/rv-001/gallery')
      expect(buildPath('booking', '42')).toBe('/book/42')
      expect(buildPath('checkin')).toBe('/checkin')
      expect(buildPath('admin')).toBe('/admin')
      expect(buildPath('admin-listings')).toBe('/admin/listings')
      expect(buildPath('admin-reservations')).toBe('/admin/reservations')
      expect(buildPath('admin-users')).toBe('/admin/users')
      expect(buildPath('admin-reviews')).toBe('/admin/reviews')
    })

    it('builds full PlatformShell hash paths', () => {
      expect(buildPlatformPath('home')).toBe('/apps/rv-reservations')
      expect(buildPlatformPath('search')).toBe('/apps/rv-reservations/search')
      expect(buildPlatformPath('detail', 'rv-001')).toBe('/apps/rv-reservations/rv/rv-001')
    })
  })

  describe('listenToHashChanges', () => {
    it('registers hashchange listener and calls navigate on change', () => {
      let capturedHandler: (() => void) | null = null
      let currentHash = '#/apps/rv-reservations'

      const mockWindow = {
        location: { get hash() { return currentHash } },
        addEventListener: vi.fn((_event: string, handler: () => void) => {
          capturedHandler = handler
        }),
        removeEventListener: vi.fn(),
      }

      vi.stubGlobal('window', mockWindow as unknown as typeof window)

      const cleanup = listenToHashChanges()
      expect(store.navigate).toHaveBeenCalledWith('home', undefined)

      currentHash = '#/apps/rv-reservations/rv/rv-001'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('detail', 'rv-001')

      currentHash = '#/apps/rv-reservations/book/rv-002'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('booking', 'rv-002')

      cleanup()
      expect(mockWindow.removeEventListener).toHaveBeenCalledWith('hashchange', expect.any(Function))
    })
  })
})
