// src/projects/tactics-strategy/game/engineActions.ts

import type { AiAction } from './ai.ts'
import { checkOutcome, previewAttack, resolveAttack, resolveHeal } from './combat.ts'
import { NOTICE_DURATION_SEC, TURN_BANNER_MS } from './constants.ts'
import type { EngineCtx } from './engineTypes.ts'
import {
  findMovePath,
  getAttackableEnemyIds,
  getHealableAllyIds,
  getReachableTiles,
} from './pathfinding.ts'
import type { FloatingNotice, GridCoord, TsSnapshot, UnitInstance } from './types.ts'

export const EMPTY_SELECTION: Pick<
  TsSnapshot,
  | 'selectedUnitId'
  | 'reachableTiles'
  | 'attackableIds'
  | 'healableIds'
  | 'movePath'
  | 'hoveredEnemyId'
  | 'forecast'
> = {
  selectedUnitId: null,
  reachableTiles: [],
  attackableIds: [],
  healableIds: [],
  movePath: [],
  hoveredEnemyId: null,
  forecast: null,
}

export function addNotice(
  notices: readonly FloatingNotice[],
  col: number,
  row: number,
  text: string,
  color: string,
  nextId: () => number,
): FloatingNotice[] {
  const next: FloatingNotice = {
    id: nextId(),
    col,
    row,
    text,
    color,
    life: NOTICE_DURATION_SEC,
    maxLife: NOTICE_DURATION_SEC,
  }
  const merged = [...notices, next]
  return merged.length > 24 ? merged.slice(merged.length - 24) : merged
}

export function stepNotices(notices: readonly FloatingNotice[], dt: number): FloatingNotice[] {
  const out: FloatingNotice[] = []
  for (const n of notices) {
    const life = n.life - dt
    if (life > 0) out.push({ ...n, life })
  }
  return out
}

export function buildSelectionPatch(
  s: TsSnapshot,
  unit: UnitInstance,
  cursor?: GridCoord,
): Partial<TsSnapshot> {
  const reachableTiles = unit.moved ? [{ col: unit.col, row: unit.row }] : getReachableTiles(unit, s.map, s.units)
  const attackableIds = getAttackableEnemyIds(unit, unit, s.units)
  const healableIds = getHealableAllyIds(unit, unit, s.units)
  const targetCursor = cursor ?? s.cursor
  const hoveredEnemy = s.units.find(
    (u) => u.faction === 'enemy' && u.hp > 0 && u.col === targetCursor.col && u.row === targetCursor.row,
  )
  const hoveredEnemyId = hoveredEnemy && attackableIds.includes(hoveredEnemy.id) ? hoveredEnemy.id : null
  const forecast =
    hoveredEnemy && hoveredEnemyId !== null ? previewAttack(unit, hoveredEnemy, s.map, s.difficulty) : null
  const movePath =
    !unit.moved && reachableTiles.some((t) => t.col === targetCursor.col && t.row === targetCursor.row)
      ? findMovePath(unit, targetCursor, s.map, s.units)
      : []

  return {
    selectedUnitId: unit.id,
    reachableTiles,
    attackableIds,
    healableIds,
    movePath,
    hoveredEnemyId,
    forecast,
  }
}

