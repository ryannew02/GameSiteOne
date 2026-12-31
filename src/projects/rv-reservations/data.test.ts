// src/projects/rv-reservations/data.test.ts — Seed data structure & count tests

import { describe, it, expect } from 'vitest'
import { AMENITIES, RV_LISTINGS, getRVById, getAllRVListings } from './data.ts'

describe('AMENITIES', () => {
  it('has exactly 18 amenities', () => {
    expect(AMENITIES).toHaveLength(18)
  })

  it('every amenity has required string fields and valid category', () => {
    const validCategories = ['comfort', 'kitchen', 'outdoor', 'power', 'safety']
    for (const a of AMENITIES) {
      expect(typeof a.id).toBe('string')
      expect(typeof a.label).toBe('string')
      expect(typeof a.icon).toBe('string')
      expect(validCategories).toContain(a.category)
    }
  })
})

describe('RV_LISTINGS', () => {
  it('has exactly 8 listings', () => {
    expect(RV_LISTINGS).toHaveLength(8)
  })

  it('every listing has all required fields with correct types', () => {
    const validConditions = ['new', 'like-new', 'excellent', 'good']
    const validUseCases = ['family-trip', 'off-grid', 'luxury', 'pet-friendly', 'full-time', 'weekend-camping']

    for (const rv of RV_LISTINGS) {
      expect(typeof rv.id).toBe('string')
      expect(typeof rv.name).toBe('string')
      expect(typeof rv.make).toBe('string')
      expect(typeof rv.model).toBe('string')
      expect(typeof rv.year).toBe('number')
      expect(validConditions).toContain(rv.condition)
      expect(typeof rv.pricePerDay).toBe('number')
      expect(Array.isArray(rv.useCases)).toBe(true)
      for (const uc of rv.useCases) {
        expect(validUseCases).toContain(uc)
      }
      expect(typeof rv.sleeps).toBe('number')
      expect(typeof rv.sqft).toBe('number')
      expect(typeof rv.dryWeight).toBe('number')
      expect(typeof rv.loadedWeight).toBe('number')
      expect(typeof rv.powerDraw).toBe('string')
      expect(Array.isArray(rv.amenities)).toBe(true)
      expect(typeof rv.rating).toBe('number')
      expect(typeof rv.reviewCount).toBe('number')
      expect(Array.isArray(rv.galleryColors)).toBe(true)
      expect(Array.isArray(rv.floorPlans)).toBe(true)
      expect(typeof rv.description).toBe('string')
      expect(typeof rv.featured).toBe('boolean')
    }
  })

  it('all amenity references resolve to known AMENITIES', () => {
    const validIds = new Set(AMENITIES.map(a => a.id))
    for (const rv of RV_LISTINGS) {
      for (const aid of rv.amenities) {
        expect(validIds.has(aid)).toBe(true)
      }
    }
  })

  it('has exactly 5 featured listings', () => {
    expect(RV_LISTINGS.filter(rv => rv.featured)).toHaveLength(5)
  })

  it('all listing IDs are unique', () => {
    const ids = RV_LISTINGS.map(rv => rv.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('all floor plans have required fields', () => {
    for (const rv of RV_LISTINGS) {
      for (const fp of rv.floorPlans) {
        expect(typeof fp.id).toBe('string')
        expect(typeof fp.name).toBe('string')
        expect(typeof fp.length).toBe('number')
        expect(typeof fp.width).toBe('number')
        expect(typeof fp.bathrooms).toBe('number')
        expect(typeof fp.bedrooms).toBe('number')
        expect(typeof fp.beds).toBe('string')
        expect(Array.isArray(fp.rooms)).toBe(true)
        for (const room of fp.rooms) {
          expect(typeof room.id).toBe('string')
          expect(typeof room.name).toBe('string')
          expect(typeof room.width).toBe('number')
          expect(typeof room.depth).toBe('number')
          expect(Array.isArray(room.features)).toBe(true)
        }
      }
    }
  })
})

describe('getRVById', () => {
  it('returns the listing for a known ID', () => {
    const rv = getRVById('rv-001')
    expect(rv).toBeDefined()
    expect(rv?.id).toBe('rv-001')
    expect(rv?.name).toBe('Serenity Cruiser 31B')
  })

  it('returns undefined for a non-existent ID', () => {
    expect(getRVById('nonexistent')).toBeUndefined()
  })
})

describe('getAllRVListings', () => {
  it('returns all 8 listings', () => {
    expect(getAllRVListings()).toHaveLength(8)
  })

  it('returns the same array reference as the module export', () => {
    expect(getAllRVListings()).toBe(RV_LISTINGS)
  })
})
