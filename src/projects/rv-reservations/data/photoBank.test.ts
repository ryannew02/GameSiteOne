// src/projects/rv-reservations/data/photoBank.test.ts — Integrity checks for local curated photo bank

import { describe, expect, it } from 'vitest'
import { COASTAL_SEED_UNITS } from './coastalSeedUnits.ts'
import { FLEET_45 } from './fleet45.ts'
import { GALLERY_STORY_PHOTOS, SITE_PHOTOS, type GalleryCategory } from './photoBank.ts'

const VALID_CATEGORIES: ReadonlySet<Exclude<GalleryCategory, 'all'>> = new Set([
  'life',
  'evenings',
  'interiors',
  'fleet',
])

describe('photoBank integrity', () => {
  it('exports non-empty local asset URLs for all site story slots', () => {
    for (const [key, url] of Object.entries(SITE_PHOTOS)) {
      expect(url.length, `Missing URL for SITE_PHOTOS.${key}`).toBeGreaterThan(0)
      expect(url.startsWith('http://') || url.startsWith('https://')).toBe(false)
    }
  })

  it('wires at least two local photos with alt text into every seed trailer', () => {
    for (const unit of COASTAL_SEED_UNITS) {
      expect(unit.media.length, `${unit.id} media count`).toBeGreaterThanOrEqual(2)
      for (const m of unit.media) {
        expect(m.url.length, `${m.id} url`).toBeGreaterThan(0)
        expect(m.alt.length, `${m.id} alt`).toBeGreaterThan(5)
      }
    }
  })

  it('provides a non-empty primary photo for all 45 fleet units', () => {
    for (const unit of FLEET_45) {
      expect(unit.media[0]?.url.length ?? 0, `${unit.id} primary photo`).toBeGreaterThan(0)
    }
  })

  it('contains unique gallery story IDs and valid categories', () => {
    const ids = new Set(GALLERY_STORY_PHOTOS.map((g) => g.id))
    expect(ids.size).toBe(GALLERY_STORY_PHOTOS.length)
    for (const item of GALLERY_STORY_PHOTOS) {
      expect(VALID_CATEGORIES.has(item.category)).toBe(true)
      expect(item.url.length).toBeGreaterThan(0)
    }
  })
})
