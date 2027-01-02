// src/projects/rv-reservations/data/fleet45.test.ts — Integrity tests for 45-unit fleet catalog

import { describe, expect, it } from 'vitest'
import { COASTAL_SEED_UNITS } from './coastalSeedUnits.ts'
import { FLEET_45, getFleetUnitById, getFleetUnitBySlug } from './fleet45.ts'
import type { TowClass } from '../typesFleet.ts'

const VALID_TOW_CLASSES: ReadonlySet<TowClass> = new Set([
  'midsize-suv',
  'half-ton',
  'three-quarter-ton',
  'delivery-only',
])

describe('FLEET_45', () => {
  it('contains 11 real seed trailers and exactly 45 total units', () => {
    expect(COASTAL_SEED_UNITS).toHaveLength(11)
    expect(FLEET_45).toHaveLength(45)
  })

  it('has unique id and slug for every unit', () => {
    const ids = new Set(FLEET_45.map((u) => u.id))
    const slugs = new Set(FLEET_45.map((u) => u.slug))
    expect(ids.size).toBe(45)
    expect(slugs.size).toBe(45)
  })

  it('uses positive integer cents rates and valid tow classes', () => {
    for (const unit of FLEET_45) {
      expect(Number.isInteger(unit.baseNightlyRateCents)).toBe(true)
      expect(unit.baseNightlyRateCents).toBeGreaterThan(0)
      expect(Number.isInteger(unit.securityDepositCents)).toBe(true)
      expect(VALID_TOW_CLASSES.has(unit.specs.towClass)).toBe(true)
      expect(unit.media.length).toBeGreaterThan(0)
    }
  })

  it('models 41 active, 3 maintenance, and 1 storage status slots', () => {
    const active = FLEET_45.filter((u) => u.status === 'active').length
    const maintenance = FLEET_45.filter((u) => u.status === 'maintenance').length
    const storage = FLEET_45.filter((u) => u.status === 'storage').length
    expect(active).toBe(41)
    expect(maintenance).toBe(3)
    expect(storage).toBe(1)
  })

  it('resolves seed trailers by slug and id', () => {
    expect(getFleetUnitBySlug('coastal-luxury')?.luxuryCollection).toBe(true)
    expect(getFleetUnitById('unit-002')?.nickname).toBe('Coastal Oasis')
  })
})
