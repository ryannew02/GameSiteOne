// src/projects/tower-defense/render/tdCameraControl.ts
// Lightweight camera rotation bus and pure board-bounds / quarter-turn math helpers.

type RotateListener = (dir: 1 | -1) => void

const listeners = new Set<RotateListener>()

export function subscribeTdCameraRotate(listener: RotateListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function requestTdCameraRotate(dir: 1 | -1): void {
  for (const listener of listeners) listener(dir)
}

export const DEFAULT_TD_YAW_RAD = Math.PI / 4
const QUARTER_TURN = Math.PI / 2

export function normalizeYawRad(angle: number): number {
  let a = (angle + Math.PI) % (Math.PI * 2)
  if (a < 0) a += Math.PI * 2
  return a - Math.PI
}

export function shortestYawDelta(from: number, to: number): number {
  return normalizeYawRad(to - from)
}

export function nextQuarterTurnYaw(currentYaw: number, dir: 1 | -1): number {
  const shifted = (currentYaw - DEFAULT_TD_YAW_RAD) / QUARTER_TURN
  return DEFAULT_TD_YAW_RAD + (Math.round(shifted) + dir) * QUARTER_TURN
}

export function clampTdTarget(
  tx: number,
  ty: number,
  tz: number,
  cols: number,
  rows: number,
): { x: number; y: number; z: number } {
  const maxX = Math.max(2, cols / 2 - 1)
  const maxZ = Math.max(1.5, rows / 2 - 1)
  return {
    x: Math.max(-maxX, Math.min(maxX, tx)),
    y: Math.max(0.4, Math.min(1.8, ty)),
    z: Math.max(-maxZ, Math.min(maxZ, tz)),
  }
}
