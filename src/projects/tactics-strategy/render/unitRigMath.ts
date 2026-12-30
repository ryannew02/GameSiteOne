// src/projects/tactics-strategy/render/unitRigMath.ts
// Pure math for world-space facing directions and procedural 3D hierarchical rig poses (zero Three.js).

import type { UnitTypeId } from '../game/types.ts'

export type TeamColor = 'blue' | 'red'
export type FacingDeg = 0 | 90 | 180 | 270
export type UnitAnimState = 'idle' | 'move' | 'attack' | 'hit' | 'dead'

export interface GridPos3D {
  readonly x: number
  readonly y: number
  readonly elevation: number
}

export interface RigPose {
  readonly hipsY: number
  readonly hipsRotX: number
  readonly hipsRotZ: number
  readonly torsoY: number
  readonly torsoRotX: number
  readonly torsoRotY: number
  readonly headRotX: number
  readonly headRotY: number
  readonly leftArmRotX: number
  readonly leftArmRotZ: number
  readonly rightArmRotX: number
  readonly rightArmRotZ: number
  readonly leftLegRotX: number
  readonly rightLegRotX: number
  readonly mountStride: number
}

/**
 * Maps cardinal facing degrees to Three.js rotation.y radians (+Z forward):
 * 0° = South (+Z / +row), 90° = East (+X / +col), 180° = North (-Z / -row), 270° = West (-X / -col).
 */
export function facingToRadians(facing: FacingDeg): number {
  return (facing * Math.PI) / 180
}

/** Snaps a grid delta (dc, dr) to the nearest world-space cardinal facing direction. */
export function deltaToFacingDeg(dc: number, dr: number, fallback: FacingDeg = 90): FacingDeg {
  if (dc === 0 && dr === 0) return fallback
  if (Math.abs(dc) >= Math.abs(dr)) {
    return dc > 0 ? 90 : 270
  }
  return dr > 0 ? 0 : 180
}

/** Shortest signed angular difference from `from` to `to` in [-π, π]. */
export function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2)
  if (diff > Math.PI) diff -= Math.PI * 2
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

/** Smoothly rotates `current` toward `target` by factor `alpha` (0..1) via the shortest arc. */
export function lerpAngle(current: number, target: number, alpha: number): number {
  return current + shortestAngleDelta(current, target) * Math.max(0, Math.min(1, alpha))
}

const NEUTRAL_POSE: RigPose = {
  hipsY: 0,
  hipsRotX: 0,
  hipsRotZ: 0,
  torsoY: 0,
  torsoRotX: 0,
  torsoRotY: 0,
  headRotX: 0,
  headRotY: 0,
  leftArmRotX: 0,
  leftArmRotZ: 0,
  rightArmRotX: 0,
  rightArmRotZ: 0,
  leftLegRotX: 0,
  rightLegRotX: 0,
  mountStride: 0,
}

