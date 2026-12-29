import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { C } from './constants.js'
import {
  createInitialBlocks,
  getAxisForLayer,
  getSpeedMultiplier,
  getSwingRange,
  resolveDrop,
} from './logic.js'

describe('tower stacking logic', () => {
  it('alternates swing axis per layer', () => {
    assert.equal(getAxisForLayer(1), 'x')
    assert.equal(getAxisForLayer(2), 'z')
    assert.equal(getAxisForLayer(3), 'x')
    assert.equal(getAxisForLayer(4), 'z')
  })

  it('ramps speed multiplier and respects max cap', () => {
    assert.equal(getSpeedMultiplier(1), 1)
    assert.ok(getSpeedMultiplier(10) > 1)
    assert.equal(getSpeedMultiplier(500), C.MAX_SPEED_MULT)
  })

  it('snaps center and accumulates score on perfect drop', () => {
    const blocks = createInitialBlocks()
    const res = resolveDrop({
      blocks,
      movingPos: 0.08, // within PERFECT_THRESHOLD
      axis: 'x',
      streak: 0,
      score: 0,
    })

    assert.equal(res.isGameOver, false)
    assert.equal(res.isPerfect, true)
    assert.equal(res.newStreak, 1)
    assert.equal(res.newScore, 1 + C.PERFECT_SCORE)
    assert.equal(res.placedBlock.x, 0)
    assert.equal(res.placedBlock.w, C.INITIAL_WIDTH)
    assert.equal(res.overhangPiece, null)
  })

  it('preserves accumulated score across perfect followed by partial drop', () => {
    const blocks = createInitialBlocks()
    const first = resolveDrop({
      blocks,
      movingPos: 0,
      axis: 'x',
      streak: 0,
      score: 0,
    })
    assert.equal(first.newScore, 6)

    const second = resolveDrop({
      blocks: [...blocks, first.placedBlock],
      movingPos: 1.0,
      axis: 'z',
      streak: first.newStreak,
      score: first.newScore,
    })
    assert.equal(second.isPerfect, false)
    assert.equal(second.newStreak, 0)
    assert.equal(second.newScore, 7)
  })

  it('expands shrunk block on 3+ perfect streak without exceeding initial size', () => {
    const blocks = [
      { x: 0, y: 0.25, z: 0, w: 2.0, h: C.BLOCK_HEIGHT, d: 3.9, color: '#fff' },
    ]
    const res = resolveDrop({
      blocks,
      movingPos: 0,
      axis: 'x',
      streak: C.COMBO_THRESHOLD - 1,
      score: 10,
    })

    assert.equal(res.isPerfect, true)
    assert.equal(res.comboLevel, 1)
    assert.equal(res.placedBlock.w, 2.0 + C.COMBO_EXPANSION)
    assert.equal(res.placedBlock.d, C.INITIAL_DEPTH) // capped
  })

  it('computes exact overlap center and overhang geometry on X slice', () => {
    const blocks = createInitialBlocks() // x=0, w=4 (spans [-2, +2])
    const res = resolveDrop({
      blocks,
      movingPos: 1.0, // spans [-1, +3] => overlap [-1, +2], overhang [+2, +3]
      axis: 'x',
      streak: 2,
      score: 5,
    })

    assert.equal(res.isGameOver, false)
    assert.equal(res.isPerfect, false)
    assert.equal(res.placedBlock.w, 3.0)
    assert.equal(res.placedBlock.x, 0.5)
    assert.equal(res.placedBlock.d, 4.0) // Z untouched on X swing
    assert.equal(res.overhangPiece.w, 1.0)
    assert.equal(res.overhangPiece.pos[0], 2.5)
    assert.equal(res.isHeavySlice, false)
  })

  it('computes exact overlap center and overhang geometry on negative Z slice', () => {
    const blocks = createInitialBlocks() // z=0, d=4 (spans [-2, +2])
    const res = resolveDrop({
      blocks,
      movingPos: -2.0, // spans [-4, 0] => overlap [-2, 0], overhang [-4, -2]
      axis: 'z',
      streak: 0,
      score: 3,
    })

    assert.equal(res.isGameOver, false)
    assert.equal(res.placedBlock.d, 2.0)
    assert.equal(res.placedBlock.z, -1.0)
    assert.equal(res.placedBlock.w, 4.0) // X untouched on Z swing
    assert.equal(res.overhangPiece.d, 2.0)
    assert.equal(res.overhangPiece.pos[2], -3.0)
    assert.equal(res.isHeavySlice, true) // 50% > 40%
  })

  it('triggers game over without adding a block when completely missed', () => {
    const blocks = createInitialBlocks()
    const res = resolveDrop({
      blocks,
      movingPos: 5.0,
      axis: 'x',
      streak: 1,
      score: 12,
    })

    assert.equal(res.isGameOver, true)
    assert.equal(res.placedBlock, null)
    assert.equal(res.newScore, 12)
    assert.equal(res.overhangPiece.w, C.INITIAL_WIDTH)
    assert.equal(res.overhangPiece.pos[0], 5.0)
  })

  it('keeps swing range comfortably wider than the current block', () => {
    const blocks = createInitialBlocks()
    assert.ok(getSwingRange(blocks[0], 'x') > blocks[0].w)
  })
})
