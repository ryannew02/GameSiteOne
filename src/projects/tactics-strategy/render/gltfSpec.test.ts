// src/projects/tactics-strategy/render/gltfSpec.test.ts
// Unit tests for Tactics GLTF auto-fit scaling/grounding and clip matching helpers.

import { describe, expect, it } from 'vitest'
import { computeFitTransform, matchGltfClipName, normalizeGltfInput } from './gltfSpec.ts'

describe('Tactics gltfSpec helpers', () => {
  it('normalizes bare URL strings into GltfModelSpec objects', () => {
    expect(normalizeGltfInput('/models/knight.glb')).toEqual({ url: '/models/knight.glb' })
    expect(normalizeGltfInput({ url: '/models/cav.glb', targetHeight: 1.38 })).toEqual({
      url: '/models/cav.glb',
      targetHeight: 1.38,
    })
  })

  it('auto-scales and grounds arbitrary model bounds flush to y = 0', () => {
    const fit = computeFitTransform(-100, 200, 1.08, 0, -90)
    expect(fit.scale).toBeCloseTo(0.0054)
    expect(fit.posY).toBeCloseTo(0.54)
    expect(fit.yawRad).toBeCloseTo(-Math.PI / 2)
  })

  it('matches explicit clip overrides or fuzzy default animation clip names', () => {
    const names = ['Armature|Idle', 'Armature|Walk', 'Armature|Slash', 'Armature|Hurt', 'Armature|Death']
    expect(matchGltfClipName(names, 'idle')).toBe('Armature|Idle')
    expect(matchGltfClipName(names, 'move')).toBe('Armature|Walk')
    expect(matchGltfClipName(names, 'attack')).toBe('Armature|Slash')
    expect(matchGltfClipName(names, 'hit')).toBe('Armature|Hurt')
    expect(matchGltfClipName(names, 'dead')).toBe('Armature|Death')
    expect(matchGltfClipName(names, 'attack', 'Armature|Walk')).toBe('Armature|Walk')
    expect(matchGltfClipName(['Emote'], 'hit')).toBeNull()
  })
})
