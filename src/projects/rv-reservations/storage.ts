// src/projects/rv-reservations/storage.ts — Centralized localStorage persistence wrapper

import type { RVListing, Reservation, Review, User } from './types.ts'

const KEYS = {
  users: 'rvr_users',
  reservations: 'rvr_reservations',
  reviews: 'rvr_reviews',
  session: 'rvr_session',
  customListings: 'rvr_custom_listings',
} as const

const ADMIN_PIN = '1234'

function readArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

function writeJson<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getUsers(): User[] {
  return readArray<User>(KEYS.users)
}

export function saveUsers(users: User[]): void {
  writeJson(KEYS.users, users)
}

export function addUser(user: User): void {
  const users = getUsers()
  users.push(user)
  saveUsers(users)
}

export function getUserByEmail(email: string): User | undefined {
  const target = email.trim().toLowerCase()
  return getUsers().find((u) => u.email.trim().toLowerCase() === target)
}

export function getSession(): User | null {
  try {
    const raw = localStorage.getItem(KEYS.session)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

export function saveSession(user: User | null): void {
  try {
    if (user) localStorage.setItem(KEYS.session, JSON.stringify(user))
    else localStorage.removeItem(KEYS.session)
  } catch {
    // Ignore storage errors
  }
}

export function verifyAdminPin(pin: string): boolean {
  return pin === ADMIN_PIN
}

export function getReservations(): Reservation[] {
  return readArray<Reservation>(KEYS.reservations)
}

export function saveReservations(reservations: Reservation[]): void {
  writeJson(KEYS.reservations, reservations)
}

export function addReservation(reservation: Reservation): void {
  const reservations = getReservations()
  reservations.push(reservation)
  saveReservations(reservations)
}

export function updateReservationStatus(id: string, status: Reservation['status']): void {
  const reservations = getReservations()
  const res = reservations.find((r) => r.id === id)
  if (res) {
    res.status = status
    saveReservations(reservations)
  }
}

export function getReviews(): Review[] {
  return readArray<Review>(KEYS.reviews)
}

export function saveReviews(reviews: Review[]): void {
  writeJson(KEYS.reviews, reviews)
}

export function addReview(review: Review): void {
  const reviews = getReviews()
  reviews.push(review)
  saveReviews(reviews)
}

export function getReviewsByRV(rvId: string): Review[] {
  return getReviews().filter((r) => r.rvId === rvId)
}

export function deleteReview(reviewId: string): void {
  const reviews = getReviews().filter((r) => r.id !== reviewId)
  saveReviews(reviews)
}

export function getCustomListings(): RVListing[] {
  return readArray<RVListing>(KEYS.customListings)
}

export function saveCustomListings(listings: RVListing[]): void {
  writeJson(KEYS.customListings, listings)
}

export function clearAllData(): void {
  try {
    localStorage.removeItem(KEYS.users)
    localStorage.removeItem(KEYS.reservations)
    localStorage.removeItem(KEYS.reviews)
    localStorage.removeItem(KEYS.session)
    localStorage.removeItem(KEYS.customListings)
  } catch {
    // Ignore storage errors
  }
}

export function readScopedJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeScopedJson<T>(key: string, data: T): void {
  writeJson(key, data)
}

