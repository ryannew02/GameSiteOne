// src/projects/tactics-strategy/render/useDioramaState.ts
// Decoupled snapshot bridge reading headless engine state without Three.js in game/.

import { useMemo } from 'react'
import type {
  CombatForecast,
  FloatingNotice,
  GridCoord,
  MapDef,
  TerrainId,
  TsSnapshot,
  UnitInstance,
} from '../game/types.ts'
import { useTacticsSnapshot } from '../hooks/useTactics.ts'

export interface FlatTile {
  readonly col: number
  readonly row: number
  readonly terrain: TerrainId
}

export interface DioramaState {
  readonly snap: TsSnapshot
  readonly map: MapDef
  readonly tiles: readonly FlatTile[]
  readonly units: readonly UnitInstance[]
  readonly selectedUnitId: number | null
  readonly selectedUnit: UnitInstance | null
  readonly selectedTile: GridCoord | null
  readonly cursor: GridCoord
  readonly reachableTiles: readonly GridCoord[]
  readonly reachableKeys: ReadonlySet<string>
  readonly attackableIds: readonly number[]
  readonly attackableTileKeys: ReadonlySet<string>
  readonly healableIds: readonly number[]
  readonly healableTileKeys: ReadonlySet<string>
  readonly movePath: readonly GridCoord[]
  readonly forecast: CombatForecast | null
  readonly notices: readonly FloatingNotice[]
  readonly activeUnitId: number | null
}

export function tileKey(col: number, row: number): string {
  return `${col},${row}`
}

export function flattenMapTiles(map: MapDef): FlatTile[] {
  const out: FlatTile[] = []
  for (let row = 0; row < map.rows; row++) {
    const line = map.tiles[row]
    if (!line) continue
    for (let col = 0; col < map.cols; col++) {
      out.push({ col, row, terrain: line[col] ?? 'plains' })
    }
  }
  return out
}

export function deriveDioramaState(snap: TsSnapshot): DioramaState {
  const tiles = flattenMapTiles(snap.map)
  const selectedUnit =
    snap.selectedUnitId !== null
      ? snap.units.find((u) => u.id === snap.selectedUnitId && u.hp > 0) ?? null
      : null
  const selectedTile = selectedUnit
    ? { col: selectedUnit.col, row: selectedUnit.row }
    : null
  const reachableKeys = new Set(snap.reachableTiles.map((t) => tileKey(t.col, t.row)))

  const attackableTileKeys = new Set<string>()
  for (const id of snap.attackableIds) {
    const target = snap.units.find((u) => u.id === id && u.hp > 0)
    if (target) attackableTileKeys.add(tileKey(target.col, target.row))
  }

  const healableTileKeys = new Set<string>()
  for (const id of snap.healableIds) {
    const ally = snap.units.find((u) => u.id === id && u.hp > 0)
    if (ally) healableTileKeys.add(tileKey(ally.col, ally.row))
  }

  let activeUnitId: number | null = selectedUnit ? selectedUnit.id : null
  if (activeUnitId === null && snap.phase === 'playerTurn') {
    activeUnitId =
      snap.units.find((u) => u.faction === 'player' && u.hp > 0 && !u.acted)?.id ?? null
  } else if (activeUnitId === null && snap.phase === 'enemyTurn') {
    activeUnitId =
      snap.units.find((u) => u.faction === 'enemy' && u.hp > 0 && !u.acted)?.id ?? null
  }

  return {
    snap,
    map: snap.map,
    tiles,
    units: snap.units,
    selectedUnitId: snap.selectedUnitId,
    selectedUnit,
    selectedTile,
    cursor: snap.cursor,
    reachableTiles: snap.reachableTiles,
    reachableKeys,
    attackableIds: snap.attackableIds,
    attackableTileKeys,
    healableIds: snap.healableIds,
    healableTileKeys,
    movePath: snap.movePath,
    forecast: snap.forecast,
    notices: snap.notices,
    activeUnitId,
  }
}

export function useDioramaState(): DioramaState {
  const snap = useTacticsSnapshot()
  return useMemo(() => deriveDioramaState(snap), [snap])
}
