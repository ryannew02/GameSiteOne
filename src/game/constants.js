export const C = {
  // Base platform & initial block dimensions
  INITIAL_WIDTH: 4,
  INITIAL_DEPTH: 4,
  BLOCK_HEIGHT: 0.5,
  PLATFORM_HEIGHT: 0.6,

  // Camera & presentation
  CAMERA_POS: [8, 9, 8],
  CAMERA_FOV: 45,

  // Gameplay tuning
  PERFECT_THRESHOLD: 0.16,
  PERFECT_SCORE: 5,
  COMBO_THRESHOLD: 3,
  COMBO_EXPANSION: 0.25,
  MIN_BLOCK_SIZE: 0.25,
  HEAVY_SLICE_RATIO: 0.4,
  BASE_SPEED: 2.0,
  SPEED_STEP: 0.04,
  MAX_SPEED_MULT: 2.6,
  RESTART_COOLDOWN_MS: 400,
}

/**
 * Computes the Y center coordinate for a stacked block at `layerIndex` (0 = base block).
 * Sits flush on top of the platform whose top face is at y = 0.
 */
export function blockY(layerIndex) {
  return layerIndex * C.BLOCK_HEIGHT + C.BLOCK_HEIGHT / 2
}

/**
 * Lightweight HSL gradient: hue sweeps smoothly across stacked layers.
 */
export function hslColor(idx) {
  const hue = (idx * 17) % 360
  const lightness = 54 + Math.min(idx, 10) * 1.2
  return `hsl(${hue}, 76%, ${lightness}%)`
}
