// src/projects/tower-defense/game/maps.ts

import { GRID_COLS, GRID_ROWS } from './constants.ts'
import type { GridCoord, MapDefinition } from './types.ts'

function wp(...coords: GridCoord[]): readonly GridCoord[] {
  return coords
}

export const MAPS = {
  'meadow-bend': {
    id: 'meadow-bend',
    name: 'Meadow Bend',
    cols: GRID_COLS,
    rows: GRID_ROWS,
    waypoints: wp(
      [0, 1], [3, 1], [3, 5], [6, 5], [6, 2], [9, 2], [9, 6], [11, 6],
    ),
  },
  switchback: {
    id: 'switchback',
    name: 'Switchback Ridge',
    cols: GRID_COLS,
    rows: GRID_ROWS,
    waypoints: wp(
      [0, 1], [2, 1], [2, 6], [5, 6], [5, 1], [8, 1], [8, 6], [11, 6],
    ),
  },
  'citadel-loop': {
    id: 'citadel-loop',
    name: 'Citadel Loop',
    cols: GRID_COLS,
    rows: GRID_ROWS,
    // Non-overlapping outer-to-inner spiral encircling a buildable central island.
    waypoints: wp(
      [0, 0], [11, 0], [11, 7], [0, 7], [0, 2], [9, 2], [9, 5], [2, 5],
    ),
  },
} as const satisfies Record<string, MapDefinition>

export type TdMapId = keyof typeof MAPS

export const DEFAULT_MAP_ID: TdMapId = 'meadow-bend'

export const MAP_LIST: readonly MapDefinition[] = [
  MAPS['meadow-bend'],
  MAPS.switchback,
  MAPS['citadel-loop'],
]

export function isValidMapId(id: string): id is TdMapId {
  return Object.prototype.hasOwnProperty.call(MAPS, id)
}

export function getMap(id: string): MapDefinition {
  if (isValidMapId(id)) return MAPS[id]
  throw new Error(`Unknown map: ${id}`)
}

export function getMapOrDefault(id: string): MapDefinition {
  return isValidMapId(id) ? MAPS[id] : MAPS[DEFAULT_MAP_ID]
}

/** Returns every road tile `"col,row"` along every orthogonal segment. */
export function getPathTileSet(map: MapDefinition): Set<string> {
  const tiles = new Set<string>()
  for (let i = 0; i < map.waypoints.length; i++) {
    const curr = map.waypoints[i]
    if (!curr) continue
    tiles.add(`${curr[0]},${curr[1]}`)

    const next = map.waypoints[i + 1]
    if (!next) continue
    const dc = Math.sign(next[0] - curr[0])
    const dr = Math.sign(next[1] - curr[1])
    let c = curr[0]
    let r = curr[1]
    while (c !== next[0] || r !== next[1]) {
      c += dc
      r += dr
      tiles.add(`${c},${r}`)
    }
  }
  return tiles
}

export function getTotalPathLength(waypoints: readonly GridCoord[]): number {
  let total = 0
  for (let i = 0; i < waypoints.length - 1; i++) {
    const curr = waypoints[i]
    const next = waypoints[i + 1]
    if (!curr || !next) continue
    total += Math.abs(next[0] - curr[0]) + Math.abs(next[1] - curr[1])
  }
  return total
}
