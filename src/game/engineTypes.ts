import { buildInitialFeatureState } from './featureRunner.ts'
import type { GameFeatureLogic } from './featureTypes.ts'
import { createInitialBlocks } from './logic.ts'
import { getGameMode } from './modes.ts'
import { getTheme } from './themes.ts'
import type { GameEvent, GamePhase, GameSnapshot, GameStorage } from './types.ts'

export type StateListener = () => void
export type EventListener = (event: GameEvent) => void

export interface GameEngine {
  getSnapshot: () => GameSnapshot
  subscribe: (listener: StateListener) => () => void
  onEvent: (listener: EventListener) => () => void
  registerFeatures: (features: readonly GameFeatureLogic[]) => void
  getFeatureState: <T>(featureId: string, fallback: T) => T
  setFeatureState: <T>(featureId: string, value: T) => void
  getSwingSpeedMultiplier: () => number
  setLiveMovingPos: (pos: number) => void
  getLiveMovingPos: () => number
  start: () => void
  restart: () => void
  returnToTitle: () => void
  pause: () => void
  resume: () => void
  togglePause: () => void
  drop: () => void
  removeFalling: (id: number) => void
  setTheme: (themeId: string) => void
  setMode: (modeId: string) => void
  toggleMute: () => void
  setWebglLost: (lost: boolean) => void
  dispose: () => void
}

export function createInitialSnapshot(
  storage: GameStorage,
  features: readonly GameFeatureLogic[],
): GameSnapshot {
  const theme = getTheme(storage.getThemeId())
  const mode = getGameMode(storage.getModeId())
  return {
    phase: 'title',
    gameKey: 0,
    blocks: createInitialBlocks(theme.blockColor),
    falling: [],
    perfectPulse: null,
    comboGlow: false,
    dir: 1,
    score: 0,
    blocksBuilt: 0,
    streak: 0,
    maxCombo: 0,
    bestScore: storage.getBestScore(),
    themeId: theme.id,
    modeId: mode.id,
    muted: storage.getMuted(),
    webglLost: false,
    featureState: buildInitialFeatureState(features),
  }
}

export function createResetRunPatch(
  snapshot: GameSnapshot,
  features: readonly GameFeatureLogic[],
  phase: GamePhase,
): Partial<GameSnapshot> {
  const theme = getTheme(snapshot.themeId)
  return {
    phase,
    gameKey: snapshot.gameKey + 1,
    blocks: createInitialBlocks(theme.blockColor),
    falling: [],
    perfectPulse: null,
    comboGlow: false,
    dir: 1,
    score: 0,
    blocksBuilt: 0,
    streak: 0,
    maxCombo: 0,
    featureState: buildInitialFeatureState(features),
  }
}
