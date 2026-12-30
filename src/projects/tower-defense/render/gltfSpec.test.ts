// src/projects/tower-defense/render/gltfSpec.test.ts
// Unit tests for TD GLTF auto-fit scaling/grounding and clip matching helpers.

import { describe, expect, it } from 'vitest'
import { computeFitTransform, matchGltfClipName, normalizeGltfInput } from './gltfSpec.ts'

describe('TD gltfSpec helpers', () => {
  it('normalizes bare URL strings into TdGltfModelSpec objects', () => {
    expect(normalizeGltfInput('/models/a.glb')).toEqual({ url: '/models/a.glb' })
    expect(normalizeGltfInput({ url: '/models/b.glb', targetHeight: 1.2 })).toEqual({
      url: '/models/b.glb',
      targetHeight: 1.2,
    })
  })

  it('auto-scales and grounds arbitrary model bounds flush to y = 0', () => {
    const fit = computeFitTransform(-50, 200, 1.0, 0.02, 180)
    expect(fit.scale).toBeCloseTo(0.005)
    expect(fit.posY).toBeCloseTo(0.27)
    expect(fit.yawRad).toBeCloseTo(Math.PI)
  })

  it('matches explicit clip overrides or fuzzy default animation clip names', () => {
    const names = ['Rig|Idle_Loop', 'Rig|Run_Fast', 'Rig|Shoot_Arrow', 'Rig|Die_01']
    expect(matchGltfClipName(names, 'idle')).toBe('Rig|Idle_Loop')
    expect(matchGltfClipName(names, 'move')).toBe('Rig|Run_Fast')
    expect(matchGltfClipName(names, 'attack')).toBe('Rig|Shoot_Arrow')
    expect(matchGltfClipName(names, 'dead')).toBe('Rig|Die_01')
    expect(matchGltfClipName(names, 'move', 'Rig|Idle_Loop')).toBe('Rig|Idle_Loop')
    expect(matchGltfClipName(['Spin'], 'dead')).toBeNull()
  })
})
