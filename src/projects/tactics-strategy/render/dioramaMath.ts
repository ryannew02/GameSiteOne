// src/projects/tactics-strategy/render/dioramaMath.ts
// Pure coordinate and elevation helpers for the 3D diorama (zero Three.js imports).

import { getTileAt } from '../game/maps.ts'
import { TERRAIN } from '../game/terrain.ts'
import type { GridCoord, MapDef, TerrainId } from '../game/types.ts'
import type { FlatTile } from './useDioramaState.ts'

export const TILE_SIZE = 1
export const WATER_SURFACE_Y = 0.54
export const PLINTH_HEIGHT = 0.55

export const TERRAIN_HEIGHTS: Readonly<Record<TerrainId, number>> = {
  plains: 1.0,
  forest: 1.0,
  hill: 1.6,
  water: 0.34,
  fortress: 1.2,
  hqPlayer: 1.25,
  hqEnemy: 1.25,
}

export function tileToWorldXZ(col: number, row: number, map: MapDef): { x: number; z: number } {
  return {
    x: (col - (map.cols - 1) / 2) * TILE_SIZE,
    z: (row - (map.rows - 1) / 2) * TILE_SIZE,
  }
}

export function getSurfaceY(terrain: TerrainId): number {
  return TERRAIN_HEIGHTS[terrain]
}

export function groupTilesByTerrain(
  tiles: readonly FlatTile[],
): Array<{ terrain: TerrainId; tiles: FlatTile[] }> {
  const buckets = new Map<TerrainId, FlatTile[]>()
  for (const tile of tiles) {
    const existing = buckets.get(tile.terrain)
    if (existing) existing.push(tile)
    else buckets.set(tile.terrain, [tile])
  }
  const result: Array<{ terrain: TerrainId; tiles: FlatTile[] }> = []
  for (const [terrain, group] of buckets.entries()) {
    result.push({ terrain, tiles: group })
  }
  return result
}

export function deterministicHash(col: number, row: number, salt = 0): number {
  const n = Math.sin(col * 127.1 + row * 311.7 + salt * 74.7) * 43758.5453123
  return n - Math.floor(n)
}

/** Deterministic per-tile brightness/warmth multiplier strictly within +/-8% (0.92..1.08). */
export function computeTileTintRGB(col: number, row: number): [number, number, number] {
  const bright = 0.92 + deterministicHash(col, row, 11) * 0.16
  const warm = (deterministicHash(col, row, 23) - 0.5) * 0.06
  const clamp = (v: number) => Math.max(0.92, Math.min(1.08, v))
  return [clamp(bright + warm), clamp(bright + warm * 0.2), clamp(bright - warm)]
}

/**
 * Returns the crossing axis ('x' or 'z') for a passable ford tile flanked
 * by water on opposite orthogonal sides so wooden bridges match real movement.
 */
export function getBridgeAxis(map: MapDef, col: number, row: number): 'x' | 'z' | null {
  const tile = getTileAt(map, col, row)
  if (!tile || !TERRAIN[tile].passable) return null
  const north = getTileAt(map, col, row - 1)
  const south = getTileAt(map, col, row + 1)
  const west = getTileAt(map, col - 1, row)
  const east = getTileAt(map, col + 1, row)
  if (north === 'water' && south === 'water') return 'x'
  if (west === 'water' && east === 'water') return 'z'
  return null
}

/** Returns HQ flag tiles plus up to 2 key fortress tiles (<= 4 warm pointLights). */
export function getBrazierCoords(map: MapDef): GridCoord[] {
  const coords: GridCoord[] = [map.playerHq, map.enemyHq]
  const forts: GridCoord[] = []
  for (let row = 0; row < map.rows; row++) {
    const line = map.tiles[row]
    if (!line) continue
    for (let col = 0; col < line.length; col++) {
      if (line[col] === 'fortress') forts.push({ col, row })
    }
  }
  if (forts[0]) coords.push(forts[0])
  if (forts.length > 1) coords.push(forts[forts.length - 1]!)
  return coords
}

export interface WaterBankEdge {
  readonly col: number
  readonly row: number
  readonly side: 'n' | 's' | 'w' | 'e'
}

/** Returns orthogonal edges where a water tile meets a non-water land tile inside the map. */
export function getWaterBankEdges(
  waterTiles: readonly GridCoord[],
  map: MapDef,
): WaterBankEdge[] {
  const edges: WaterBankEdge[] = []
  const dirs: readonly (readonly [WaterBankEdge['side'], number, number])[] = [
    ['n', 0, -1],
    ['s', 0, 1],
    ['w', -1, 0],
    ['e', 1, 0],
  ]
  for (const tile of waterTiles) {
    for (const [side, dc, dr] of dirs) {
      const neighbor = getTileAt(map, tile.col + dc, tile.row + dr)
      if (neighbor && neighbor !== 'water') {
        edges.push({ col: tile.col, row: tile.row, side })
      }
    }
  }
  return edges
}

export function computeOrthoZoom(
  cols: number,
  rows: number,
  viewportWidth: number,
  viewportHeight: number,
): number {
  const diag = Math.hypot(cols, rows)
  const isoWidth = diag * 0.94
  const isoHeight = diag * 0.62 + 2.6
  const padW = viewportWidth * 0.86
  const padH = viewportHeight * 0.66
  const zoom = Math.min(padW / isoWidth, padH / isoHeight)
  return Math.max(20, Math.min(82, zoom))
}
