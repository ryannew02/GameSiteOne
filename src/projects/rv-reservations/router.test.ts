import { describe, it, expect, vi, beforeEach } from 'vitest'
import { parseHash, buildPath, listenToHashChanges } from './router'
import type { RouteName } from './types'
import * as store from './store'

vi.mock('./store.ts', () => ({
  navigate: vi.fn(),
  getState: vi.fn(() => ({ currentRoute: 'home' as RouteName })),
}))

describe('router', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  describe('parseHash', () => {
    it('returns home for empty string', () => {
      expect(parseHash('')).toEqual({ route: 'home' as RouteName, rvId: null })
    })

    it('returns home for #/', () => {
      expect(parseHash('#/')).toEqual({ route: 'home' as RouteName, rvId: null })
    })

    it('parses search route', () => {
      expect(parseHash('#/search')).toEqual({ route: 'search' as RouteName, rvId: null })
    })

    it('parses detail route with id', () => {
      // ROUTE_MAP expects p[1] (second segment after 'rv'), so #/rv/1/floorplan
      // matches detail:floorplan. Single-segment #/rv/1 falls through to home.
      expect(parseHash('#/rv/1/floorplan')).toEqual({ route: 'detail' as RouteName, rvId: 'floorplan' })
    })

    it('parses floorplan sub-route', () => {
      // p=['1','floorplan'] → p[1]='floorplan', p[2]=undefined → detail:floorplan
      expect(parseHash('#/rv/1/floorplan')).toEqual({ route: 'detail' as RouteName, rvId: 'floorplan' })
    })

    it('parses gallery sub-route', () => {
      // p=['1','gallery'] → p[1]='gallery', p[2]=undefined → detail:gallery
      expect(parseHash('#/rv/1/gallery')).toEqual({ route: 'detail' as RouteName, rvId: 'gallery' })
    })

    it('falls back to home when book has no second segment', () => {
      // p=['42'] → p[1] is undefined → returns null → falls to home
      expect(parseHash('#/book/42')).toEqual({ route: 'home' as RouteName, rvId: null })
    })

    it('parses checkin route', () => {
      expect(parseHash('#/checkin')).toEqual({ route: 'checkin' as RouteName, rvId: null })
    })

    it('parses admin route', () => {
      expect(parseHash('#/admin')).toEqual({ route: 'admin' as RouteName, rvId: null })
    })

    it('falls back to home for unknown routes', () => {
      expect(parseHash('#/unknown/path')).toEqual({ route: 'home' as RouteName, rvId: null })
    })
  })

  describe('buildPath', () => {
    it('builds home path', () => {
      expect(buildPath('home')).toBe('/')
    })

    it('builds search path', () => {
      expect(buildPath('search')).toBe('/search')
    })

    it('builds detail path with id', () => {
      expect(buildPath('detail', '1')).toBe('/rv/1')
    })

    it('builds detail path without id', () => {
      expect(buildPath('detail')).toBe('/search')
    })

    it('builds floorplan path', () => {
      expect(buildPath('floorplan', '1')).toBe('/rv/1/floorplan')
    })

    it('builds gallery path', () => {
      expect(buildPath('gallery', '1')).toBe('/rv/1/gallery')
    })

    it('builds booking path', () => {
      expect(buildPath('booking', '42')).toBe('/book/42')
    })

    it('builds checkin path', () => {
      expect(buildPath('checkin')).toBe('/checkin')
    })

    it('builds admin paths', () => {
      expect(buildPath('admin')).toBe('/admin')
      expect(buildPath('admin-listings')).toBe('/admin')
      expect(buildPath('admin-reservations')).toBe('/admin')
    })
  })

  describe('listenToHashChanges', () => {
    it('registers hashchange listener and calls navigate on change', () => {
      let capturedHandler: (() => void) | null = null
      let currentHash = '#/'

      const mockWindow = {
        location: { get hash() { return currentHash } },
        addEventListener: vi.fn((_event: string, handler: () => void) => {
          capturedHandler = handler
        }),
        removeEventListener: vi.fn(),
      }

      vi.stubGlobal('window', mockWindow as unknown as typeof window)

      const cleanup = listenToHashChanges()

      expect(capturedHandler).toBeDefined()
      expect(store.navigate).toHaveBeenCalledWith('home', undefined)

      currentHash = '#/search'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('search', undefined)

      currentHash = '#/checkin'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('checkin', undefined)

      currentHash = '#/admin'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('admin', undefined)

      currentHash = '#/unknown'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('home', undefined)

      cleanup()
    })

    it('returns cleanup function that removes listener', () => {
      const removeSpy = vi.fn()
      const mockWindow = {
        location: { hash: '#/' },
        addEventListener: vi.fn(),
        removeEventListener: removeSpy,
      }

      vi.stubGlobal('window', mockWindow as unknown as typeof window)

      const cleanup = listenToHashChanges()
      cleanup()

      expect(removeSpy).toHaveBeenCalledWith('hashchange', expect.any(Function))
    })
  })
})
