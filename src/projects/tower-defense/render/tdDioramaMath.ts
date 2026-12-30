// src/projects/tower-defense/render/tdDioramaMath.ts
// Pure grid-to-world coordinate, elevation, path-direction, and decorative border helpers (zero Three.js).

import { getPathTileSet } from '../game/maps.ts'
import type { MapDefinition } from '../game/types.ts'

export const TD_TILE_SIZE = 1
export const BUILDABLE_Y = 1.0
export const PATH_Y = 0.84
export const PLINTH_HEIGHT = 0.48

export function gridToWorldXZ(gx: number, gy: number, map: MapDefinition): { x: number; z: number } {
  return {
    x: (gx - (map.cols - 1) / 2) * TD_TILE_SIZE,
    z: (gy - (map.rows - 1) / 2) * TD_TILE_SIZE,
  }
}

export function deterministicNoise(a: number, b: number, salt = 0): number {
  const n = Math.sin(a * 127.1 + b * 311.7 + salt * 74.7) * 43758.5453123
  return n - Math.floor(n)
}

/** Subtle ±4% pastel luminance variation so light matte meadow tiles feel handcrafted. */
export function computeMeadowTint(col: number, row: number): [number, number, number] {
  const checker = (col + row) % 2 === 0 ? 0.018 : -0.018
  const jitter = (deterministicNoise(col, row, 7) - 0.5) * 0.04
  const v = Math.max(0.94, Math.min(1.05, 1 + checker + jitter))
  return [v, v, v * 0.99]
}

export interface TdBoardTiles {
  readonly buildable: readonly { readonly col: number; readonly row: number }[]
  readonly path: readonly { readonly col: number; readonly row: number }[]
  readonly skirt: readonly { readonly col: number; readonly row: number; readonly elev: number }[]
  readonly pathSet: ReadonlySet<string>
}

export function classifyBoardTiles(map: MapDefinition): TdBoardTiles {
  const pathSet = getPathTileSet(map)
  const buildable: Array<{ col: number; row: number }> = []
  const path: Array<{ col: number; row: number }> = []
  for (let row = 0; row < map.rows; row++) {
    for (let col = 0; col < map.cols; col++) {
      if (pathSet.has(`${col},${row}`)) path.push({ col, row })
      else buildable.push({ col, row })
    }
  }
  const skirt: Array<{ col: number; row: number; elev: number }> = []
  for (let row = -1; row <= map.rows; row++) {
    for (let col = -1; col <= map.cols; col++) {
      if (col >= 0 && col < map.cols && row >= 0 && row < map.rows) continue
      const corner = (col === -1 || col === map.cols) && (row === -1 || row === map.rows)
      const elev = corner ? 0.72 : 0.78 + deterministicNoise(col + 10, row + 10, 3) * 0.14
      skirt.push({ col, row, elev })
    }
  }
  return { buildable, path, skirt, pathSet }
}

/** Computes world-space yaw in radians (+Z forward) matching enemy path tangent at pathProgress. */
export function getEnemyPathYaw(
  waypoints: MapDefinition['waypoints'],
  pathProgress: number,
): number {
  let remaining = Math.max(0, pathProgress)
  for (let i = 0; i < waypoints.length - 1; i++) {
    const start = waypoints[i]
    const end = waypoints[i + 1]
    if (!start || !end) continue
    const segLen = Math.abs(end[0] - start[0]) + Math.abs(end[1] - start[1])
    if (remaining <= segLen || i === waypoints.length - 2) {
      return Math.atan2(end[0] - start[0], end[1] - start[1])
    }
    remaining -= segLen
  }
  return Math.PI / 2
}

export function computeTdOrthoZoom(
  cols: number,
  rows: number,
  viewportW: number,
  viewportH: number,
): number {
  const diag = Math.hypot(cols + 2, rows + 2)
  const isoW = diag * 0.88
  const isoH = diag * 0.56 + 2.4
  const zoom = Math.min((viewportW * 0.88) / isoW, (viewportH * 0.64) / isoH)
  return Math.max(24, Math.min(78, zoom))
}

export function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2)
  if (diff > Math.PI) diff -= Math.PI * 2
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

export function lerpAngle(current: number, target: number, alpha: number): number {
  return current + shortestAngleDelta(current, target) * Math.max(0, Math.min(1, alpha))
}