/** Computes articulated joint transforms for a given animation state and elapsed clip time. */
export function computeRigPose(
  state: UnitAnimState,
  t: number,
  seed: number,
  unitType: UnitTypeId,
  acted = false,
): RigPose {
  if (state === 'dead') {
    const p = Math.max(0, Math.min(1, t / 0.48))
    // Ease-out quadratic collapse onto the unit's side/back; stays flat once settled
    const fall = 1 - (1 - p) * (1 - p)
    const isMounted = unitType === 'cavalry'
    return {
      ...NEUTRAL_POSE,
      hipsY: fall * (isMounted ? 0.16 : -0.05),
      hipsRotX: fall * 0.2,
      hipsRotZ: fall * 1.48,
      torsoRotX: fall * -0.12,
      headRotX: fall * 0.22,
      headRotY: fall * -0.3,
      leftArmRotX: fall * -0.35,
      leftArmRotZ: fall * 0.55,
      rightArmRotX: fall * -0.5,
      rightArmRotZ: fall * -0.65,
      leftLegRotX: fall * 0.22,
      rightLegRotX: fall * -0.18,
    }
  }

  if (state === 'move') {
    const freq = unitType === 'cavalry' ? 15 : 13
    const swing = Math.sin(t * freq)
    const armSwing = unitType === 'archer' ? 0.28 : 0.65
    return {
      ...NEUTRAL_POSE,
      hipsRotX: unitType === 'cavalry' ? 0.14 : 0.16,
      torsoRotX: 0.08,
      torsoRotY: swing * 0.14,
      headRotX: -0.1,
      leftArmRotX: -swing * armSwing,
      leftArmRotZ: 0.12,
      rightArmRotX: swing * armSwing,
      rightArmRotZ: -0.12,
      leftLegRotX: swing * 0.72,
      rightLegRotX: -swing * 0.72,
      mountStride: swing * 0.58,
    }
  }

  if (state === 'attack') {
    // 0.00–0.16s wind-up, 0.16–0.28s fast strike, 0.28–0.36s hitstop, 0.36–0.58s spring back
    let swing: number
    let bodyTwist: number
    let bodyLean: number
    let shieldRaise: number
    if (t < 0.16) {
      const k = t / 0.16
      swing = -k * 1.25
      bodyTwist = -k * 0.38
      bodyLean = -k * 0.18
      shieldRaise = k * 0.3
    } else if (t < 0.28) {
      const k = (t - 0.16) / 0.12
      const snap = k * k
      swing = -1.25 + snap * 2.55
      bodyTwist = -0.38 + snap * 0.86
      bodyLean = -0.18 + snap * 0.44
      shieldRaise = 0.3 - snap * 0.45
    } else if (t < 0.36) {
      swing = 1.3
      bodyTwist = 0.48
      bodyLean = 0.26
      shieldRaise = -0.15
    } else {
      const k = Math.min(1, (t - 0.36) / 0.22)
      const ease = 1 - k * k
      swing = 1.3 * ease
      bodyTwist = 0.48 * ease
      bodyLean = 0.26 * ease
      shieldRaise = -0.15 * ease
    }
    const isRanged = unitType === 'archer'
    return {
      ...NEUTRAL_POSE,
      torsoRotX: bodyLean,
      torsoRotY: bodyTwist,
      headRotX: -bodyLean * 0.5,
      leftArmRotX: isRanged ? -1.15 : -shieldRaise * 1.1,
      leftArmRotZ: 0.18,
      rightArmRotX: isRanged ? -1.0 + swing * 0.18 : swing,
      rightArmRotZ: -0.18 - Math.max(0, swing) * 0.15,
      leftLegRotX: bodyLean * 0.6,
      rightLegRotX: -bodyLean * 0.8,
    }
  }

  if (state === 'hit') {
    const k = Math.max(0, 1 - t / 0.28)
    const recoil = Math.sin(k * Math.PI)
    return {
      ...NEUTRAL_POSE,
      hipsRotX: -recoil * 0.22,
      hipsRotZ: Math.sin(t * 58) * recoil * 0.14,
      torsoRotX: -recoil * 0.26,
      headRotX: -recoil * 0.24,
      leftArmRotX: -recoil * 0.4,
      leftArmRotZ: recoil * 0.35,
      rightArmRotX: -recoil * 0.45,
      rightArmRotZ: -recoil * 0.35,
    }
  }

  // Idle: subtle breathing on torso + slight weapon bob
  const freq = acted ? 1.25 : 2.35
  const amp = acted ? 0.012 : 0.024
  const breath = Math.sin(t * freq + seed * 1.37)
  const bob = Math.sin(t * freq * 0.5 + seed * 2.1)
  return {
    ...NEUTRAL_POSE,
    torsoY: breath * amp,
    torsoRotX: breath * 0.025,
    headRotY: bob * (acted ? 0.03 : 0.07),
    leftArmRotX: -0.08 + breath * 0.04,
    leftArmRotZ: 0.1,
    rightArmRotX: -0.12 - breath * 0.06,
    rightArmRotZ: -0.1,
  }
}
