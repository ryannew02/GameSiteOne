// src/projects/tactics-strategy/game/pathfinding.ts

import { getTileAt } from './maps.ts'
import { TERRAIN } from './terrain.ts'
import type { GridCoord, MapDef, UnitInstance } from './types.ts'
import { UNITS } from './units.ts'

const DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

function coordKey(col: number, row: number): string {
  return `${col},${row}`
}

export function manhattan(a: GridCoord, b: GridCoord): number {
  return Math.abs(a.col - b.col) + Math.abs(a.row - b.row)
}

interface SearchState {
  costs: Map<string, number>
  parents: Map<string, string | null>
  enemySet: Set<string>
  allySet: Set<string>
}

function runDijkstra(unit: UnitInstance, map: MapDef, units: readonly UnitInstance[]): SearchState {
  const budget = UNITS[unit.typeId].mov
  const enemySet = new Set<string>()
  const allySet = new Set<string>()
  for (const other of units) {
    if (other.hp <= 0 || other.id === unit.id) continue
    const k = coordKey(other.col, other.row)
    if (other.faction === unit.faction) allySet.add(k)
    else enemySet.add(k)
  }

  const startKey = coordKey(unit.col, unit.row)
  const costs = new Map<string, number>([[startKey, 0]])
  const parents = new Map<string, string | null>([[startKey, null]])
  const queue: Array<{ col: number; row: number; cost: number }> = [
    { col: unit.col, row: unit.row, cost: 0 },
  ]

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost)
    const curr = queue.shift()
    if (!curr) break
    const currKey = coordKey(curr.col, curr.row)
    if ((costs.get(currKey) ?? Infinity) < curr.cost) continue

    for (const [dc, dr] of DIRS) {
      const nc = curr.col + dc
      const nr = curr.row + dr
      const tile = getTileAt(map, nc, nr)
      if (!tile) continue
      const tDef = TERRAIN[tile]
      if (!tDef.passable) continue
      const nKey = coordKey(nc, nr)
      if (enemySet.has(nKey)) continue
      const nextCost = curr.cost + tDef.moveCost
      if (nextCost > budget) continue
      if (nextCost < (costs.get(nKey) ?? Infinity)) {
        costs.set(nKey, nextCost)
        parents.set(nKey, currKey)
        queue.push({ col: nc, row: nr, cost: nextCost })
      }
    }
  }

  return { costs, parents, enemySet, allySet }
}

export function getReachableTiles(
  unit: UnitInstance,
  map: MapDef,
  units: readonly UnitInstance[],
): GridCoord[] {
  const { costs, allySet } = runDijkstra(unit, map, units)
  const startKey = coordKey(unit.col, unit.row)
  const tiles: GridCoord[] = []
  for (const key of costs.keys()) {
    if (key !== startKey && allySet.has(key)) continue
    const [c = 0, r = 0] = key.split(',').map(Number)
    tiles.push({ col: c, row: r })
  }
  return tiles
}

export function findMovePath(
  unit: UnitInstance,
  dest: GridCoord,
  map: MapDef,
  units: readonly UnitInstance[],
): GridCoord[] {
  const { costs, parents, allySet, enemySet } = runDijkstra(unit, map, units)
  const destKey = coordKey(dest.col, dest.row)
  const startKey = coordKey(unit.col, unit.row)
  if (!costs.has(destKey)) return []
  if (destKey !== startKey && (allySet.has(destKey) || enemySet.has(destKey))) return []

  const path: GridCoord[] = []
  let curr: string | null = destKey
  while (curr !== null) {
    const [c = 0, r = 0] = curr.split(',').map(Number)
    path.push({ col: c, row: r })
    curr = parents.get(curr) ?? null
  }
  path.reverse()
  return path
}

export function getAttackableEnemyIds(
  unit: UnitInstance,
  fromPos: GridCoord,
  units: readonly UnitInstance[],
): number[] {
  const def = UNITS[unit.typeId]
  const ids: number[] = []
  for (const other of units) {
    if (other.hp <= 0 || other.faction === unit.faction) continue
    const dist = manhattan(fromPos, other)
    if (dist >= def.minRange && dist <= def.maxRange) ids.push(other.id)
  }
  return ids
}

export function getHealableAllyIds(
  unit: UnitInstance,
  fromPos: GridCoord,
  units: readonly UnitInstance[],
): number[] {
  const def = UNITS[unit.typeId]
  if (!def.healRange || !def.healAmount) return []
  const ids: number[] = []
  for (const other of units) {
    if (other.hp <= 0 || other.id === unit.id || other.faction !== unit.faction) continue
    if (other.hp >= other.maxHp) continue
    const dist = manhattan(fromPos, other)
    if (dist >= 1 && dist <= def.healRange) ids.push(other.id)
  }
  return ids
}
