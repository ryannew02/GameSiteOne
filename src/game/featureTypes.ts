import type { DropResolution, GameEvent, GameSnapshot, GameStorage, ToneOptions } from './types.ts'

/**
 * Runtime context passed to every GameFeatureLogic hook.
 * Gives features safe access to state, namespaced feature state, persistence, SFX, and events
 * without coupling to React, Three.js, or internal engine fields.
 */
export interface FeatureContext {
  getSnapshot: () => GameSnapshot
  getState: <T>(fallback: T) => T
  setState: <T>(value: T) => void
  storage: GameStorage
  playTone: (opts: ToneOptions) => void
  emitEvent: (name: string, payload?: unknown) => void
}

/**
 * Pure domain contract for a pluggable game feature.
 * UI & 3D component slots extend this in `src/features/types.ts`.
 */
export interface GameFeatureLogic {
  /** Unique kebab-case ID (e.g. "slow-mo", "golden-coin"). */
  id: string
  /** Human-readable label. */
  name: string
  /** Set false to disable without removing code. Defaults to true. */
  enabled?: boolean

  /** Initial per-feature state stored under `snapshot.featureState[id]`. */
  initialState?: unknown

  /** Multiply the current block's swing speed (e.g. 0.5 for slow-mo). Defaults to 1. */
  getSwingSpeedMultiplier?: (ctx: FeatureContext) => number

  /** Add bonus points on a successful block drop (e.g. +25 for coin pickup). Defaults to 0. */
  getScoreBonus?: (ctx: FeatureContext, resolution: DropResolution) => number

  /** Called when a new run starts (Start or Play Again). */
  onRunStart?: (ctx: FeatureContext) => void

  /** Called on every GameEvent (`BLOCK_PLACED`, `SLICE`, `GAME_OVER`, `FEATURE_EVENT`). */
  onEvent?: (event: GameEvent, ctx: FeatureContext) => void
}
