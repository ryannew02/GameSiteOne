// src/projects/tower-defense/game/maps.ts

import type { MapDefinition, GridCoord } from './types.ts'

function wp(...coords: GridCoord[]): readonly GridCoord[] {
  return coords as readonly GridCoord[]
}

export const MAPS: Readonly<Record<string, MapDefinition>> = {
  'meadow-bend': {
    id: 'meadow-bend',
    name: 'Meadow Bend',
    cols: 12,
    rows: 8,
    waypoints: wp(
      [0, 1], [3, 1], [3, 5], [6, 5], [6, 2], [9, 2], [9, 6], [11, 6]
    ),
  },
  'switchback': {
    id: 'switchback',
    name: 'Switchback Ridge',
    cols: 12,
    rows: 8,
    waypoints: wp(
      [0, 0], [2, 0], [2, 7], [5, 7], [5, 0], [8, 0], [8, 7], [11, 7]
    ),
  },
  'citadel-loop': {
    id: 'citadel-loop',
    name: 'Citadel Loop',
    cols: 12,
    rows: 8,
    waypoints: wp(
      [0, 3], [0, 0], [11, 0], [11, 7], [0, 7], [0, 1], [11, 1], [11, 6], [0, 6], [0, 4], [11, 4], [11, 5], [1, 5], [1, 3], [10, 3], [10, 2], [2, 2], [2, 1], [9, 1], [9, 6], [3, 6], [3, 2], [8, 2], [8, 5], [4, 5], [4, 4], [7, 4], [7, 3], [5, 3]
    ),
  },
}

export const MAP_LIST = [MAPS['meadow-bend'], MAPS['switchback'], MAPS['citadel-loop']]

export function getMap(id: string): MapDefinition {
  const map = MAPS[id]
  if (!map) throw new Error(`Unknown map: ${id}`)
  return map
}

export function getPathTileSet(map: MapDefinition): Set<string> {
  const set = new Set<string>()
  for (const [col, row] of map.waypoints) {
    set.add(`${col},${row}`)
  }
  return set
}
