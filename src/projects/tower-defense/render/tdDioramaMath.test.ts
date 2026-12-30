// src/projects/tower-defense/render/tdDioramaMath.test.ts
// Unit tests for TD 3D diorama coordinates, path tangent facing, poses, and camera rotation math.

import { describe, expect, it } from 'vitest'
import { MAPS } from '../game/maps.ts'
import { clampTdTarget, nextQuarterTurnYaw, shortestYawDelta } from './tdCameraControl.ts'
import {
  classifyBoardTiles,
  computeMeadowTint,
  getEnemyPathYaw,
  gridToWorldXZ,
  lerpAngle,
  shortestAngleDelta,
} from './tdDioramaMath.ts'
import { computeEnemyPose, computeTowerRecoil } from './tdRigMath.ts'

describe('tdDioramaMath & camera helpers', () => {
  it('centers grid coordinates around origin and partitions buildable, path, and skirt tiles', () => {
    const map = MAPS['meadow-bend']
    const mid = gridToWorldXZ((map.cols - 1) / 2, (map.rows - 1) / 2, map)
    expect(mid.x).toBeCloseTo(0)
    expect(mid.z).toBeCloseTo(0)

    const classified = classifyBoardTiles(map)
    expect(classified.buildable.length + classified.path.length).toBe(map.cols * map.rows)
    expect(classified.skirt.length).toBe((map.cols + 2) * (map.rows + 2) - map.cols * map.rows)
    const [r, g, b] = computeMeadowTint(2, 3)
    expect(r).toBeGreaterThanOrEqual(0.94)
    expect(g).toBeLessThanOrEqual(1.05)
    expect(b).toBeGreaterThan(0.9)
  })

  it('computes world-space path tangent facing and shortest-arc lerp across turns', () => {
    const map = MAPS['meadow-bend']
    // [0,1] -> [3,1] moves East (+X) => yaw PI/2
    expect(getEnemyPathYaw(map.waypoints, 1)).toBeCloseTo(Math.PI / 2)
    // [3,1] -> [3,5] moves South (+Z) => yaw 0
    expect(getEnemyPathYaw(map.waypoints, 4)).toBeCloseTo(0)
    expect(shortestAngleDelta(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2)
    expect(lerpAngle(0, Math.PI / 2, 0.5)).toBeCloseTo(Math.PI / 4)
  })

  it('computes enemy walk/slow/death poses and tower recoil pulse', () => {
    const fast = computeEnemyPose('scout', 0.12, false, null)
    const slow = computeEnemyPose('scout', 0.12, true, null)
    expect(fast.leftLegRotX).not.toBeCloseTo(slow.leftLegRotX)

    const collapsed = computeEnemyPose('soldier', 0, false, 1.0)
    expect(collapsed.hipsRotZ).toBeGreaterThan(1.4)

    expect(computeTowerRecoil(0.12)).toBeGreaterThan(0.9)
    expect(computeTowerRecoil(0.5)).toBe(0)
  })

  it('snaps camera yaw in 90-degree steps and clamps pan target inside board bounds', () => {
    const start = Math.PI / 4
    expect(shortestYawDelta(start, nextQuarterTurnYaw(start, 1))).toBeCloseTo(Math.PI / 2)
    expect(shortestYawDelta(start, nextQuarterTurnYaw(start, -1))).toBeCloseTo(-Math.PI / 2)

    const clamped = clampTdTarget(20, 5, -20, 12, 8)
    expect(clamped.x).toBe(5)
    expect(clamped.y).toBe(1.8)
    expect(clamped.z).toBe(-3)
  })
})
