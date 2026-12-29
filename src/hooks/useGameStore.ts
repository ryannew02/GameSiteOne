import { useSyncExternalStore } from 'react'
import { gameEngine } from '../game/engine.ts'
import type { GameSnapshot } from '../game/types.ts'

/**
 * React binding to the single-source-of-truth GameEngine.
 * Components read state directly instead of prop-drilling through App.
 */
export function useGameSnapshot(): GameSnapshot {
  return useSyncExternalStore(gameEngine.subscribe, gameEngine.getSnapshot)
}
