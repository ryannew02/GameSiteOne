// src/projects/tactics-strategy/game/maps.ts

import type { GridCoord, MapDef, SquadSpawn, TerrainId } from './types.ts'

export type TsMapId = 'crossroads' | 'river-ford' | 'twin-forts'

export const DEFAULT_MAP_ID: TsMapId = 'crossroads'

const CODE_TO_TERRAIN: Readonly<Record<string, TerrainId>> = {
  '.': 'plains',
  F: 'forest',
  H: 'hill',
  W: 'water',
  C: 'fortress',
  P: 'hqPlayer',
  E: 'hqEnemy',
}

function parseRows(rows: readonly string[]): TerrainId[][] {
  return rows.map((row) =>
    [...row].map((ch) => CODE_TO_TERRAIN[ch] ?? 'plains'),
  )
}

function findHq(tiles: readonly (readonly TerrainId[])[], id: 'hqPlayer' | 'hqEnemy'): GridCoord {
  for (let row = 0; row < tiles.length; row++) {
    const line = tiles[row]
    if (!line) continue
    for (let col = 0; col < line.length; col++) {
      if (line[col] === id) return { col, row }
    }
  }
  return { col: 0, row: 0 }
}

function makeMap(id: TsMapId, name: string, rows: readonly string[], spawns: readonly SquadSpawn[]): MapDef {
  const tiles = parseRows(rows)
  return {
    id,
    name,
    cols: rows[0]?.length ?? 0,
    rows: tiles.length,
    tiles,
    playerHq: findHq(tiles, 'hqPlayer'),
    enemyHq: findHq(tiles, 'hqEnemy'),
    spawns,
  }
}

const CROSSROADS = makeMap(
  'crossroads',
  'Crossroads',
  [
    '..F.H..E',
    '.F....F.',
    '..WC.F..',
    'H..CC..H',
    'H..CC..H',
    '..F.CW..',
    '.F....F.',
    'P..H.F..',
  ],
  [
    { typeId: 'infantry', faction: 'player', col: 2, row: 6 },
    { typeId: 'heavy', faction: 'player', col: 1, row: 5 },
    { typeId: 'archer', faction: 'player', col: 0, row: 6 },
    { typeId: 'cavalry', faction: 'player', col: 3, row: 7 },
    { typeId: 'healer', faction: 'player', col: 1, row: 6 },
    { typeId: 'infantry', faction: 'enemy', col: 5, row: 1 },
    { typeId: 'heavy', faction: 'enemy', col: 6, row: 2 },
    { typeId: 'archer', faction: 'enemy', col: 7, row: 1 },
    { typeId: 'cavalry', faction: 'enemy', col: 4, row: 0 },
    { typeId: 'healer', faction: 'enemy', col: 6, row: 1 },
  ],
)

const RIVER_FORD = makeMap(
  'river-ford',
  'River Ford',
  [
    '..F.W.F...',
    '.H..W..F..',
    '..F..C.F..',
    '....W..H.E',
    'P...W...F.',
    '..F.C..F..',
    '.H..W..H..',
    '..F.W.F...',
  ],
  [
    { typeId: 'heavy', faction: 'player', col: 2, row: 4 },
    { typeId: 'infantry', faction: 'player', col: 2, row: 3 },
    { typeId: 'archer', faction: 'player', col: 1, row: 3 },
    { typeId: 'cavalry', faction: 'player', col: 2, row: 5 },
    { typeId: 'healer', faction: 'player', col: 1, row: 4 },
    { typeId: 'heavy', faction: 'enemy', col: 7, row: 3 },
    { typeId: 'infantry', faction: 'enemy', col: 7, row: 4 },
    { typeId: 'archer', faction: 'enemy', col: 8, row: 4 },
    { typeId: 'cavalry', faction: 'enemy', col: 7, row: 2 },
    { typeId: 'healer', faction: 'enemy', col: 8, row: 3 },
  ],
)

const TWIN_FORTS = makeMap(
  'twin-forts',
  'Twin Forts',
  [
    '..F..H..E.',
    '.F..W..F..',
    'F.H..C...F',
    '..F.....H.',
    '...C..W...',
    '...W..C...',
    '.H.....F..',
    'F...C..H.F',
    '..F..W..F.',
    '.P..H..F..',
  ],
  [
    { typeId: 'infantry', faction: 'player', col: 3, row: 8 },
    { typeId: 'heavy', faction: 'player', col: 2, row: 7 },
    { typeId: 'archer', faction: 'player', col: 0, row: 8 },
    { typeId: 'cavalry', faction: 'player', col: 4, row: 8 },
    { typeId: 'healer', faction: 'player', col: 1, row: 8 },
    { typeId: 'infantry', faction: 'enemy', col: 6, row: 1 },
    { typeId: 'heavy', faction: 'enemy', col: 7, row: 2 },
    { typeId: 'archer', faction: 'enemy', col: 9, row: 1 },
    { typeId: 'cavalry', faction: 'enemy', col: 5, row: 1 },
    { typeId: 'healer', faction: 'enemy', col: 8, row: 1 },
  ],
)

export const MAPS: Readonly<Record<TsMapId, MapDef>> = {
  crossroads: CROSSROADS,
  'river-ford': RIVER_FORD,
  'twin-forts': TWIN_FORTS,
}

export const MAP_LIST: readonly MapDef[] = [CROSSROADS, RIVER_FORD, TWIN_FORTS]

export function isValidMapId(id: string): id is TsMapId {
  return id === 'crossroads' || id === 'river-ford' || id === 'twin-forts'
}

export function getMap(id: string): MapDef {
  return isValidMapId(id) ? MAPS[id] : MAPS[DEFAULT_MAP_ID]
}

export function getTileAt(map: MapDef, col: number, row: number): TerrainId | null {
  if (row < 0 || row >= map.rows || col < 0 || col >= map.cols) return null
  return map.tiles[row]?.[col] ?? null
}
