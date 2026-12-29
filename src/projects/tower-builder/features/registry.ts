import type { GameFeature } from './types.ts'
// <registry:imports>

/**
 * Central Feature Plugin Registry.
 * Adding a new feature only requires running `npm run new:feature <slug>`.
 */
export const FEATURES: readonly GameFeature[] = [
  // <registry:entries>
]

export const ENABLED_FEATURES: readonly GameFeature[] = FEATURES.filter(
  (feature) => feature.enabled !== false,
)
