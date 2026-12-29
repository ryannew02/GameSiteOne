// src/projects/tower-defense/game/engineTypes.ts

import { START_GOLD, START_LIVES } from './constants.ts'
import { getMapOrDefault } from './maps.ts'
import type {
  TdEvent,
  TdPhase,
  TdSnapshot,
  TdStorage,
  TowerTypeId,
} from './types.ts'

export interface TowerDefenseEngine {
  getSnapshot(): TdSnapshot
  subscribe(listener: (snap: TdSnapshot) => void): () => void
  onEvent(listener: (evt: TdEvent) => void): () => void
  selectMap(mapId: string): void
  start(): void
  restart(): void
  returnToTitle(): void
  pause(): void
  resume(): void
  togglePause(): void
  setSpeed(speed: 1 | 2): void
  toggleMute(): void
  selectBuildType(typeId: TowerTypeId | null): void
  selectTower(towerId: number | null): void
  placeTower(col: number, row: number): void
  upgradeSelectedTower(): void
  sellSelectedTower(): void
  cycleSelectedTargetPriority(): void
  sendNextWave(): void
  continueEndless(): void
  tick(rawDt: number): void
}

export function createInitialTdSnapshot(storage: TdStorage): TdSnapshot {
  const map = getMapOrDefault(storage.getSelectedMapId())
  return {
    phase: 'title',
    mapId: map.id,
    map,
    gold: START_GOLD,
    lives: START_LIVES,
    score: 0,
    wave: 0,
    isEndless: false,
    gameSpeed: 1,
    muted: storage.getMuted(),
    selectedBuildType: null,
    selectedTowerId: null,
    selectedPriority: 'first',
    towers: [],
    enemies: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    spawnQueue: [],
    spawnTimer: 0,
    waveActive: false,
    waveCountdown: 0,
    bestScore: storage.getBestScore(),
    bestWave: storage.getBestWave(),
    restartCooldown: 0,
  }
}

export function createResetRunPatch(
  phase: TdPhase,
  waveCountdown = 0,
): Partial<TdSnapshot> {
  return {
    phase,
    gold: START_GOLD,
    lives: START_LIVES,
    score: 0,
    wave: 0,
    isEndless: false,
    selectedBuildType: null,
    selectedTowerId: null,
    towers: [],
    enemies: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    spawnQueue: [],
    spawnTimer: 0,
    waveActive: false,
    waveCountdown,
    restartCooldown: 0,
  }
}
