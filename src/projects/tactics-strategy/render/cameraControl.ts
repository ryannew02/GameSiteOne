// src/projects/tactics-strategy/render/cameraControl.ts
// Lightweight camera rotation command bus and pure board-bounds / quarter-turn math helpers.

type RotateListener = (dir: 1 | -1) => void

const listeners = new Set<RotateListener>()

export function subscribeCameraRotate(listener: RotateListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function requestCameraRotate(dir: 1 | -1): void {
  for (const listener of listeners) listener(dir)
}

/** Default diorama isometric yaw offset (45° = π/4). */
export const DEFAULT_CAMERA_YAW_RAD = Math.PI / 4
const QUARTER_TURN = Math.PI / 2

/** Normalizes any angle in radians into [-π, π]. */
export function normalizeAngleRad(angle: number): number {
  let a = (angle + Math.PI) % (Math.PI * 2)
  if (a < 0) a += Math.PI * 2
  return a - Math.PI
}

/** Shortest signed angular difference from `from` to `to` in [-π, π]. */
export function shortestYawDelta(from: number, to: number): number {
  return normalizeAngleRad(to - from)
}

/** Computes the next discrete 90° diagonal diorama yaw (45° + k * 90°). */
export function nextQuarterTurnYaw(currentYaw: number, dir: 1 | -1): number {
  const shifted = (currentYaw - DEFAULT_CAMERA_YAW_RAD) / QUARTER_TURN
  const snapped = Math.round(shifted)
  return DEFAULT_CAMERA_YAW_RAD + (snapped + dir) * QUARTER_TURN
}

/** Clamps OrbitControls target inside the tactical board bounds (with half-tile margin). */
export function clampTargetToBoard(
  tx: number,
  ty: number,
  tz: number,
  cols: number,
  rows: number,
): { x: number; y: number; z: number } {
  const maxX = Math.max(1, cols / 2 - 0.5)
  const maxZ = Math.max(1, rows / 2 - 0.5)
  return {
    x: Math.max(-maxX, Math.min(maxX, tx)),
    y: Math.max(0.35, Math.min(1.6, ty)),
    z: Math.max(-maxZ, Math.min(maxZ, tz)),
  }
}
