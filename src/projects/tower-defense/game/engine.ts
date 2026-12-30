// src/projects/tower-defense/game/engine.ts

import { EARLY_WAVE_BONUS_GOLD, MAX_TOWER_LEVEL } from './constants.ts'
import { tickEngine } from './engineTick.ts'
import { spawnEarlyBonusText } from './fx.ts'
import {
  FIRST_WAVE_COUNTDOWN_SEC,
  NEXT_WAVE_COUNTDOWN_SEC,
  startWave,
  type TickContext,
} from './waveSpawner.ts'
import {
  createInitialTdSnapshot,
  createResetRunPatch,
  type TowerDefenseEngine,
} from './engineTypes.ts'
import { getMap, getPathTileSet, isValidMapId } from './maps.ts'
import { browserStorage } from './storage.ts'
import { TOWERS, getSellValue, getUpgradeCost } from './towers.ts'
import type {
  TargetPriority,
  TdEvent,
  TdSnapshot,
  TdStorage,
  TowerTypeId,
} from './types.ts'

const PRIORITY_ORDER: readonly TargetPriority[] = ['first', 'closest', 'strongest']

export function createTowerDefenseEngine(
  storage: TdStorage = browserStorage,
): TowerDefenseEngine {
  const snap = { value: createInitialTdSnapshot(storage) }
  const stateListeners = new Set<(s: TdSnapshot) => void>()
  const eventListeners = new Set<(evt: TdEvent) => void>()
  let idCounter = 1

  const nextId = () => idCounter++

  const notify = () => {
    const current = snap.value
    for (const listener of stateListeners) listener(current)
  }

  const emit = (evt: TdEvent) => {
    for (const listener of eventListeners) listener(evt)
  }

  const update = (patch: Partial<TdSnapshot>) => {
    snap.value = { ...snap.value, ...patch }
    notify()
  }

  const tickCtx: TickContext = { snap, emit, notify, nextId, storage }

  return {
    getSnapshot: () => snap.value,

    subscribe: (listener) => {
      stateListeners.add(listener)
      return () => { stateListeners.delete(listener) }
    },

    onEvent: (listener) => {
      eventListeners.add(listener)
      return () => { eventListeners.delete(listener) }
    },

    selectMap: (mapId) => {
      if (!isValidMapId(mapId)) return
      const map = getMap(mapId)
      storage.setSelectedMapId(map.id)
      const resetPatch =
        snap.value.phase === 'title' ? {} : createResetRunPatch('title', 0)
      update({ ...resetPatch, mapId: map.id, map })
    },

    start: () => {
      update(createResetRunPatch('playing', FIRST_WAVE_COUNTDOWN_SEC))
    },

    restart: () => {
      update(createResetRunPatch('playing', FIRST_WAVE_COUNTDOWN_SEC))
    },

    returnToTitle: () => {
      update(createResetRunPatch('title', 0))
    },

    pause: () => {
      if (snap.value.phase === 'playing') update({ phase: 'paused' })
    },

    resume: () => {
      if (snap.value.phase === 'paused') update({ phase: 'playing' })
    },

    togglePause: () => {
      if (snap.value.phase === 'playing') update({ phase: 'paused' })
      else if (snap.value.phase === 'paused') update({ phase: 'playing' })
    },

    setSpeed: (speed) => {
      update({ gameSpeed: speed })
    },

    toggleMute: () => {
      const muted = !snap.value.muted
      storage.setMuted(muted)
      update({ muted })
    },

    selectBuildType: (typeId: TowerTypeId | null) => {
      update({ selectedBuildType: typeId, selectedTowerId: null })
    },

    selectTower: (towerId) => {
      update({ selectedTowerId: towerId, selectedBuildType: null })
    },

    placeTower: (col, row) => {
      const s = snap.value
      const typeId = s.selectedBuildType
      if (s.phase !== 'playing' || !typeId) return
      if (!Number.isInteger(col) || !Number.isInteger(row)) return
      if (col < 0 || col >= s.map.cols || row < 0 || row >= s.map.rows) return
      if (getPathTileSet(s.map).has(`${col},${row}`)) return
      if (s.towers.some((t) => t.col === col && t.row === row)) return

      const def = TOWERS[typeId]
      if (s.gold < def.cost) return

      const towerId = nextId()
      const tower = {
        id: towerId,
        typeId,
        col,
        row,
        level: 1,
        targetPriority: 'first' as const,
        cooldown: 0,
        totalInvested: def.cost,
      }
      update({
        gold: s.gold - def.cost,
        towers: [...s.towers, tower],
        selectedTowerId: towerId,
      })
      emit({ type: 'TOWER_BUILT', cost: def.cost })
      emit({ type: 'TOWER_PLACED', towerId })
    },

    upgradeSelectedTower: () => {
      const s = snap.value
      if (s.phase !== 'playing' || s.selectedTowerId === null) return
      const tower = s.towers.find((t) => t.id === s.selectedTowerId)
      if (!tower || tower.level >= MAX_TOWER_LEVEL) return

      const cost = getUpgradeCost(TOWERS[tower.typeId], tower.level)
      if (cost <= 0 || s.gold < cost) return

      update({
        gold: s.gold - cost,
        towers: s.towers.map((t) =>
          t.id === tower.id
            ? { ...t, level: t.level + 1, totalInvested: t.totalInvested + cost }
            : t,
        ),
      })
      emit({ type: 'TOWER_UPGRADED', cost })
    },

    sellSelectedTower: () => {
      const s = snap.value
      if (s.phase !== 'playing' || s.selectedTowerId === null) return
      const tower = s.towers.find((t) => t.id === s.selectedTowerId)
      if (!tower) return

      const refund = getSellValue(tower)
      update({
        gold: s.gold + refund,
        towers: s.towers.filter((t) => t.id !== tower.id),
        selectedTowerId: null,
      })
      emit({ type: 'TOWER_SOLD', refund })
    },

    cycleSelectedTargetPriority: () => {
      const s = snap.value
      if (s.selectedTowerId === null) return
      const tower = s.towers.find((t) => t.id === s.selectedTowerId)
      if (!tower) return

      const idx = PRIORITY_ORDER.indexOf(tower.targetPriority)
      const next = PRIORITY_ORDER[(idx + 1) % PRIORITY_ORDER.length] ?? 'first'
      update({
        towers: s.towers.map((t) =>
          t.id === tower.id ? { ...t, targetPriority: next } : t,
        ),
        selectedPriority: next,
      })
    },

    sendNextWave: () => {
      const s = snap.value
      if (s.phase !== 'playing' || s.waveActive) return
      let nextSnap = s
      if (s.waveCountdown > 0) {
        const spawn = s.map.waypoints[0] ?? [1, 1]
        const floatingTexts = spawnEarlyBonusText(
          Math.max(1.2, spawn[0] + 0.8),
          Math.max(0.6, spawn[1]),
          EARLY_WAVE_BONUS_GOLD,
          nextId,
          [...s.floatingTexts],
        )
        nextSnap = { ...s, gold: s.gold + EARLY_WAVE_BONUS_GOLD, floatingTexts }
        emit({ type: 'EARLY_BONUS', bonus: EARLY_WAVE_BONUS_GOLD })
      }
      snap.value = startWave(tickCtx, nextSnap)
      notify()
    },

    continueEndless: () => {
      if (snap.value.phase !== 'victory') return
      update({
        phase: 'playing',
        isEndless: true,
        waveActive: false,
        waveCountdown: NEXT_WAVE_COUNTDOWN_SEC,
      })
    },

    tick: (rawDt) => tickEngine(tickCtx, rawDt),
  }
}

export const tdEngine = createTowerDefenseEngine()
