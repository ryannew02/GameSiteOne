// src/projects/rv-reservations/store.ts — Simple reactive state store

import type { FilterState, Reservation, Review, RouteName, User } from './types.ts'
import { getAllRVListings, getRVById } from './data.ts'
import { getReservations, getReviews } from './storage.ts'

type Listener = () => void

interface AppState {
  route: RouteName
  rvId: string | null
  user: User | null
  isLoggedIn: boolean
  isAdmin: boolean
  filters: FilterState
  reservations: Reservation[]
  reviews: Review[]
  selectedFloorPlan: string | null
  bookingStep: number
  checkinCode: string
  adminVerified: boolean
  searchQuery: string
}

const DEFAULT_FILTERS: FilterState = {
  search: '',
  useCases: [],
  sleeps: 0,
  sqftRange: [0, 500],
  priceRange: [0, 1000],
  amenities: [],
  sortBy: 'price-asc',
}

const state: AppState = {
  route: 'home',
  rvId: null,
  user: null,
  isLoggedIn: false,
  isAdmin: false,
  filters: { ...DEFAULT_FILTERS },
  reservations: getReservations(),
  reviews: getReviews(),
  selectedFloorPlan: null,
  bookingStep: 1,
  checkinCode: '',
  adminVerified: false,
  searchQuery: '',
}

const listeners = new Set<Listener>()

export function getState(): AppState {
  return { ...state, filters: { ...state.filters } }
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function notify(): void {
  for (const fn of listeners) fn()
}

export function navigate(route: RouteName, rvId?: string): void {
  state.route = route
  state.rvId = rvId || null
  state.bookingStep = 1
  state.selectedFloorPlan = null
  notify()
}

export function setFilters(filters: Partial<FilterState>): void {
  state.filters = { ...state.filters, ...filters }
  notify()
}

export function setSearchQuery(query: string): void {
  state.searchQuery = query
  state.filters.search = query
  notify()
}

export function selectRV(rvId: string): void {
  state.rvId = rvId
  notify()
}

export function selectFloorPlan(planId: string): void {
  state.selectedFloorPlan = planId
  notify()
}

export function setBookingStep(step: number): void {
  state.bookingStep = step
  notify()
}

export function setCheckinCode(code: string): void {
  state.checkinCode = code
  notify()
}

export function login(user: User): void {
  state.user = user
  state.isLoggedIn = true
  state.isAdmin = user.role === 'admin'
  notify()
}

export function logout(): void {
  state.user = null
  state.isLoggedIn = false
  state.isAdmin = false
  notify()
}

export function verifyAdmin(): void {
  state.adminVerified = true
  notify()
}

export function getFilteredRVs() {
  const listings = getAllRVListings()
  const { search, useCases, sleeps, sqftRange, priceRange, amenities, sortBy } = state.filters

  const result = listings.filter((rv) => {
    if (search) {
      const q = search.toLowerCase()
      if (
        !rv.name.toLowerCase().includes(q) &&
        !rv.make.toLowerCase().includes(q) &&
        !rv.model.toLowerCase().includes(q) &&
        !rv.description.toLowerCase().includes(q)
      ) return false
    }
    if (useCases.length > 0 && !useCases.some((uc) => rv.useCases.includes(uc))) return false
    if (sleeps > 0 && rv.sleeps < sleeps) return false
    if (rv.sqft < sqftRange[0] || rv.sqft > sqftRange[1]) return false
    if (rv.pricePerDay < priceRange[0] || rv.pricePerDay > priceRange[1]) return false
    if (amenities.length > 0 && !amenities.every((a) => rv.amenities.includes(a))) return false
    return true
  })

  switch (sortBy) {
    case 'price-asc': result.sort((a, b) => a.pricePerDay - b.pricePerDay); break
    case 'price-desc': result.sort((a, b) => b.pricePerDay - a.pricePerDay); break
    case 'rating': result.sort((a, b) => b.rating - a.rating); break
    case 'newest': result.sort((a, b) => b.year - a.year); break
  }

  return result
}

export function getRV() {
  return state.rvId ? getRVById(state.rvId) : null
}
