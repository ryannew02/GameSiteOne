import type { GameModeDefinition } from './types.ts'

/**
 * 1-File Game Mode Registry.
 * To add a new mode, simply add an entry to `GAME_MODES` below.
 * No other file needs to be edited.
 */
export const GAME_MODES = {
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
} as const satisfies Record<string, GameModeDefinition>

export type ModeId = keyof typeof GAME_MODES

export const MODE_LIST: readonly GameModeDefinition[] = Object.values(GAME_MODES)

export function getGameMode(modeId: string): GameModeDefinition {
  return Object.prototype.hasOwnProperty.call(GAME_MODES, modeId)
    ? GAME_MODES[modeId as ModeId]
    : GAME_MODES.classic
}
