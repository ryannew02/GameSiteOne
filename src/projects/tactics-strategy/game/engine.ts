// src/projects/tactics-strategy/game/engine.ts

import { planNextEnemyAction } from './ai.ts'
import { AI_STEP_INTERVAL_SEC, MAX_DT_SEC, TURN_BANNER_MS } from './constants.ts'
import {
  EMPTY_SELECTION,
  applyAiAction,
  buildSelectionPatch,
  finalizeOutcome,
  stepNotices,
} from './engineActions.ts'
import { executePlayerAttack, executePlayerHeal, executePlayerMove } from './engineCombatOps.ts'
import {
  createInitialTacticsSnapshot,
  createResetBattlePatch,
  type EngineCtx,
  type TacticsEngine,
} from './engineTypes.ts'
import { getMap, isValidMapId } from './maps.ts'
import { browserStorage } from './storage.ts'
import type { DifficultyId, TsEvent, TsSnapshot, TsStorage } from './types.ts'

export function createTacticsEngine(storage: TsStorage = browserStorage): TacticsEngine {
  let idCounter = 1
  const nextId = () => idCounter++
  const stateListeners = new Set<(s: TsSnapshot) => void>()
  const eventListeners = new Set<(evt: TsEvent) => void>()
  let snap = createInitialTacticsSnapshot(storage, nextId)

  const notify = () => {
    for (const fn of stateListeners) fn(snap)
  }
  const emit = (evt: TsEvent) => {
    for (const fn of eventListeners) fn(evt)
  }
  const ctx: EngineCtx = { nextId, emit, storage }
  const update = (patch: Partial<TsSnapshot>) => {
    snap = { ...snap, ...patch }
    notify()
  }

  const startPlayerTurn = (nextTurn: number) => {
    const units = snap.units.map((u) =>
      u.faction === 'player' ? { ...u, acted: false, moved: false } : u,
    )
    snap = {
      ...snap,
      ...EMPTY_SELECTION,
      moveUndo: null,
      phase: 'playerTurn',
      turn: nextTurn,
      units,
      aiStepTimer: AI_STEP_INTERVAL_SEC,
      turnBannerText: `Your Turn · Turn ${nextTurn}`,
      turnBannerMs: TURN_BANNER_MS,
    }
    emit({ type: 'TURN_START', faction: 'player', turn: nextTurn })
    notify()
  }

  const beginEnemyTurn = () => {
    const units = snap.units.map((u) =>
      u.faction === 'enemy' ? { ...u, acted: false, moved: false } : u,
    )
    snap = {
      ...snap,
      ...EMPTY_SELECTION,
      moveUndo: null,
      phase: 'enemyTurn',
      units,
      aiStepTimer: AI_STEP_INTERVAL_SEC,
      turnBannerText: 'Enemy Turn',
      turnBannerMs: TURN_BANNER_MS,
    }
    emit({ type: 'TURN_START', faction: 'enemy', turn: snap.turn })
    notify()
  }

  const moveSelectedUnit = (col: number, row: number) => {
    const next = executePlayerMove(snap, col, row, ctx)
    if (next) { snap = next; notify() }
  }

  const attackTarget = (enemyId: number) => {
    const next = executePlayerAttack(snap, enemyId, ctx)
    if (next) { snap = next; notify() }
  }

  const healTarget = (allyId: number) => {
    const next = executePlayerHeal(snap, allyId, ctx)
    if (next) { snap = next; notify() }
  }

  const stepOneEnemy = () => {
    const action = planNextEnemyAction(snap.units, snap.map, snap.difficulty)
    if (action.type === 'done') {
      startPlayerTurn(snap.turn + 1)
      return false
    }
    snap = applyAiAction(snap, action, ctx)
    if (snap.phase === 'enemyTurn') snap = { ...snap, aiStepTimer: AI_STEP_INTERVAL_SEC }
    notify()
    return snap.phase === 'enemyTurn'
  }

  return {
    getSnapshot: () => snap,
    subscribe: (fn) => { stateListeners.add(fn); return () => { stateListeners.delete(fn) } },
    onEvent: (fn) => { eventListeners.add(fn); return () => { eventListeners.delete(fn) } },

    selectMap: (id) => {
      if (!isValidMapId(id)) return
      const map = getMap(id)
      storage.setSelectedMapId(map.id)
      update(createResetBattlePatch('title', map, snap.difficulty, nextId))
    },
    selectDifficulty: (diff: DifficultyId) => {
      storage.setDifficulty(diff)
      update(createResetBattlePatch('title', snap.map, diff, nextId))
    },
    start: () => {
      update(createResetBattlePatch('playerTurn', snap.map, snap.difficulty, nextId))
      emit({ type: 'TURN_START', faction: 'player', turn: 1 })
    },
    restart: () => {
      update(createResetBattlePatch('playerTurn', snap.map, snap.difficulty, nextId))
      emit({ type: 'TURN_START', faction: 'player', turn: 1 })
    },
    returnToTitle: () => update(createResetBattlePatch('title', snap.map, snap.difficulty, nextId)),
    pause: () => {
      if (snap.phase === 'playerTurn' || snap.phase === 'enemyTurn') {
        update({ phase: 'paused', pausedFromPhase: snap.phase })
      }
    },
    resume: () => { if (snap.phase === 'paused') update({ phase: snap.pausedFromPhase }) },
    togglePause: () => {
      if (snap.phase === 'playerTurn' || snap.phase === 'enemyTurn') {
        update({ phase: 'paused', pausedFromPhase: snap.phase })
      } else if (snap.phase === 'paused') {
        update({ phase: snap.pausedFromPhase })
      }
    },
    toggleMute: () => {
      const muted = !snap.muted
      storage.setMuted(muted)
      update({ muted })
    },

    setCursor: (col, row) => {
      if (col < 0 || col >= snap.map.cols || row < 0 || row >= snap.map.rows) return
      const cursor = { col, row }
      const sel =
        snap.phase === 'playerTurn' && snap.selectedUnitId !== null
          ? snap.units.find((u) => u.id === snap.selectedUnitId && u.faction === 'player' && !u.acted)
          : undefined
      update(sel ? { cursor, ...buildSelectionPatch(snap, sel, cursor) } : { cursor })
    },
    selectTile: (col, row) => {
      if (snap.phase !== 'playerTurn') return
      if (col < 0 || col >= snap.map.cols || row < 0 || row >= snap.map.rows) return
      const clicked = snap.units.find((u) => u.hp > 0 && u.col === col && u.row === row)
      if (clicked && snap.selectedUnitId !== null) {
        if (clicked.faction === 'enemy' && snap.attackableIds.includes(clicked.id)) { attackTarget(clicked.id); return }
        if (clicked.faction === 'player' && snap.healableIds.includes(clicked.id)) { healTarget(clicked.id); return }
      }
      if (clicked && clicked.faction === 'player' && !clicked.acted) {
        emit({ type: 'SELECT' })
        update({ cursor: { col, row }, ...buildSelectionPatch(snap, clicked, { col, row }) })
        return
      }
      if (!clicked && snap.selectedUnitId !== null && snap.reachableTiles.some((t) => t.col === col && t.row === row)) {
        moveSelectedUnit(col, row)
        return
      }
      update({ cursor: { col, row }, ...EMPTY_SELECTION })
    },
    clearSelection: () => update(EMPTY_SELECTION),
    moveSelectedUnit,
    undoLastMove: () => {
      if (snap.phase !== 'playerTurn' || !snap.moveUndo) return
      const { unitId, fromCol, fromRow, wasMoved } = snap.moveUndo
      const units = snap.units.map((u) => (u.id === unitId ? { ...u, col: fromCol, row: fromRow, moved: wasMoved } : u))
      const restored = units.find((u) => u.id === unitId)
      const next = { ...snap, units, moveUndo: null, cursor: { col: fromCol, row: fromRow } }
      snap = restored ? { ...next, ...buildSelectionPatch(next, restored, { col: fromCol, row: fromRow }) } : { ...next, ...EMPTY_SELECTION }
      notify()
    },
    attackTarget,
    healTarget,
    waitSelectedUnit: () => {
      if (snap.phase !== 'playerTurn' || snap.selectedUnitId === null) return
      const units = snap.units.map((u) => (u.id === snap.selectedUnitId ? { ...u, acted: true, moved: true } : u))
      const finalized = finalizeOutcome(snap, units, ctx, snap.notices, 0)
      snap = { ...finalized, ...EMPTY_SELECTION, moveUndo: null }
      notify()
    },
    endPlayerTurn: () => {
      if (snap.phase !== 'playerTurn') return
      const checked = finalizeOutcome(snap, snap.units, ctx, snap.notices, 0)
      if (checked.phase !== 'playerTurn') { snap = checked; notify(); return }
      beginEnemyTurn()
    },
    skipEnemyTurn: () => {
      if (snap.phase !== 'enemyTurn') return
      for (let i = 0; i < 40 && snap.phase === 'enemyTurn'; i++) {
        if (!stepOneEnemy()) break
      }
    },
    tick: (rawDt) => {
      if (snap.phase === 'title' || snap.phase === 'paused' || !Number.isFinite(rawDt) || rawDt <= 0) return
      const dt = Math.min(rawDt, MAX_DT_SEC)
      const notices = stepNotices(snap.notices, dt)
      const turnBannerMs = Math.max(0, snap.turnBannerMs - dt * 1000)
      const turnBannerText = turnBannerMs > 0 ? snap.turnBannerText : null
      if (snap.phase !== 'enemyTurn') {
        if (notices.length !== snap.notices.length || notices.length > 0 || turnBannerMs !== snap.turnBannerMs) {
          snap = { ...snap, notices, turnBannerMs, turnBannerText }
          notify()
        }
        return
      }
      const nextTimer = snap.aiStepTimer - dt
      snap = { ...snap, notices, turnBannerMs, turnBannerText, aiStepTimer: nextTimer }
      if (nextTimer <= 0) stepOneEnemy()
      else notify()
    },
  }
}

export const tacticsEngine = createTacticsEngine()
