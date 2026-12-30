// src/projects/tactics-strategy/render/dioramaMath.test.ts
import { describe, expect, it } from 'vitest'
import { MAPS } from '../game/maps.ts'
import {
  TERRAIN_HEIGHTS,
  WATER_SURFACE_Y,
  computeOrthoZoom,
  computeTileTintRGB,
  deterministicHash,
  getBrazierCoords,
  getBridgeAxis,
  getSurfaceY,
  getWaterBankEdges,
  groupTilesByTerrain,
  tileToWorldXZ,
} from './dioramaMath.ts'
import { flattenMapTiles } from './useDioramaState.ts'

describe('dioramaMath pure helpers', () => {
  it('centers tile coordinates symmetrically around world origin for even and odd grids', () => {
    const cr = MAPS.crossroads // 8x8
    const tl = tileToWorldXZ(0, 0, cr)
    const br = tileToWorldXZ(7, 7, cr)
    expect(tl.x).toBeCloseTo(-br.x)
    expect(tl.z).toBeCloseTo(-br.z)
    expect(getSurfaceY('hill')).toBeGreaterThan(getSurfaceY('plains'))
    expect(getSurfaceY('water')).toBeLessThan(getSurfaceY('plains'))
    expect(TERRAIN_HEIGHTS.fortress).toBe(1.2)
  })

  it('groups tiles by terrain preserving total tile count (<= 7 instanced meshes)', () => {
    const tiles = flattenMapTiles(MAPS['twin-forts'])
    const groups = groupTilesByTerrain(tiles)
    expect(groups.length).toBeLessThanOrEqual(7)
    const sum = groups.reduce((acc, g) => acc + g.tiles.length, 0)
    expect(sum).toBe(100)
  })

  it('detects River Ford bridge crossings on passable tiles flanked by water', () => {
    expect(getBridgeAxis(MAPS['river-ford'], 4, 2)).toBe('x')
    expect(getBridgeAxis(MAPS['river-ford'], 4, 5)).toBe('x')
    expect(getBridgeAxis(MAPS['river-ford'], 4, 1)).toBeNull() // water tile itself is impassable
  })

  it('caps brazier point lights at <= 4 and returns deterministic hashes', () => {
    for (const map of Object.values(MAPS)) {
      const braziers = getBrazierCoords(map)
      expect(braziers.length).toBeGreaterThanOrEqual(2)
      expect(braziers.length).toBeLessThanOrEqual(4)
    }
    expect(deterministicHash(3, 5, 1)).toBe(deterministicHash(3, 5, 1))
    expect(deterministicHash(3, 5, 1)).toBeGreaterThanOrEqual(0)
    expect(deterministicHash(3, 5, 1)).toBeLessThan(1)
  })

  it('scales orthographic zoom down cleanly for portrait mobile vs desktop', () => {
    const desktop = computeOrthoZoom(10, 10, 1280, 720)
    const mobile = computeOrthoZoom(10, 10, 390, 844)
    expect(desktop).toBeGreaterThan(mobile)
    expect(mobile).toBeGreaterThanOrEqual(20)
    expect(desktop).toBeLessThanOrEqual(82)
  })

  it('produces deterministic per-tile tint jitter bounded within +/-8%', () => {
    const a = computeTileTintRGB(2, 3)
    const b = computeTileTintRGB(2, 3)
    const c = computeTileTintRGB(5, 7)
    expect(a).toEqual(b)
    expect(a).not.toEqual(c)
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 10; col++) {
        for (const ch of computeTileTintRGB(col, row)) {
          expect(ch).toBeGreaterThanOrEqual(0.92)
          expect(ch).toBeLessThanOrEqual(1.08)
        }
      }
    }
  })

  it('recesses water surface below banks and detects only land-facing foam edges', () => {
    expect(WATER_SURFACE_Y).toBeCloseTo(0.54)
    expect(WATER_SURFACE_Y).toBeGreaterThan(getSurfaceY('water'))
    expect(WATER_SURFACE_Y).toBeLessThan(getSurfaceY('plains'))
    const cr = MAPS.crossroads
    const edges = getWaterBankEdges([{ col: 2, row: 2 }], cr)
    expect(edges.map((e) => e.side).sort()).toEqual(['e', 'n', 's', 'w'])
    const rf = MAPS['river-ford']
    const northBank = getWaterBankEdges([{ col: 4, row: 0 }], rf)
    expect(northBank.map((e) => e.side).sort()).toEqual(['e', 'w'])
  })
})
