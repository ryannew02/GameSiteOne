// src/projects/tower-defense/game/engineTypes.ts

import type { TdSnapshot, TdEvent, TdStorage, TdPhase } from './types.ts'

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
  selectBuildType(typeId: string | null): void
  selectTower(towerId: number | null): void
  placeTower(col: number, row: number): void
  upgradeSelectedTower(): void
  sellSelectedTower(): void
  cycleSelectedTargetPriority(): void
  sendNextWave(): void
  continueEndless(): void
}

export function createInitialTdSnapshot(storage: TdStorage): TdSnapshot {
  const map = (globalThis as unknown as { MAPS?: Record<string, unknown> }).MAPS
    ? (globalThis as any).MAPS[storage.getSelectedMapId()]
    : { id: storage.getSelectedMapId(), name: '', cols: 12, rows: 8, waypoints: [] }
  return {
    phase: 'title' as TdPhase,
    mapId: storage.getSelectedMapId(),
    map: map as unknown as TdSnapshot['map'],
    gold: 0,
    lives: 0,
    score: 0,
    wave: 0,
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

export function createResetRunPatch(snap: TdSnapshot): Partial<TdSnapshot> {
  return {
    gold: 140,
    lives: 20,
    score: 0,
    wave: 0,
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
    waveCountdown: 0,
    restartCooldown: 0,
  }
}
