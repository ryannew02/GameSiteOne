// src/projects/tactics-strategy/game/engineTypes.ts

import { AI_STEP_INTERVAL_SEC, DIFFICULTIES, TURN_BANNER_MS } from './constants.ts'
import { getMap } from './maps.ts'
import type {
  DifficultyId,
  MapDef,
  TsEvent,
  TsPhase,
  TsSnapshot,
  TsStorage,
  UnitInstance,
} from './types.ts'
import { UNITS } from './units.ts'

export interface TacticsEngine {
  getSnapshot(): TsSnapshot
  subscribe(listener: (s: TsSnapshot) => void): () => void
  onEvent(listener: (evt: TsEvent) => void): () => void
  selectMap(id: string): void
  selectDifficulty(id: DifficultyId): void
  start(): void
  restart(): void
  returnToTitle(): void
  pause(): void
  resume(): void
  togglePause(): void
  toggleMute(): void
  setCursor(col: number, row: number): void
  selectTile(col: number, row: number): void
  clearSelection(): void
  moveSelectedUnit(col: number, row: number): void
  undoLastMove(): void
  attackTarget(enemyId: number): void
  healTarget(allyId: number): void
  waitSelectedUnit(): void
  endPlayerTurn(): void
  skipEnemyTurn(): void
  tick(rawDt: number): void
}

export interface EngineCtx {
  nextId: () => number
  emit: (evt: TsEvent) => void
  storage: TsStorage
}

export function spawnSquads(
  map: MapDef,
  difficulty: DifficultyId,
  nextId: () => number,
): UnitInstance[] {
  const hpMult = DIFFICULTIES[difficulty].enemyHpMult
  return map.spawns.map((sp) => {
    const baseHp = UNITS[sp.typeId].maxHp
    const maxHp = sp.faction === 'enemy' ? Math.max(1, Math.round(baseHp * hpMult)) : baseHp
    return {
      id: nextId(),
      typeId: sp.typeId,
      faction: sp.faction,
      col: sp.col,
      row: sp.row,
      hp: maxHp,
      maxHp,
      acted: false,
      moved: false,
    }
  })
}

export function createResetBattlePatch(
  phase: TsPhase,
  map: MapDef,
  difficulty: DifficultyId,
  nextId: () => number,
): Partial<TsSnapshot> {
  const units = spawnSquads(map, difficulty, nextId)
  const firstPlayer = units.find((u) => u.faction === 'player')
  const cursor = firstPlayer ? { col: firstPlayer.col, row: firstPlayer.row } : { ...map.playerHq }
  return {
    phase,
    pausedFromPhase: 'playerTurn',
    mapId: map.id,
    map,
    difficulty,
    turn: 1,
    cursor,
    selectedUnitId: null,
    reachableTiles: [],
    attackableIds: [],
    healableIds: [],
    movePath: [],
    hoveredEnemyId: null,
    forecast: null,
    moveUndo: null,
    units,
    notices: [],
    aiStepTimer: AI_STEP_INTERVAL_SEC,
    turnBannerText: phase === 'playerTurn' ? 'Your Turn · Turn 1' : null,
    turnBannerMs: phase === 'playerTurn' ? TURN_BANNER_MS : 0,
    playerUnitsLost: 0,
  }
}

export function createInitialTacticsSnapshot(
  storage: TsStorage,
  nextId: () => number,
): TsSnapshot {
  const map = getMap(storage.getSelectedMapId())
  const difficulty = storage.getDifficulty()
  const base = createResetBattlePatch('title', map, difficulty, nextId)
  return {
    phase: 'title',
    pausedFromPhase: 'playerTurn',
    mapId: map.id,
    map,
    difficulty,
    turn: 1,
    cursor: base.cursor ?? { col: 0, row: 0 },
    selectedUnitId: null,
    reachableTiles: [],
    attackableIds: [],
    healableIds: [],
    movePath: [],
    hoveredEnemyId: null,
    forecast: null,
    moveUndo: null,
    units: base.units ?? [],
    notices: [],
    aiStepTimer: AI_STEP_INTERVAL_SEC,
    turnBannerText: null,
    turnBannerMs: 0,
    playerUnitsLost: 0,
    muted: storage.getMuted(),
    wins: storage.getWins(),
    gamesPlayed: storage.getGamesPlayed(),
    bestTurnsByMap: storage.getBestTurnsByMap(),
  }
}
