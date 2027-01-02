import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { RVListing, Reservation, Review, User } from './types.ts'

const mem = vi.hoisted(() => ({
  users: [] as User[],
  reservations: [] as Reservation[],
  reviews: [] as Review[],
  session: null as User | null,
  customListings: [] as RVListing[],
}))

vi.mock('./storage.ts', () => ({
  getReservations: vi.fn(() => mem.reservations),
  getReviews: vi.fn(() => mem.reviews),
  getUsers: vi.fn(() => [...mem.users]),
  getSession: vi.fn(() => mem.session),
  saveSession: vi.fn((u: User | null) => { mem.session = u }),
  getUserByEmail: vi.fn((email: string) => mem.users.find((u) => u.email === email.trim().toLowerCase())),
  addUser: vi.fn((u: User) => { mem.users.push(u) }),
  addReservation: vi.fn((r: Reservation) => { mem.reservations.push(r) }),
  updateReservationStatus: vi.fn((id: string, status: Reservation['status']) => {
    const hit = mem.reservations.find((r) => r.id === id)
    if (hit) hit.status = status
  }),
  addReview: vi.fn((r: Review) => { mem.reviews.push(r) }),
  deleteReview: vi.fn((id: string) => { mem.reviews = mem.reviews.filter((r) => r.id !== id) }),
  getCustomListings: vi.fn(() => [...mem.customListings]),
  saveCustomListings: vi.fn((items: RVListing[]) => { mem.customListings = items }),
}))

import * as store from './store.ts'
import { getAllRVListings } from './data.ts'

describe('Store', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mem.users = []
    mem.reservations = []
    mem.reviews = []
    mem.session = null
    mem.customListings = []
    store.resetFilters()
    store.navigate('home')
    store.logout()
    store.setRouteChangeHandler(null)
  })

  it('returns cached snapshot reference between mutations and updates on change', () => {
    const s1 = store.getState()
    const s2 = store.getState()
    expect(s1).toBe(s2)
    store.setSearchQuery('Winnebago')
    const s3 = store.getState()
    expect(s3).not.toBe(s1)
    expect(s3.searchQuery).toBe('Winnebago')
    expect(s3.filters.search).toBe('Winnebago')
  })

  it('keeps searchQuery synced when setFilters updates search', () => {
    store.setFilters({ search: 'Airstream' })
    expect(store.getState().searchQuery).toBe('Airstream')
    expect(store.getState().filters.search).toBe('Airstream')
  })

  it('forwards navigate to PlatformShell handler and syncs subpath without re-firing handler', () => {
    const handler = vi.fn()
    store.setRouteChangeHandler(handler)
    store.navigate('detail', 'rv-001')
    expect(handler).toHaveBeenCalledWith('/apps/rv-reservations/rv/rv-001')
    handler.mockClear()
    store.syncRouteFromSubpath('/rv/rv-002/gallery')
    expect(store.getState().route).toBe('gallery')
    expect(store.getState().rvId).toBe('rv-002')
    expect(handler).not.toHaveBeenCalled()
  })

  it('registers guest accounts (never elevates admin from email) and signs in with hashed password', () => {
    const reg = store.registerAccount('Alex', 'admin-fake@example.com', 'secret123')
    expect(reg.ok).toBe(true)
    if (!reg.ok) return
    expect(reg.user.role).toBe('guest')
    expect(reg.user.password).not.toBe('secret123')
    expect(store.getState().isAdmin).toBe(false)

    const dup = store.registerAccount('Alex', 'admin-fake@example.com', 'secret123')
    expect(dup.ok).toBe(false)

    store.logout()
    expect(store.signInAccount('admin-fake@example.com', 'wrongpass').ok).toBe(false)
    expect(store.signInAccount('admin-fake@example.com', 'secret123').ok).toBe(true)
  })

  it('creates reservations, prevents overlapping dates, and updates status', () => {
    const first = store.createReservation({
      rvId: 'rv-001',
      rvName: 'Serenity Cruiser 31B',
      guestName: 'Jordan',
      guestEmail: 'j@example.com',
      guestPhone: '555-0100',
      guestCount: 2,
      checkIn: '2027-06-10',
      checkOut: '2027-06-15',
      totalPrice: 1568,
    })
    expect(first.ok).toBe(true)
    if (!first.ok) return
    expect(first.reservation.id).toMatch(/^RES-/)

    const overlap = store.createReservation({
      rvId: 'rv-001',
      rvName: 'Serenity Cruiser 31B',
      guestName: 'Taylor',
      guestEmail: 't@example.com',
      guestPhone: '555-0101',
      guestCount: 2,
      checkIn: '2027-06-12',
      checkOut: '2027-06-18',
      totalPrice: 1881,
    })
    expect(overlap.ok).toBe(false)

    store.setReservationStatus(first.reservation.id, 'checked-in')
    expect(store.getState().reservations.find((r) => r.id === first.reservation.id)?.status).toBe('checked-in')
  })

  it('computes weighted rating summary after submitting and removing reviews', () => {
    const rv = getAllRVListings()[0]!
    const base = store.getRatingSummary(rv)
    expect(base.totalCount).toBe(rv.reviewCount)

    const rev = store.submitReview({ rvId: rv.id, userName: 'Sam', rating: 5, comment: 'Great coach!' })
    const updated = store.getRatingSummary(rv)
    expect(updated.totalCount).toBe(rv.reviewCount + 1)

    store.removeReview(rev.id)
    expect(store.getRatingSummary(rv).totalCount).toBe(rv.reviewCount)
  })

  it('filters and sorts RV listings properly', () => {
    store.setFilters({ sleeps: 6 })
    expect(store.getFilteredRVs().every((rv) => rv.sleeps >= 6)).toBe(true)

    store.resetFilters()
    store.setFilters({ priceRange: [150, 250] })
    expect(store.getFilteredRVs().every((rv) => rv.pricePerDay >= 150 && rv.pricePerDay <= 250)).toBe(true)

    store.resetFilters()
    store.setFilters({ amenities: ['wifi', 'ac'] })
    expect(store.getFilteredRVs().every((rv) => rv.amenities.includes('wifi') && rv.amenities.includes('ac'))).toBe(true)

    store.resetFilters()
    store.setFilters({ search: 'riveted-aluminum' })
    expect(store.getFilteredRVs().some((rv) => rv.id === 'rv-002')).toBe(true)

    store.resetFilters()
    store.setFilters({ search: 'zzzqqqxyzzy-not-a-real-term' })
    expect(store.getFilteredRVs()).toEqual([])
  })

  it('verifies and clears admin state without global window flags', () => {
    store.verifyAdmin()
    expect(store.getState().adminVerified).toBe(true)
    store.clearAdminVerified()
    expect(store.getState().adminVerified).toBe(false)
  })
})
