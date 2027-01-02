// src/projects/rv-reservations/store.ts — Store actions & public API synced with storage & PlatformShell

import type { FilterState, RVListing, Reservation, Review, RouteName, User } from './types.ts'
import {
  addReservation as persistAddReservation,
  addReview as persistAddReview,
  addUser as persistAddUser,
  deleteReview as persistDeleteReview,
  getCustomListings,
  getUserByEmail,
  getUsers,
  saveCustomListings,
  saveSession,
  updateReservationStatus as persistUpdateReservationStatus,
} from './storage.ts'
import { hashDemoPassword } from './auth.ts'
import { findConflictingReservation, getNightsBetween } from './dateUtils.ts'
import { buildPlatformPath, parseHash } from './router.ts'
import {
  DEFAULT_FILTERS,
  computeRatingSummary,
  filterListings,
  getState,
  mergeListings,
  notify,
  state,
  subscribe,
  type AppState,
} from './storeState.ts'

export { DEFAULT_FILTERS, getState, subscribe, type AppState }

let routeChangeHandler: ((platformPath: string) => void) | null = null

export function setRouteChangeHandler(handler: ((platformPath: string) => void) | null): void {
  routeChangeHandler = handler
}

export function syncRouteFromSubpath(subpath: string): void {
  const { route, rvId } = parseHash(subpath)
  if (state.route === route && state.rvId === rvId) return
  state.route = route
  state.rvId = rvId
  state.bookingStep = 1
  state.selectedFloorPlan = null
  notify()
}

export function navigate(route: RouteName, rvId?: string): void {
  state.route = route
  state.rvId = rvId || null
  state.bookingStep = 1
  state.selectedFloorPlan = null
  notify()
  if (routeChangeHandler) {
    routeChangeHandler(buildPlatformPath(route, rvId))
  }
}

export function setFilters(filters: Partial<FilterState>): void {
  state.filters = { ...state.filters, ...filters }
  if (filters.search !== undefined) state.searchQuery = filters.search
  notify()
}

export function setSearchQuery(query: string): void {
  state.searchQuery = query
  state.filters = { ...state.filters, search: query }
  notify()
}

export function resetFilters(): void {
  state.filters = { ...DEFAULT_FILTERS }
  state.searchQuery = ''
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
  saveSession(user)
  notify()
}

export function logout(): void {
  state.user = null
  state.isLoggedIn = false
  state.isAdmin = false
  state.adminVerified = false
  saveSession(null)
  notify()
}

export function registerAccount(
  name: string,
  email: string,
  password: string,
): { ok: true; user: User } | { ok: false; error: string } {
  const trimmedEmail = email.trim().toLowerCase()
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' }
  }
  if (getUserByEmail(trimmedEmail)) {
    return { ok: false, error: 'An account with this email already exists.' }
  }
  const user: User = {
    id: `user-${Date.now()}`,
    name: name.trim() || 'Guest',
    email: trimmedEmail,
    password: hashDemoPassword(trimmedEmail, password),
    role: 'guest',
    createdAt: new Date().toISOString(),
  }
  persistAddUser(user)
  state.users = getUsers()
  login(user)
  return { ok: true, user }
}

export function signInAccount(
  email: string,
  password: string,
): { ok: true; user: User } | { ok: false; error: string } {
  const trimmedEmail = email.trim().toLowerCase()
  const existing = getUserByEmail(trimmedEmail)
  if (!existing || existing.password !== hashDemoPassword(trimmedEmail, password)) {
    return { ok: false, error: 'Invalid email or password.' }
  }
  login(existing)
  return { ok: true, user: existing }
}

export function verifyAdmin(): void {
  state.adminVerified = true
  notify()
}

export function clearAdminVerified(): void {
  state.adminVerified = false
  notify()
}

export function createReservation(
  input: Omit<Reservation, 'id' | 'createdAt' | 'status'> & { status?: Reservation['status'] },
): { ok: true; reservation: Reservation } | { ok: false; error: string } {
  const nights = getNightsBetween(input.checkIn, input.checkOut)
  if (nights <= 0) {
    return { ok: false, error: 'Check-out date must be after check-in date.' }
  }
  const conflict = findConflictingReservation(state.reservations, input.rvId, input.checkIn, input.checkOut)
  if (conflict) {
    return { ok: false, error: `Selected dates overlap an existing booking (${conflict.checkIn} to ${conflict.checkOut}).` }
  }
  const reservation: Reservation = {
    ...input,
    id: `RES-${Date.now().toString(36).toUpperCase()}`,
    status: input.status ?? 'confirmed',
    createdAt: new Date().toISOString(),
  }
  persistAddReservation(reservation)
  state.reservations = [...state.reservations, reservation]
  notify()
  return { ok: true, reservation }
}

export function setReservationStatus(id: string, status: Reservation['status']): void {
  persistUpdateReservationStatus(id, status)
  state.reservations = state.reservations.map((r) => (r.id === id ? { ...r, status } : r))
  notify()
}

export function submitReview(input: { rvId: string; userName: string; rating: number; comment: string }): Review {
  const review: Review = {
    id: `rev-${Date.now()}`,
    rvId: input.rvId,
    userId: state.user?.id ?? 'guest',
    userName: input.userName.trim() || state.user?.name || 'Guest',
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    comment: input.comment.trim(),
    createdAt: new Date().toISOString(),
  }
  persistAddReview(review)
  state.reviews = [...state.reviews, review]
  notify()
  return review
}

export function removeReview(reviewId: string): void {
  persistDeleteReview(reviewId)
  state.reviews = state.reviews.filter((r) => r.id !== reviewId)
  notify()
}

export function saveListing(listing: RVListing): void {
  const custom = getCustomListings()
  const idx = custom.findIndex((item) => item.id === listing.id)
  const next = idx >= 0 ? custom.map((item, i) => (i === idx ? listing : item)) : [...custom, listing]
  saveCustomListings(next)
  state.listings = mergeListings()
  notify()
}

export function getFilteredRVs(): RVListing[] {
  return filterListings(state.listings, state.filters)
}

export function getRV(): RVListing | null {
  return state.rvId ? (state.listings.find((rv) => rv.id === state.rvId) ?? null) : null
}

export function getReviewsForRV(rvId: string): Review[] {
  return state.reviews.filter((r) => r.rvId === rvId)
}

export function getRatingSummary(rv: RVListing): { average: number; totalCount: number } {
  return computeRatingSummary(rv, state.reviews)
}
