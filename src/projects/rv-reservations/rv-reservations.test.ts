import { describe, it, expect } from 'vitest'
import { rvReservationsManifest } from './manifest.ts'

describe('Rv Reservations project manifest', () => {
  it('declares valid isolated metadata', () => {
    expect(rvReservationsManifest.id).toBe('rv-reservations')
    expect(rvReservationsManifest.category).toBe('apps')
  })
})