export function finalizeOutcome(
  s: TsSnapshot,
  units: readonly UnitInstance[],
  ctx: EngineCtx,
  notices: readonly FloatingNotice[],
  extraLost: number,
): TsSnapshot {
  const outcome = checkOutcome(units, s.map)
  const playerUnitsLost = s.playerUnitsLost + extraLost
  if (!outcome) return { ...s, units, notices, playerUnitsLost }

  const hqCaptured =
    outcome === 'victory'
      ? units.some((u) => u.faction === 'player' && u.col === s.map.enemyHq.col && u.row === s.map.enemyHq.row)
      : units.some((u) => u.faction === 'enemy' && u.col === s.map.playerHq.col && u.row === s.map.playerHq.row)
  let nextNotices = [...notices]
  if (hqCaptured) {
    const hq = outcome === 'victory' ? s.map.enemyHq : s.map.playerHq
    nextNotices = addNotice(nextNotices, hq.col, hq.row, 'HQ Captured!', '#d97706', ctx.nextId)
    ctx.emit({ type: 'HQ_CAPTURED', faction: outcome === 'victory' ? 'player' : 'enemy' })
  }

  const gamesPlayed = s.gamesPlayed + 1
  ctx.storage.setGamesPlayed(gamesPlayed)
  let wins = s.wins
  let bestTurnsByMap = s.bestTurnsByMap
  if (outcome === 'victory') {
    wins += 1
    ctx.storage.setWins(wins)
    ctx.storage.setBestTurnsForMap(s.mapId, s.turn)
    bestTurnsByMap = ctx.storage.getBestTurnsByMap()
    ctx.emit({ type: 'VICTORY', turns: s.turn })
  } else {
    ctx.emit({ type: 'DEFEAT', turns: s.turn })
  }

  return {
    ...s,
    ...EMPTY_SELECTION,
    moveUndo: null,
    phase: outcome,
    units,
    notices: nextNotices,
    playerUnitsLost,
    wins,
    gamesPlayed,
    bestTurnsByMap,
    turnBannerText: outcome === 'victory' ? 'Victory!' : 'Defeat',
    turnBannerMs: TURN_BANNER_MS,
  }
}

export function applyAiAction(s: TsSnapshot, action: AiAction, ctx: EngineCtx): TsSnapshot {
  if (action.type === 'done') return s
  const moving = s.units.find((u) => u.id === action.unitId && u.hp > 0)
  if (!moving) return s

  let units: readonly UnitInstance[] = s.units.map((u) =>
    u.id === moving.id ? { ...u, col: action.to.col, row: action.to.row, moved: true } : u,
  )
  let notices = [...s.notices]
  let lost = 0

  if (action.type === 'move' || action.type === 'wait') {
    units = units.map((u) => (u.id === moving.id ? { ...u, acted: true } : u))
    if (action.type === 'move') ctx.emit({ type: 'MOVE' })
    return finalizeOutcome({ ...s, cursor: action.to }, units, ctx, notices, 0)
  }

  if (action.type === 'heal') {
    const healed = resolveHeal(units, moving.id, action.targetId)
    if (healed) {
      units = healed.units
      const ally = units.find((u) => u.id === action.targetId)
      if (ally) notices = addNotice(notices, ally.col, ally.row, `+${healed.healedAmount}`, '#16a34a', ctx.nextId)
      ctx.emit({ type: 'HEAL', amount: healed.healedAmount })
    } else {
      units = units.map((u) => (u.id === moving.id ? { ...u, acted: true } : u))
    }
    return finalizeOutcome({ ...s, cursor: action.to }, units, ctx, notices, 0)
  }

  const target = units.find((u) => u.id === action.targetId)
  const res = resolveAttack(units, moving.id, action.targetId, s.map, s.difficulty)
  if (res && target) {
    units = res.units
    notices = addNotice(notices, target.col, target.row, `-${res.forecast.damage}`, '#dc2626', ctx.nextId)
    if (res.forecast.willCounter) {
      notices = addNotice(notices, action.to.col, action.to.row, `-${res.forecast.counterDamage}`, '#ea580c', ctx.nextId)
    }
    if (res.defenderDefeated) {
      lost += 1
      ctx.emit({ type: 'UNIT_DEFEATED', faction: 'player' })
    }
    if (res.attackerDefeated) ctx.emit({ type: 'UNIT_DEFEATED', faction: 'enemy' })
    ctx.emit({
      type: 'ATTACK',
      damage: res.forecast.damage,
      counter: res.forecast.counterDamage,
      defeated: res.defenderDefeated || res.attackerDefeated,
    })
  } else {
    units = units.map((u) => (u.id === moving.id ? { ...u, acted: true } : u))
  }
  return finalizeOutcome({ ...s, cursor: action.to }, units, ctx, notices, lost)
}
