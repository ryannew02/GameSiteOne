// src/projects/tactics-strategy/render/unitLayerState.ts
// Pure snapshot-diff tracker computing world-space facing, transient anim clips, and fallen corpses.

import type { MapDef, TsSnapshot, UnitInstance } from '../game/types.ts'
import { deltaToFacingDeg, type FacingDeg, type UnitAnimState } from './unitRigMath.ts'

export interface UnitLayerTrackState {
  readonly mapId: string
  readonly maxId: number
  readonly prevAlive: readonly UnitInstance[]
  readonly facingById: Readonly<Record<number, FacingDeg>>
  readonly animById: Readonly<Record<number, UnitAnimState>>
  readonly fallenUnits: readonly UnitInstance[]
}

function initialFacingFor(unit: UnitInstance, map: MapDef): FacingDeg {
  const goal = unit.faction === 'player' ? map.enemyHq : map.playerHq
  const fallback: FacingDeg = unit.faction === 'player' ? 90 : 270
  return deltaToFacingDeg(goal.col - unit.col, goal.row - unit.row, fallback)
}

export function createInitialUnitLayerState(snap: TsSnapshot): UnitLayerTrackState {
  const alive = snap.units.filter((u) => u.hp > 0)
  const maxId = alive.reduce((m, u) => Math.max(m, u.id), 0)
  const facingById: Record<number, FacingDeg> = {}
  for (const u of alive) facingById[u.id] = initialFacingFor(u, snap.map)
  return {
    mapId: snap.map.id,
    maxId,
    prevAlive: alive,
    facingById,
    animById: {},
    fallenUnits: [],
  }
}

export function stepUnitLayerState(
  prev: UnitLayerTrackState,
  snap: TsSnapshot,
): UnitLayerTrackState {
  const alive = snap.units.filter((u) => u.hp > 0)
  const maxId = alive.reduce((m, u) => Math.max(m, u.id), 0)
  const resetAll =
    snap.map.id !== prev.mapId ||
    maxId > prev.maxId ||
    (snap.phase === 'title' && prev.fallenUnits.length > 0) ||
    (snap.phase === 'title' && alive.length !== prev.prevAlive.length)

  if (resetAll) return createInitialUnitLayerState(snap)

  const prevById = new Map<number, UnitInstance>()
  for (const u of prev.prevAlive) prevById.set(u.id, u)
  const aliveIds = new Set(alive.map((u) => u.id))

  const facingById: Record<number, FacingDeg> = { ...prev.facingById }
  const animById: Record<number, UnitAnimState> = { ...prev.animById }
  const fallenUnits = prev.fallenUnits.filter((u) => !aliveIds.has(u.id))

  const newlyHurt: UnitInstance[] = []
  const newlyDead: UnitInstance[] = []
  const newlyHealed: UnitInstance[] = []
  const newlyActed: UnitInstance[] = []
  let changed = false

  for (const u of alive) {
    const old = prevById.get(u.id)
    if (!old) {
      facingById[u.id] = initialFacingFor(u, snap.map)
      changed = true
      continue
    }
    if (u.col !== old.col || u.row !== old.row) {
      facingById[u.id] = deltaToFacingDeg(u.col - old.col, u.row - old.row, facingById[u.id] ?? 90)
      changed = true
    }
    if (u.hp < old.hp) {
      newlyHurt.push(u)
      animById[u.id] = 'hit'
      changed = true
    } else if (u.hp > old.hp) {
      newlyHealed.push(u)
    }
    if (u.acted && !old.acted) newlyActed.push(u)
  }

  for (const old of prev.prevAlive) {
    if (!aliveIds.has(old.id)) {
      const deadUnit: UnitInstance = { ...old, hp: 0 }
      fallenUnits.push(deadUnit)
      newlyDead.push(deadUnit)
      animById[old.id] = 'dead'
      changed = true
    }
  }

  // Pair newly-acted attacker/healer with damaged/killed/healed target so both orient properly
  const combatTargets = [...newlyDead, ...newlyHurt]
  if (combatTargets.length > 0 && newlyActed.length > 0) {
    const attacker = newlyActed[0]!
    const target = combatTargets.find((t) => t.id !== attacker.id && t.faction !== attacker.faction)
    if (target) {
      facingById[attacker.id] = deltaToFacingDeg(
        target.col - attacker.col,
        target.row - attacker.row,
        facingById[attacker.id] ?? 90,
      )
      animById[attacker.id] = 'attack'
      if (aliveIds.has(target.id)) {
        facingById[target.id] = deltaToFacingDeg(
          attacker.col - target.col,
          attacker.row - target.row,
          facingById[target.id] ?? 90,
        )
      }
      changed = true
    }
  } else if (newlyHealed.length > 0 && newlyActed.length > 0) {
    const healer = newlyActed[0]!
    const ally = newlyHealed[0]!
    if (healer.id !== ally.id) {
      facingById[healer.id] = deltaToFacingDeg(
        ally.col - healer.col,
        ally.row - healer.row,
        facingById[healer.id] ?? 90,
      )
      animById[healer.id] = 'attack'
      changed = true
    }
  }

  if (!changed && prev.prevAlive.length === alive.length && prev.fallenUnits.length === fallenUnits.length) {
    return { ...prev, prevAlive: alive }
  }
  return {
    mapId: snap.map.id,
    maxId,
    prevAlive: alive,
    facingById,
    animById,
    fallenUnits,
  }
}
