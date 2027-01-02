import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./storage.ts', () => ({
  getReservations: vi.fn(() => []),
  getReviews: vi.fn(() => []),
  getUsers: vi.fn(() => []),
  getUserByEmail: vi.fn(() => undefined),
}))

import * as store from './store.ts'
import { getAllRVListings } from './data.ts'
import type { User } from './types.ts'

describe('Store', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    store.navigate('home')
    store.setFilters({ search: '', useCases: [], sleeps: 0, sqftRange: [0, 500], priceRange: [0, 1000], amenities: [], sortBy: 'price-asc' })
  })

  it('returns initial state', () => {
    const state = store.getState()
    expect(state.isLoggedIn).toBe(false)
    expect(state.isAdmin).toBe(false)
    expect(state.user).toBeNull()
    expect(state.rvId).toBeNull()
    expect(state.route).toBe('home')
    expect(state.reservations).toEqual([])
    expect(state.reviews).toEqual([])
    expect(state.bookingStep).toBe(1)
    expect(state.selectedFloorPlan).toBeNull()
    expect(state.checkinCode).toBe('')
    expect(state.adminVerified).toBe(false)
    expect(state.searchQuery).toBe('')
    expect(state.filters).toEqual({
      search: '', useCases: [], sleeps: 0,
      sqftRange: [0, 500], priceRange: [0, 1000],
      amenities: [], sortBy: 'price-asc',
    })
  })

  it('navigates and resets booking state', () => {
    store.navigate('detail', 'rv-001')
    const s = store.getState()
    expect(s.route).toBe('detail')
    expect(s.rvId).toBe('rv-001')
    expect(s.bookingStep).toBe(1)
    expect(s.selectedFloorPlan).toBeNull()
  })

  it('sets filters partially', () => {
    store.setFilters({ sleeps: 4, priceRange: [100, 300] })
    const s = store.getState()
    expect(s.filters.sleeps).toBe(4)
    expect(s.filters.priceRange).toEqual([100, 300])
    expect(s.filters.sortBy).toBe('price-asc')
  })

  it('sets search query', () => {
    store.setSearchQuery('Winnebago')
    const s = store.getState()
    expect(s.searchQuery).toBe('Winnebago')
    expect(s.filters.search).toBe('Winnebago')
  })

  it('selects RV and floor plan', () => {
    store.selectRV('rv-002')
    expect(store.getState().rvId).toBe('rv-002')
    store.selectFloorPlan('fp-1')
    expect(store.getState().selectedFloorPlan).toBe('fp-1')
  })

  it('sets booking step and checkin code', () => {
    store.setBookingStep(3)
    expect(store.getState().bookingStep).toBe(3)
    store.setCheckinCode('XYZ789')
    expect(store.getState().checkinCode).toBe('XYZ789')
  })

  it('logs in guest user', () => {
    const user: User = { id: 'u1', name: 'Guest', email: 'g@g.com', password: 'x', role: 'guest', createdAt: '2024-01-01' }
    store.login(user)
    const s = store.getState()
    expect(s.isLoggedIn).toBe(true)
    expect(s.user).toEqual(user)
    expect(s.isAdmin).toBe(false)
  })

  it('logs in admin user', () => {
    const user: User = { id: 'u1', name: 'Admin', email: 'a@g.com', password: 'x', role: 'admin', createdAt: '2024-01-01' }
    store.login(user)
    expect(store.getState().isAdmin).toBe(true)
  })

  it('logs out', () => {
    store.logout()
    const s = store.getState()
    expect(s.isLoggedIn).toBe(false)
    expect(s.user).toBeNull()
    expect(s.isAdmin).toBe(false)
  })

  it('verifies admin', () => {
    store.verifyAdmin()
    expect(store.getState().adminVerified).toBe(true)
  })

  it('getFilteredRVs filters by sleeps', () => {
    store.setFilters({ ...store.getState().filters, sleeps: 6 })
    const result = store.getFilteredRVs()
    expect(result.every(rv => rv.sleeps >= 6)).toBe(true)
  })

  it('getFilteredRVs filters by price range', () => {
    store.setFilters({ ...store.getState().filters, priceRange: [150, 250] })
    const result = store.getFilteredRVs()
    expect(result.every(rv => rv.pricePerDay >= 150 && rv.pricePerDay <= 250)).toBe(true)
  })

  it('getFilteredRVs filters by amenities', () => {
    store.setFilters({ ...store.getState().filters, amenities: ['wifi', 'ac'] })
    const result = store.getFilteredRVs()
    expect(result.every(rv => rv.amenities.includes('wifi') && rv.amenities.includes('ac'))).toBe(true)
  })

  it('getFilteredRVs sorts by price asc', () => {
    store.setFilters({ ...store.getState().filters, sortBy: 'price-asc' })
    const result = store.getFilteredRVs()
    for (let i = 0; i < result.length - 1; i++)
      expect(result[i]!.pricePerDay <= result[i + 1]!.pricePerDay).toBe(true)
  })

  it('getFilteredRVs sorts by price desc', () => {
    store.setFilters({ ...store.getState().filters, sortBy: 'price-desc' })
    const result = store.getFilteredRVs()
    for (let i = 0; i < result.length - 1; i++)
      expect(result[i]!.pricePerDay >= result[i + 1]!.pricePerDay).toBe(true)
  })

  it('getFilteredRVs matches search against description', () => {
    const listings = getAllRVListings()
    const findWord = (rv: typeof listings[number]) =>
      rv.description.split(/\s+/).find((w) => {
        const lower = w.toLowerCase()
        return lower.length >= 4 &&
          !rv.name.toLowerCase().includes(lower) &&
          !rv.make.toLowerCase().includes(lower) &&
          !rv.model.toLowerCase().includes(lower)
      })
    const target = listings.find((rv) => findWord(rv) !== undefined)
    expect(target).toBeDefined()
    const word = findWord(target!)!
    store.setFilters({ search: word, sqftRange: [0, 100000], priceRange: [0, 100000] })
    const result = store.getFilteredRVs()
    expect(result.some((rv) => rv.id === target!.id)).toBe(true)
  })

  it('getFilteredRVs returns empty for non-matching search', () => {
    store.setFilters({ search: 'zzzqqqxyzzy-not-a-real-term' })
    expect(store.getFilteredRVs()).toEqual([])
  })

  it('getRV returns null when no rvId', () => {
    store.navigate('home')
    expect(store.getRV()).toBeNull()
  })

  it('getRV returns listing when rvId set', () => {
    store.navigate('detail', 'rv-001')
    const rv = store.getRV()
    expect(rv).not.toBeNull()
    expect(rv!.id).toBe('rv-001')
  })
})
