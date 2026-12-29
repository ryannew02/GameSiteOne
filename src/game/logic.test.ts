import { describe, it, expect } from 'vitest'
import { C } from './constants.ts'
import {
  createInitialBlocks,
  getAxisForLayer,
  getSpeedMultiplier,
  getSwingRange,
  resolveDrop,
} from './logic.ts'
import { GAME_MODES, MODE_LIST, getGameMode } from './modes.ts'
import { THEME_LIST, getSkyColorForBlocks, getTheme } from './themes.ts'

describe('tower stacking logic', () => {
  it('alternates swing axis per layer', () => {
    expect(getAxisForLayer(1)).toBe('x')
    expect(getAxisForLayer(2)).toBe('z')
    expect(getAxisForLayer(3)).toBe('x')
    expect(getAxisForLayer(4)).toBe('z')
  })

  it('ramps speed multiplier and respects mode max cap', () => {
    expect(getSpeedMultiplier(1, GAME_MODES.classic)).toBe(1)
    expect(getSpeedMultiplier(10, GAME_MODES.classic)).toBeGreaterThan(1)
    expect(getSpeedMultiplier(500, GAME_MODES.classic)).toBe(GAME_MODES.classic.maxSpeedMult)
    expect(getSpeedMultiplier(500, GAME_MODES.turbo)).toBe(GAME_MODES.turbo.maxSpeedMult)
  })

  it('snaps center and applies mode scoreMultiplier on perfect drop', () => {
    const blocks = createInitialBlocks()
    const classicRes = resolveDrop({
      blocks,
      movingPos: 0.08,
      axis: 'x',
      streak: 0,
      score: 0,
      mode: GAME_MODES.classic,
    })
    expect(classicRes.isPerfect).toBe(true)
    expect(classicRes.newScore).toBe(1 + C.PERFECT_SCORE)
    expect(classicRes.placedBlock?.x).toBe(0)

    const turboRes = resolveDrop({
      blocks,
      movingPos: 0.05,
      axis: 'x',
      streak: 0,
      score: 0,
      mode: GAME_MODES.turbo,
    })
    expect(turboRes.isPerfect).toBe(true)
    expect(turboRes.newScore).toBe((1 + C.PERFECT_SCORE) * GAME_MODES.turbo.scoreMultiplier)
  })

  it('preserves accumulated score across perfect followed by partial drop', () => {
    const blocks = createInitialBlocks()
    const first = resolveDrop({ blocks, movingPos: 0, axis: 'x', streak: 0, score: 0 })
    const second = resolveDrop({
      blocks: [...blocks, first.placedBlock!],
      movingPos: 1.0,
      axis: 'z',
      streak: first.newStreak,
      score: first.newScore,
    })
    expect(first.newScore).toBe(6)
    expect(second.isPerfect).toBe(false)
    expect(second.newScore).toBe(7)
  })

  it('expands shrunk block on combo streak without exceeding initial size', () => {
    const blocks = [{ x: 0, y: 0.25, z: 0, w: 2.0, h: C.BLOCK_HEIGHT, d: 3.9, color: '#fff' }]
    const res = resolveDrop({
      blocks,
      movingPos: 0,
      axis: 'x',
      streak: GAME_MODES.classic.comboThreshold - 1,
      score: 10,
      mode: GAME_MODES.classic,
    })
    expect(res.comboLevel).toBe(1)
    expect(res.placedBlock?.w).toBeCloseTo(2.0 + GAME_MODES.classic.comboExpansion)
    expect(res.placedBlock?.d).toBe(C.INITIAL_DEPTH)
  })

  it('computes exact overlap center and overhang geometry on X and Z slices', () => {
    const blocks = createInitialBlocks()
    const xSlice = resolveDrop({ blocks, movingPos: 1.0, axis: 'x', streak: 2, score: 5 })
    expect(xSlice.placedBlock?.w).toBe(3.0)
    expect(xSlice.placedBlock?.x).toBe(0.5)
    expect(xSlice.overhangPiece?.w).toBe(1.0)
    expect(xSlice.overhangPiece?.pos[0]).toBe(2.5)
    expect(xSlice.isHeavySlice).toBe(false)

    const zSlice = resolveDrop({ blocks, movingPos: -2.0, axis: 'z', streak: 0, score: 3 })
    expect(zSlice.placedBlock?.d).toBe(2.0)
    expect(zSlice.placedBlock?.z).toBe(-1.0)
    expect(zSlice.overhangPiece?.d).toBe(2.0)
    expect(zSlice.overhangPiece?.pos[2]).toBe(-3.0)
    expect(zSlice.isHeavySlice).toBe(true)
  })

  it('triggers game over without adding a block when missed', () => {
    const blocks = createInitialBlocks()
    const res = resolveDrop({ blocks, movingPos: 5.0, axis: 'x', streak: 1, score: 12 })
    expect(res.isGameOver).toBe(true)
    expect(res.placedBlock).toBeNull()
    expect(res.newScore).toBe(12)
    expect(res.overhangPiece?.w).toBe(C.INITIAL_WIDTH)
  })

  it('keeps swing range wider than current block', () => {
    const [base] = createInitialBlocks()
    expect(getSwingRange(base!, 'x')).toBeGreaterThan(base!.w)
  })
})

describe('data-driven registries (themes & modes)', () => {
  it('validates every registered theme and falls back safely', () => {
    expect(THEME_LIST.length).toBeGreaterThanOrEqual(3)
    for (const theme of THEME_LIST) {
      expect(getTheme(theme.id).id).toBe(theme.id)
      expect(theme.blockColor(0)).toMatch(/^hsl\(/)
      expect(getSkyColorForBlocks(theme, 20)).toMatch(/^hsl\(/)
    }
    expect(getTheme('unknown').id).toBe('classic')
  })

  it('validates every registered mode and falls back safely', () => {
    expect(MODE_LIST.length).toBeGreaterThanOrEqual(3)
    for (const mode of MODE_LIST) {
      expect(getGameMode(mode.id).id).toBe(mode.id)
      expect(mode.baseSpeed).toBeGreaterThan(0)
      expect(mode.scoreMultiplier).toBeGreaterThanOrEqual(1)
    }
    expect(getGameMode('unknown').id).toBe('classic')
  })
})
