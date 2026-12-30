// src/projects/tactics-strategy/game/engineCombatOps.ts

import { resolveAttack, resolveHeal } from './combat.ts'
import {
  EMPTY_SELECTION,
  addNotice,
  buildSelectionPatch,
  finalizeOutcome,
} from './engineActions.ts'
import type { EngineCtx } from './engineTypes.ts'
import type { TsSnapshot } from './types.ts'

export function executePlayerMove(
  snap: TsSnapshot,
  col: number,
  row: number,
  ctx: EngineCtx,
): TsSnapshot | null {
  if (snap.phase !== 'playerTurn' || snap.selectedUnitId === null) return null
  const unit = snap.units.find(
    (u) => u.id === snap.selectedUnitId && u.faction === 'player' && !u.acted && !u.moved,
  )
  if (!unit) return null
  if (!snap.reachableTiles.some((t) => t.col === col && t.row === row)) return null
  if (col === unit.col && row === unit.row) return null

  const units = snap.units.map((u) => (u.id === unit.id ? { ...u, col, row, moved: true } : u))
  const movedUnit = units.find((u) => u.id === unit.id)!
  const moveUndo = { unitId: unit.id, fromCol: unit.col, fromRow: unit.row, wasMoved: unit.moved }
  const nextSnap = { ...snap, units, cursor: { col, row }, moveUndo }
  ctx.emit({ type: 'MOVE' })
  return { ...nextSnap, ...buildSelectionPatch(nextSnap, movedUnit, { col, row }), movePath: [] }
}

export function executePlayerAttack(
  snap: TsSnapshot,
  enemyId: number,
  ctx: EngineCtx,
): TsSnapshot | null {
  if (snap.phase !== 'playerTurn' || snap.selectedUnitId === null) return null
  if (!snap.attackableIds.includes(enemyId)) return null
  const attacker = snap.units.find(
    (u) => u.id === snap.selectedUnitId && u.faction === 'player' && !u.acted,
  )
  const defender = snap.units.find((u) => u.id === enemyId && u.faction === 'enemy')
  if (!attacker || !defender) return null

  const res = resolveAttack(snap.units, attacker.id, defender.id, snap.map, snap.difficulty)
  if (!res) return null

  let notices = addNotice(
    snap.notices,
    defender.col,
    defender.row,
    `-${res.forecast.damage}`,
    '#dc2626',
    ctx.nextId,
  )
  if (res.forecast.willCounter) {
    notices = addNotice(
      notices,
      attacker.col,
      attacker.row,
      `-${res.forecast.counterDamage}`,
      '#ea580c',
      ctx.nextId,
    )
  }
  if (res.defenderDefeated) ctx.emit({ type: 'UNIT_DEFEATED', faction: 'enemy' })
  if (res.attackerDefeated) ctx.emit({ type: 'UNIT_DEFEATED', faction: 'player' })
  ctx.emit({
    type: 'ATTACK',
    damage: res.forecast.damage,
    counter: res.forecast.counterDamage,
    defeated: res.defenderDefeated || res.attackerDefeated,
  })
  const finalized = finalizeOutcome(snap, res.units, ctx, notices, res.attackerDefeated ? 1 : 0)
  return { ...finalized, ...EMPTY_SELECTION, moveUndo: null }
}

export function executePlayerHeal(
  snap: TsSnapshot,
  allyId: number,
  ctx: EngineCtx,
): TsSnapshot | null {
  if (snap.phase !== 'playerTurn' || snap.selectedUnitId === null) return null
  if (!snap.healableIds.includes(allyId)) return null
  const healer = snap.units.find(
    (u) => u.id === snap.selectedUnitId && u.faction === 'player' && !u.acted,
  )
  const ally = snap.units.find((u) => u.id === allyId && u.faction === 'player')
  if (!healer || !ally) return null

  const res = resolveHeal(snap.units, healer.id, ally.id)
  if (!res) return null
  const notices = addNotice(snap.notices, ally.col, ally.row, `+${res.healedAmount}`, '#16a34a', ctx.nextId)
  ctx.emit({ type: 'HEAL', amount: res.healedAmount })
  return { ...snap, ...EMPTY_SELECTION, moveUndo: null, units: res.units, notices }
}
