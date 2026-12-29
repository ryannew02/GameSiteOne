import type { GameFeature } from './types.ts'

/**
 * Central Feature Plugin Registry.
 * Adding a new feature only requires importing it and adding it to `FEATURES` below.
 * HUD, Overlays, 3D Scene, and GameEngine wire it automatically.
 */
export const FEATURES: readonly GameFeature[] = [
  // Example: myFeature,
]

export const ENABLED_FEATURES: readonly GameFeature[] = FEATURES.filter(
  (feature) => feature.enabled !== false,
)
