// src/projects/rv-reservations/storeState.ts — Core reactive state, snapshot cache & pure selectors

import type { FilterState, RVListing, Reservation, Review, RouteName, User } from './types.ts'
import { getAllRVListings } from './data.ts'
import { getCustomListings, getReservations, getReviews, getSession, getUsers } from './storage.ts'

export type Listener = () => void

export interface AppState {
  route: RouteName
  rvId: string | null
  user: User | null
  isLoggedIn: boolean
  isAdmin: boolean
  filters: FilterState
  listings: RVListing[]
  reservations: Reservation[]
  reviews: Review[]
  users: User[]
  selectedFloorPlan: string | null
  bookingStep: number
  checkinCode: string
  adminVerified: boolean
  searchQuery: string
}

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  useCases: [],
  sleeps: 0,
  sqftRange: [0, 500],
  priceRange: [0, 600],
  amenities: [],
  sortBy: 'price-asc',
}

export function mergeListings(): RVListing[] {
  const map = new Map<string, RVListing>()
  for (const rv of getAllRVListings()) map.set(rv.id, rv)
  for (const custom of getCustomListings()) map.set(custom.id, custom)
  return Array.from(map.values())
}

const initialUser = typeof getSession === 'function' ? getSession() : null

export const state: AppState = {
  route: 'home',
  rvId: null,
  user: initialUser,
  isLoggedIn: initialUser !== null,
  isAdmin: initialUser?.role === 'admin',
  filters: { ...DEFAULT_FILTERS },
  listings: mergeListings(),
  reservations: getReservations(),
  reviews: getReviews(),
  users: typeof getUsers === 'function' ? getUsers() : [],
  selectedFloorPlan: null,
  bookingStep: 1,
  checkinCode: '',
  adminVerified: false,
  searchQuery: '',
}

const listeners = new Set<Listener>()
let cachedSnapshot: AppState = buildSnapshot()

function buildSnapshot(): AppState {
  return {
    ...state,
    filters: { ...state.filters },
    listings: [...state.listings],
    reservations: [...state.reservations],
    reviews: [...state.reviews],
    users: [...state.users],
  }
}

export function notify(): void {
  cachedSnapshot = buildSnapshot()
  for (const fn of listeners) fn()
}

export function getState(): AppState {
  return cachedSnapshot
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function filterListings(listings: RVListing[], filters: FilterState): RVListing[] {
  const { search, useCases, sleeps, sqftRange, priceRange, amenities, sortBy } = filters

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

export function computeRatingSummary(rv: RVListing, reviews: Review[]): { average: number; totalCount: number } {
  const userReviews = reviews.filter((r) => r.rvId === rv.id)
  if (userReviews.length === 0) return { average: rv.rating, totalCount: rv.reviewCount }
  const userSum = userReviews.reduce((sum, r) => sum + r.rating, 0)
  const totalCount = rv.reviewCount + userReviews.length
  return {
    average: (rv.rating * rv.reviewCount + userSum) / totalCount,
    totalCount,
  }
}
