import type { GameModeDefinition, ModeId } from './types.ts'

/**
 * Data-driven game mode registry.
 * To add a new mode:
 *   1. Add its ID to `ModeId` in `src/game/types.ts`
 *   2. Add its entry to `GAME_MODES` below
 * The Title Screen mode picker and GameEngine apply it automatically.
 */
export const GAME_MODES: Record<ModeId, GameModeDefinition> = {
  zen: {
    id: 'zen',
    label: 'Zen',
    description: 'Relaxed speed and forgiving snaps',
    baseSpeed: 1.5,
    speedStep: 0.025,
    maxSpeedMult: 1.9,
    perfectThreshold: 0.24,
    comboThreshold: 2,
    comboExpansion: 0.3,
    scoreMultiplier: 1,
  },
  classic: {
    id: 'classic',
    label: 'Classic',
    description: 'Balanced speed ramp and precision',
    baseSpeed: 2.0,
    speedStep: 0.04,
    maxSpeedMult: 2.6,
    perfectThreshold: 0.16,
    comboThreshold: 3,
    comboExpansion: 0.25,
    scoreMultiplier: 1,
  },
  turbo: {
    id: 'turbo',
    label: 'Turbo',
    description: 'Fast swings, tight snaps, 2× score',
    baseSpeed: 2.75,
    speedStep: 0.055,
    maxSpeedMult: 3.2,
    perfectThreshold: 0.12,
    comboThreshold: 3,
    comboExpansion: 0.22,
    scoreMultiplier: 2,
  },
}

export const MODE_LIST: readonly GameModeDefinition[] = Object.values(GAME_MODES)

export function isModeId(value: string): value is ModeId {
  return value in GAME_MODES
}

export function getGameMode(modeId: string): GameModeDefinition {
  return isModeId(modeId) ? GAME_MODES[modeId] : GAME_MODES.classic
}
