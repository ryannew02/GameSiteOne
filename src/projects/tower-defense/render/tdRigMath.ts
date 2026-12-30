// src/projects/tower-defense/render/tdRigMath.ts
// Pure procedural animation pose helpers for TD 3D enemies and turrets (zero Three.js).

import type { EnemyTypeId } from '../game/types.ts'

export interface TdEnemyPose {
  readonly bodyY: number
  readonly hipsRotX: number
  readonly hipsRotZ: number
  readonly torsoRotX: number
  readonly leftArmRotX: number
  readonly rightArmRotX: number
  readonly leftLegRotX: number
  readonly rightLegRotX: number
}

export function computeEnemyPose(
  typeId: EnemyTypeId,
  t: number,
  slowed: boolean,
  deadElapsed: number | null,
): TdEnemyPose {
  if (deadElapsed !== null) {
    const p = Math.max(0, Math.min(1, deadElapsed / 0.36))
    const fall = 1 - (1 - p) * (1 - p)
    return {
      bodyY: fall * -0.06,
      hipsRotX: fall * 0.25,
      hipsRotZ: fall * 1.48,
      torsoRotX: 0,
      leftArmRotX: fall * -0.6,
      rightArmRotX: fall * 0.4,
      leftLegRotX: fall * 0.2,
      rightLegRotX: fall * -0.2,
    }
  }

  const speedScale = slowed ? 0.5 : 1
  const freq = typeId === 'scout' ? 14 : typeId === 'soldier' ? 10.5 : typeId === 'tank' ? 6.5 : 5.2
  const phase = t * freq * speedScale
  const swing = Math.sin(phase)
  const bob = Math.abs(Math.sin(phase)) * (typeId === 'scout' ? 0.08 : typeId === 'boss' ? 0.05 : 0.04)
  const armAmp = typeId === 'scout' ? 0.72 : typeId === 'tank' ? 0.28 : 0.52

  return {
    bodyY: bob,
    hipsRotX: typeId === 'scout' ? 0.18 : typeId === 'boss' ? 0.08 : 0.1,
    hipsRotZ: swing * (typeId === 'tank' || typeId === 'boss' ? 0.08 : 0.04),
    torsoRotX: typeId === 'scout' ? 0.1 : 0.04,
    leftArmRotX: -swing * armAmp,
    rightArmRotX: swing * armAmp,
    leftLegRotX: swing * (typeId === 'tank' ? 0.42 : 0.65),
    rightLegRotX: -swing * (typeId === 'tank' ? 0.42 : 0.65),
  }
}

export function computeTowerRecoil(cooldownSinceShot: number): number {
  if (cooldownSinceShot < 0 || cooldownSinceShot > 0.24) return 0
  return Math.sin((1 - cooldownSinceShot / 0.24) * Math.PI)
}
