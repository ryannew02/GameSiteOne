// src/projects/rv-reservations/storage.test.ts — localStorage wrapper tests
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Reservation, Review, User } from './types.ts'
import {
  getReservations,
  saveReservations,
  getReviews,
  saveReviews,
  getUsers,
  saveUsers,
} from './storage.ts'

/* ─── helpers ─── */

function createMockStorage(): Storage {
  const data = new Map<string, string>()
  return {
    getItem: vi.fn((key: string) => data.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => data.set(key, value)),
    removeItem: vi.fn((key: string) => data.delete(key)),
    clear: vi.fn(() => data.clear()),
    key: vi.fn(() => ''),
    get length() { return data.size },
  } as unknown as Storage
}

function resetStorage(): void {
  vi.stubGlobal('localStorage', createMockStorage())
}

/* ─── getReservations / saveReservations ─── */

describe('getReservations', () => {
  beforeEach(resetStorage)

  it('returns [] when no reservations exist', () => {
    expect(getReservations()).toEqual([])
  })

  it('returns saved reservations after saveReservations', () => {
    const item: Reservation = {
      id: 'r1', rvId: 'rv-1', rvName: 'Road King',
      guestName: 'Alice', guestEmail: 'a@b.com', guestPhone: '555',
      guestCount: 2, checkIn: '2026-01-01', checkOut: '2026-01-03',
      totalPrice: 500, status: 'pending', createdAt: '2026-01-01T00:00:00Z',
    }
    saveReservations([item])
    expect(getReservations()).toEqual([item])
  })
})

describe('saveReservations', () => {
  beforeEach(resetStorage)

  it('persists data under the correct localStorage key', () => {
    const item: Reservation = {
      id: 'r2', rvId: 'rv-2', rvName: 'Desert Hopper',
      guestName: 'Bob', guestEmail: 'b@b.com', guestPhone: '555',
      guestCount: 1, checkIn: '2026-02-01', checkOut: '2026-02-05',
      totalPrice: 800, status: 'confirmed', createdAt: '2026-02-01T00:00:00Z',
    }
    saveReservations([item])
    const storage = localStorage as unknown as Storage & { setItem: ReturnType<typeof vi.fn> }
    expect(storage.setItem).toHaveBeenCalledWith(
      'rvr_reservations',
      JSON.stringify([item]),
    )
  })
})

/* ─── getReviews / saveReviews ─── */

describe('getReviews', () => {
  beforeEach(resetStorage)

  it('returns [] when no reviews exist', () => {
    expect(getReviews()).toEqual([])
  })

  it('returns saved reviews after saveReviews', () => {
    const review: Review = {
      id: 'rev-1', rvId: 'rv-1', userId: 'u1',
      userName: 'Carol', rating: 5, comment: 'Amazing!',
      createdAt: '2026-03-01T00:00:00Z',
    }
    saveReviews([review])
    expect(getReviews()).toEqual([review])
  })
})

describe('saveReviews', () => {
  beforeEach(resetStorage)

  it('persists data under the correct localStorage key', () => {
    const review: Review = {
      id: 'rev-2', rvId: 'rv-1', userId: 'u2',
      userName: 'Dave', rating: 4, comment: 'Great trip',
      createdAt: '2026-04-01T00:00:00Z',
    }
    saveReviews([review])
    const storage = localStorage as unknown as Storage & { setItem: ReturnType<typeof vi.fn> }
    expect(storage.setItem).toHaveBeenCalledWith(
      'rvr_reviews',
      JSON.stringify([review]),
    )
  })
})

/* ─── getUsers / saveUsers ─── */

describe('getUsers', () => {
  beforeEach(resetStorage)

  it('returns [] when no users exist', () => {
    expect(getUsers()).toEqual([])
  })

  it('returns saved users after saveUsers', () => {
    const user: User = {
      id: 'u1', name: 'Eve', email: 'eve@x.com',
      password: 'hash', role: 'admin',
      createdAt: '2026-05-01T00:00:00Z',
    }
    saveUsers([user])
    expect(getUsers()).toEqual([user])
  })
})

describe('saveUsers', () => {
  beforeEach(resetStorage)

  it('persists data under the correct localStorage key', () => {
    const user: User = {
      id: 'u2', name: 'Frank', email: 'frank@x.com',
      password: 'hash', role: 'guest',
      createdAt: '2026-06-01T00:00:00Z',
    }
    saveUsers([user])
    const storage = localStorage as unknown as Storage & { setItem: ReturnType<typeof vi.fn> }
    expect(storage.setItem).toHaveBeenCalledWith(
      'rvr_users',
      JSON.stringify([user]),
    )
  })
})
