// src/projects/tactics-strategy/render/spriteSheetDefs.test.ts
import { describe, expect, it } from 'vitest'
import {
  KNIGHT_SHEET_DEF,
  getSpriteFrameUV,
  getUnitSpriteSheetDef,
  sampleClipFrame,
} from './spriteSheetDefs.ts'

describe('spriteSheetDefs pure animation helpers', () => {
  it('loops 8-frame idle/walk/deadIdle clips and finishes one-shot attack/death clips cleanly', () => {
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.idle, 0)).toEqual({ col: 0, row: 0, done: false })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.idle, 8 / 11.0)).toEqual({ col: 0, row: 0, done: false })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.walk, 5.5 / 21.0)).toEqual({ col: 5, row: 1, done: false })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.attack, 3.2 / 19.0)).toEqual({ col: 3, row: 2, done: false })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.attack, 1.0)).toEqual({ col: 7, row: 2, done: true })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.death!, 0)).toEqual({ col: 0, row: 3, done: false })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.death!, 1.0)).toEqual({ col: 7, row: 3, done: true })
    expect(sampleClipFrame(KNIGHT_SHEET_DEF.deadIdle!, 9.1 / 8.0)).toEqual({ col: 1, row: 4, done: false })
  })

  it('maps top-down 8x6 sprite rows into flipY-true Three.js UV offsets', () => {
    expect(getSpriteFrameUV(0, 0, 8, 6)).toEqual({
      repeatX: 0.125,
      repeatY: 1 / 6,
      offsetX: 0,
      offsetY: 5 / 6,
    })
    expect(getSpriteFrameUV(4, 3, 8, 6)).toEqual({
      repeatX: 0.125,
      repeatY: 1 / 6,
      offsetX: 0.5,
      offsetY: 2 / 6,
    })
    expect(getSpriteFrameUV(3, 5, 8, 6)).toEqual({
      repeatX: 0.125,
      repeatY: 1 / 6,
      offsetX: 0.375,
      offsetY: 0,
    })
  })

  it('enables the animated sheet strictly for the Crossroads player Knight only', () => {
    expect(getUnitSpriteSheetDef('crossroads', 'infantry', 'player')).toBe(KNIGHT_SHEET_DEF)
    expect(getUnitSpriteSheetDef('crossroads', 'infantry', 'enemy')).toBeNull()
    expect(getUnitSpriteSheetDef('crossroads', 'heavy', 'player')).toBeNull()
    expect(getUnitSpriteSheetDef('river-ford', 'infantry', 'player')).toBeNull()
    expect(getUnitSpriteSheetDef('twin-forts', 'infantry', 'player')).toBeNull()
  })
})
