// src/projects/rv-reservations/storage.ts — localStorage wrapper for users, reservations, reviews

import type { Reservation, Review, User } from './types.ts'

const KEYS = {
  users: 'rvr_users',
  reservations: 'rvr_reservations',
  reviews: 'rvr_reviews',
  adminPin: 'rvr_admin_pin',
} as const

const ADMIN_PIN = '1234'

function get<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function set<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

export function getUsers(): User[] {
  return get<User>(KEYS.users)
}

export function saveUsers(users: User[]): void {
  set(KEYS.users, users)
}

export function addUser(user: User): void {
  const users = getUsers()
  users.push(user)
  saveUsers(users)
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email === email)
}

export function verifyAdminPin(pin: string): boolean {
  return pin === ADMIN_PIN
}

export function getReservations(): Reservation[] {
  return get<Reservation>(KEYS.reservations)
}

export function saveReservations(reservations: Reservation[]): void {
  set(KEYS.reservations, reservations)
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
  return get<Review>(KEYS.reviews)
}

export function saveReviews(reviews: Review[]): void {
  set(KEYS.reviews, reviews)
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

export function clearAllData(): void {
  localStorage.removeItem(KEYS.users)
  localStorage.removeItem(KEYS.reservations)
  localStorage.removeItem(KEYS.reviews)
}
