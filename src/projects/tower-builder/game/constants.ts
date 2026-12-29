export const C = {
  // Base platform & initial block geometry
  INITIAL_WIDTH: 4,
  INITIAL_DEPTH: 4,
  BLOCK_HEIGHT: 0.5,
  PLATFORM_HEIGHT: 0.6,

  // Camera framing
  CAMERA_POS: [8, 9, 8] as [number, number, number],
  CAMERA_FOV: 45,

  // Core drop rules
  PERFECT_SCORE: 5,
  MIN_BLOCK_SIZE: 0.25,
  HEAVY_SLICE_RATIO: 0.4,
  RESTART_COOLDOWN_MS: 400,
} as const

/**
 * Computes the Y center coordinate for a stacked block at `layerIndex` (0 = base).
 * Sits flush on top of the platform whose top surface is at y = 0.
 */
export function blockY(layerIndex: number): number {
  return layerIndex * C.BLOCK_HEIGHT + C.BLOCK_HEIGHT / 2
}

export function defaultBlockColor(idx: number): string {
  const hue = (idx * 17) % 360
  const lightness = 54 + Math.min(idx, 10) * 1.2
  return `hsl(${hue}, 76%, ${lightness}%)`
}
