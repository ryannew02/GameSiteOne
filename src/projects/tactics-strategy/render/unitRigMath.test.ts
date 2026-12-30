// src/projects/tactics-strategy/render/unitRigMath.test.ts
// Unit tests for 3D unit facing, angle interpolation, procedural rig poses, and camera rotation math.

import { describe, expect, it } from 'vitest'
import { clampTargetToBoard, nextQuarterTurnYaw, shortestYawDelta } from './cameraControl.ts'
import {
  computeRigPose,
  deltaToFacingDeg,
  facingToRadians,
  lerpAngle,
  shortestAngleDelta,
} from './unitRigMath.ts'

describe('unitRigMath facing & angle helpers', () => {
  it('maps grid deltas to world-space cardinal facing angles (+Z South, +X East, -Z North, -X West)', () => {
    expect(deltaToFacingDeg(0, 1)).toBe(0)
    expect(deltaToFacingDeg(1, 0)).toBe(90)
    expect(deltaToFacingDeg(0, -1)).toBe(180)
    expect(deltaToFacingDeg(-1, 0)).toBe(270)
    expect(deltaToFacingDeg(0, 0, 180)).toBe(180)
    expect(facingToRadians(90)).toBeCloseTo(Math.PI / 2)
    expect(facingToRadians(270)).toBeCloseTo((3 * Math.PI) / 2)
  })

  it('interpolates Y-rotation across the shortest angular arc', () => {
    expect(shortestAngleDelta(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2)
    expect(shortestAngleDelta(Math.PI * 2 - 0.1, 0.1)).toBeCloseTo(0.2)
    const halfway = lerpAngle(facingToRadians(270), facingToRadians(0), 0.5)
    expect(shortestAngleDelta(halfway, (315 * Math.PI) / 180)).toBeCloseTo(0)
  })

  it('produces articulated poses for idle, move, attack, hit, and flat persistent dead states', () => {
    const idleA = computeRigPose('idle', 0, 1, 'infantry')
    const idleB = computeRigPose('idle', 0.6, 1, 'infantry')
    expect(idleA.torsoY).not.toBeCloseTo(idleB.torsoY)

    const move = computeRigPose('move', 0.12, 1, 'cavalry')
    expect(Math.abs(move.leftLegRotX)).toBeGreaterThan(0.1)
    expect(move.leftLegRotX).toBeCloseTo(-move.rightLegRotX)
    expect(Math.abs(move.mountStride)).toBeGreaterThan(0.1)

    const windup = computeRigPose('attack', 0.1, 1, 'infantry')
    const strike = computeRigPose('attack', 0.27, 1, 'infantry')
    expect(windup.rightArmRotX).toBeLessThan(0)
    expect(strike.rightArmRotX).toBeGreaterThan(0.8)

    const hit = computeRigPose('hit', 0.1, 1, 'healer')
    expect(hit.torsoRotX).toBeLessThan(0)

    const deadEarly = computeRigPose('dead', 0, 1, 'infantry')
    const deadFlat = computeRigPose('dead', 2.0, 1, 'infantry')
    expect(deadEarly.hipsRotZ).toBeCloseTo(0)
    expect(deadFlat.hipsRotZ).toBeGreaterThan(1.4)
  })
})

describe('cameraControl quarter-turn & pan clamping helpers', () => {
  it('steps yaw cleanly in 90-degree increments around the 45-degree diagonal offset', () => {
    const start = Math.PI / 4
    const right = nextQuarterTurnYaw(start, 1)
    const left = nextQuarterTurnYaw(start, -1)
    expect(shortestYawDelta(start, right)).toBeCloseTo(Math.PI / 2)
    expect(shortestYawDelta(start, left)).toBeCloseTo(-Math.PI / 2)
  })

  it('clamps pan target inside board bounds', () => {
    const c = clampTargetToBoard(12, 4, -10, 8, 8)
    expect(c.x).toBe(3.5)
    expect(c.y).toBe(1.6)
    expect(c.z).toBe(-3.5)
  })
})
