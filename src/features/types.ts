import type { ComponentType } from 'react'
import type { GameFeatureLogic } from '../game/featureTypes.ts'

/**
 * Full pluggable feature contract (headless logic + optional React/R3F slots).
 * Create a new feature with: `npm run new:feature <slug>`
 */
export interface GameFeature extends GameFeatureLogic {
  /** Mounted inside HUD (`.game-ui`) during gameplay. */
  HudSlot?: ComponentType
  /** Mounted inside the Title Screen below the mode/theme pickers. */
  TitleSlot?: ComponentType
  /** Mounted inside the Game Over card below the stats grid. */
  GameOverSlot?: ComponentType
  /** Mounted inside the 3D `<Canvas>` (`TowerScene`). */
  SceneSlot?: ComponentType
}

export type FeatureSlotName = 'HudSlot' | 'TitleSlot' | 'GameOverSlot' | 'SceneSlot'
