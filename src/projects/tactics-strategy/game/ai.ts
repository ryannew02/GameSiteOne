// src/projects/tactics-strategy/game/ai.ts

import { previewAttack } from './combat.ts'
import { DIFFICULTIES } from './constants.ts'
import { getTileAt } from './maps.ts'
import {
  getAttackableEnemyIds,
  getHealableAllyIds,
  getReachableTiles,
  manhattan,
} from './pathfinding.ts'
import { TERRAIN } from './terrain.ts'
import type { DifficultyId, GridCoord, MapDef, UnitInstance } from './types.ts'

export type AiAction =
  | { readonly type: 'done' }
  | { readonly type: 'move'; readonly unitId: number; readonly to: GridCoord }
  | { readonly type: 'attack'; readonly unitId: number; readonly to: GridCoord; readonly targetId: number }
  | { readonly type: 'heal'; readonly unitId: number; readonly to: GridCoord; readonly targetId: number }
  | { readonly type: 'wait'; readonly unitId: number; readonly to: GridCoord }

function terrainDefAt(map: MapDef, pos: GridCoord): number {
  const tile = getTileAt(map, pos.col, pos.row)
  return tile ? TERRAIN[tile].defenseBonus : 0
}

function findBestHeal(
  unit: UnitInstance,
  reachable: readonly GridCoord[],
  units: readonly UnitInstance[],
  map: MapDef,
): AiAction | null {
  let bestScore = -Infinity
  let best: AiAction | null = null
  for (const pos of reachable) {
    const allyIds = getHealableAllyIds(unit, pos, units)
    for (const allyId of allyIds) {
      const ally = units.find((u) => u.id === allyId)
      if (!ally) continue
      const missingHp = ally.maxHp - ally.hp
      const score = missingHp * 3 + terrainDefAt(map, pos) * 2
      if (score > bestScore) {
        bestScore = score
        best = { type: 'heal', unitId: unit.id, to: pos, targetId: ally.id }
      }
    }
  }
  return best
}

function findBestAttack(
  unit: UnitInstance,
  reachable: readonly GridCoord[],
  units: readonly UnitInstance[],
  map: MapDef,
  diff: DifficultyId,
): AiAction | null {
  const aggression = DIFFICULTIES[diff].aggression
  let bestScore = -Infinity
  let best: AiAction | null = null

  for (const pos of reachable) {
    const movedUnit: UnitInstance = { ...unit, col: pos.col, row: pos.row }
    const defBonus = terrainDefAt(map, pos)
    const targetIds = getAttackableEnemyIds(movedUnit, pos, units)
    for (const targetId of targetIds) {
      const target = units.find((u) => u.id === targetId)
      if (!target) continue
      const fc = previewAttack(movedUnit, target, map, diff)
      const killBonus = fc.defenderSurvives ? 0 : 100 * aggression
      const counterPenalty = fc.willCounter ? -fc.counterDamage * 0.85 : 6
      const lowHpBonus = (target.maxHp - target.hp) * 0.6
      const score = killBonus + fc.damage * 2 * aggression + lowHpBonus + counterPenalty + defBonus * 3.5
      if (score > bestScore) {
        bestScore = score
        best = { type: 'attack', unitId: unit.id, to: pos, targetId: target.id }
      }
    }
  }
  return best
}

function findBestAdvance(
  unit: UnitInstance,
  reachable: readonly GridCoord[],
  players: readonly UnitInstance[],
  map: MapDef,
): AiAction {
  let bestTile: GridCoord = { col: unit.col, row: unit.row }
  let bestScore = -Infinity

  for (const pos of reachable) {
    let minPlayerDist = Infinity
    for (const p of players) {
      const d = manhattan(pos, p)
      if (d < minPlayerDist) minPlayerDist = d
    }
    const hqDist = manhattan(pos, map.playerHq)
    const goalDist = Math.min(minPlayerDist, hqDist)
    const score = -goalDist * 5 + terrainDefAt(map, pos) * 1.2 - hqDist * 0.25
    if (score > bestScore) {
      bestScore = score
      bestTile = pos
    }
  }

  if (bestTile.col === unit.col && bestTile.row === unit.row) {
    return { type: 'wait', unitId: unit.id, to: bestTile }
  }
  return { type: 'move', unitId: unit.id, to: bestTile }
}

export function planNextEnemyAction(
  units: readonly UnitInstance[],
  map: MapDef,
  difficulty: DifficultyId,
): AiAction {
  const unit = units.find((u) => u.faction === 'enemy' && u.hp > 0 && !u.acted)
  if (!unit) return { type: 'done' }

  const reachable = getReachableTiles(unit, map, units)

  // 1. Capture Player HQ immediately if reachable and unobstructed
  const canCapture = reachable.some(
    (t) => t.col === map.playerHq.col && t.row === map.playerHq.row,
  )
  if (canCapture) {
    return { type: 'move', unitId: unit.id, to: { ...map.playerHq } }
  }

  // 2. Heal most wounded ally (for healer units)
  const healAction = findBestHeal(unit, reachable, units, map)
  if (healAction) return healAction

  // 3. Attack highest-value / killable player unit from best defensive terrain
  const attackAction = findBestAttack(unit, reachable, units, map, difficulty)
  if (attackAction) return attackAction

  // 4. Advance closer to nearest player unit or Player HQ
  const players = units.filter((u) => u.faction === 'player' && u.hp > 0)
  if (players.length === 0) return { type: 'wait', unitId: unit.id, to: { col: unit.col, row: unit.row } }
  return findBestAdvance(unit, reachable, players, map)
}
