import { useSyncExternalStore } from 'react'
import { gameEngine } from '../game/engine.ts'
import type { GameSnapshot } from '../game/types.ts'

/**
 * React binding to the single-source-of-truth GameEngine.
 */
export function useGameSnapshot(): GameSnapshot {
  return useSyncExternalStore(gameEngine.subscribe, gameEngine.getSnapshot)
}

/**
 * Convenience hook for feature slots to read their own typed state.
 */
export function useFeatureState<T>(featureId: string, fallback: T): T {
  const { featureState } = useGameSnapshot()
  return featureId in featureState ? (featureState[featureId] as T) : fallback
}
