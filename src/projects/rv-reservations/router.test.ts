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

    it('parses search, inventory alias, checkin, and admin routes', () => {
      expect(parseHash('#/search')).toEqual({ route: 'search', rvId: null })
      expect(parseHash('#/inventory')).toEqual({ route: 'search', rvId: null })
      expect(parseHash('#/checkin')).toEqual({ route: 'checkin', rvId: null })
      expect(parseHash('#/admin')).toEqual({ route: 'admin', rvId: null })
      expect(parseHash('#/admin/listings')).toEqual({ route: 'admin-listings', rvId: null })
      expect(parseHash('#/admin/reservations')).toEqual({ route: 'admin-reservations', rvId: null })
      expect(parseHash('#/admin/users')).toEqual({ route: 'admin-users', rvId: null })
      expect(parseHash('#/admin/reviews')).toEqual({ route: 'admin-reviews', rvId: null })
    })

    it('parses all new Coastal Campers content, account, and admin ops routes', () => {
      expect(parseHash('#/faq')).toEqual({ route: 'faq', rvId: null })
      expect(parseHash('#/camping-tips')).toEqual({ route: 'camping-tips', rvId: null })
      expect(parseHash('#/gallery')).toEqual({ route: 'gallery-hub', rvId: null })
      expect(parseHash('#/blog')).toEqual({ route: 'blog', rvId: null })
      expect(parseHash('#/blog/fort-desoto-camping-tips')).toEqual({
        route: 'blog-post', rvId: 'fort-desoto-camping-tips',
      })
      expect(parseHash('#/reviews')).toEqual({ route: 'reviews', rvId: null })
      expect(parseHash('#/about')).toEqual({ route: 'about', rvId: null })
      expect(parseHash('#/contact')).toEqual({ route: 'contact', rvId: null })
      expect(parseHash('#/terms')).toEqual({ route: 'terms', rvId: null })
      expect(parseHash('#/privacy')).toEqual({ route: 'privacy', rvId: null })
      expect(parseHash('#/account')).toEqual({ route: 'account', rvId: null })
      expect(parseHash('#/admin/calendar')).toEqual({ route: 'admin-calendar', rvId: null })
      expect(parseHash('#/admin/dispatch')).toEqual({ route: 'admin-dispatch', rvId: null })
      expect(parseHash('#/admin/maintenance')).toEqual({ route: 'admin-maintenance', rvId: null })
      expect(parseHash('#/admin/payments')).toEqual({ route: 'admin-payments', rvId: null })
      expect(parseHash('#/admin/cms')).toEqual({ route: 'admin-cms', rvId: null })
    })

    it('parses rv detail, trailers alias, floorplan, gallery, and booking routes', () => {
      expect(parseHash('#/rv/rv-001')).toEqual({ route: 'detail', rvId: 'rv-001' })
      expect(parseHash('#/trailers/coastal-oasis')).toEqual({ route: 'detail', rvId: 'coastal-oasis' })
      expect(parseHash('#/rv/rv-001/floorplan')).toEqual({ route: 'floorplan', rvId: 'rv-001' })
      expect(parseHash('#/rv/rv-001/gallery')).toEqual({ route: 'gallery', rvId: 'rv-001' })
      expect(parseHash('#/book/rv-042')).toEqual({ route: 'booking', rvId: 'rv-042' })
    })

    it('strips PlatformShell /apps/rv-reservations prefix when present', () => {
      expect(parseHash('#/apps/rv-reservations')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/apps/rv-reservations/search')).toEqual({ route: 'search', rvId: null })
      expect(parseHash('#/apps/rv-reservations/blog/ocala-wec')).toEqual({ route: 'blog-post', rvId: 'ocala-wec' })
      expect(parseHash('#/apps/rv-reservations/admin/calendar')).toEqual({ route: 'admin-calendar', rvId: null })
    })

    it('falls back to home for unknown or malformed routes', () => {
      expect(parseHash('#/book')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/rv/rv-001/unknown')).toEqual({ route: 'home', rvId: null })
      expect(parseHash('#/unknown/path')).toEqual({ route: 'home', rvId: null })
    })
  })

  describe('buildPath and buildPlatformPath', () => {
    it('builds relative project paths including new routes', () => {
      expect(buildPath('home')).toBe('/')
      expect(buildPath('search')).toBe('/search')
      expect(buildPath('detail', 'rv-001')).toBe('/rv/rv-001')
      expect(buildPath('detail')).toBe('/search')
      expect(buildPath('faq')).toBe('/faq')
      expect(buildPath('camping-tips')).toBe('/camping-tips')
      expect(buildPath('gallery-hub')).toBe('/gallery')
      expect(buildPath('blog')).toBe('/blog')
      expect(buildPath('blog-post', 'my-post')).toBe('/blog/my-post')
      expect(buildPath('blog-post')).toBe('/blog')
      expect(buildPath('reviews')).toBe('/reviews')
      expect(buildPath('about')).toBe('/about')
      expect(buildPath('contact')).toBe('/contact')
      expect(buildPath('terms')).toBe('/terms')
      expect(buildPath('privacy')).toBe('/privacy')
      expect(buildPath('account')).toBe('/account')
      expect(buildPath('admin-calendar')).toBe('/admin/calendar')
      expect(buildPath('admin-dispatch')).toBe('/admin/dispatch')
      expect(buildPath('admin-maintenance')).toBe('/admin/maintenance')
      expect(buildPath('admin-payments')).toBe('/admin/payments')
      expect(buildPath('admin-cms')).toBe('/admin/cms')
    })

    it('builds full PlatformShell hash paths', () => {
      expect(buildPlatformPath('home')).toBe('/apps/rv-reservations')
      expect(buildPlatformPath('search')).toBe('/apps/rv-reservations/search')
      expect(buildPlatformPath('contact')).toBe('/apps/rv-reservations/contact')
    })
  })

  describe('listenToHashChanges', () => {
    it('registers hashchange listener and calls navigate on change', () => {
      let capturedHandler: (() => void) | null = null
      let currentHash = '#/apps/rv-reservations'
      const mockWindow = {
        location: { get hash() { return currentHash } },
        addEventListener: vi.fn((_event: string, handler: () => void) => { capturedHandler = handler }),
        removeEventListener: vi.fn(),
      }
      vi.stubGlobal('window', mockWindow as unknown as typeof window)
      const cleanup = listenToHashChanges()
      expect(store.navigate).toHaveBeenCalledWith('home', undefined)
      currentHash = '#/apps/rv-reservations/rv/rv-001'
      capturedHandler!()
      expect(store.navigate).toHaveBeenCalledWith('detail', 'rv-001')
      cleanup()
      expect(mockWindow.removeEventListener).toHaveBeenCalledWith('hashchange', expect.any(Function))
    })
  })
})
