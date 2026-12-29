import { C, blockY, defaultBlockColor } from './constants.ts'
import { GAME_MODES } from './modes.ts'
import type { Axis, DropResolution, GameModeDefinition, TowerBlock } from './types.ts'

export function createInitialBlocks(colorFn: (idx: number) => string = defaultBlockColor): TowerBlock[] {
  return [
    {
      x: 0,
      y: blockY(0),
      z: 0,
      w: C.INITIAL_WIDTH,
      h: C.BLOCK_HEIGHT,
      d: C.INITIAL_DEPTH,
      color: colorFn(0),
    },
  ]
}

export function getAxisForLayer(layerIndex: number): Axis {
  return layerIndex % 2 === 1 ? 'x' : 'z'
}

export function getSpeedMultiplier(blockCount: number, mode: GameModeDefinition = GAME_MODES.classic): number {
  return Math.min(mode.maxSpeedMult, 1 + Math.max(0, blockCount - 1) * mode.speedStep)
}

export function getSwingRange(prevBlock: TowerBlock, axis: Axis): number {
  const size = axis === 'x' ? prevBlock.w : prevBlock.d
  return Math.max(size * 1.15, 2.4)
}

export interface ResolveDropInput {
  blocks: readonly TowerBlock[]
  movingPos: number
  axis: Axis
  streak: number
  score: number
  mode?: GameModeDefinition
  colorFn?: (idx: number) => string
}

/**
 * Pure stacking, slicing, combo, and scoring resolver.
 * Zero React or Three.js dependencies so every rule can be unit-tested in milliseconds.
 */
export function resolveDrop({
  blocks,
  movingPos,
  axis,
  streak,
  score,
  mode = GAME_MODES.classic,
  colorFn = defaultBlockColor,
}: ResolveDropInput): DropResolution {
  const prev = blocks[blocks.length - 1]
  if (!prev) {
    throw new Error('resolveDrop requires at least one base block')
  }

  const layerIndex = blocks.length
  const y = blockY(layerIndex)
  const color = colorFn(layerIndex)

  const prevCenter = prev[axis]
  const prevSize = axis === 'x' ? prev.w : prev.d
  const diff = movingPos - prevCenter
  const absDiff = Math.abs(diff)

  // 1. Perfect drop: snap onto previous block center
  if (absDiff <= mode.perfectThreshold) {
    const newStreak = streak + 1
    const comboLevel =
      newStreak >= mode.comboThreshold ? newStreak - mode.comboThreshold + 1 : 0
    const expand = comboLevel > 0 ? mode.comboExpansion : 0
    const w = Math.min(C.INITIAL_WIDTH, prev.w + expand)
    const d = Math.min(C.INITIAL_DEPTH, prev.d + expand)
    const pointsEarned = (1 + C.PERFECT_SCORE) * mode.scoreMultiplier

    return {
      isGameOver: false,
      isPerfect: true,
      newStreak,
      comboLevel,
      newScore: score + pointsEarned,
      placedBlock: { x: prev.x, y, z: prev.z, w, h: C.BLOCK_HEIGHT, d, color },
      overhangPiece: null,
      isHeavySlice: false,
    }
  }

  // 2. Miss or remaining slice below minimum playable size
  const remainingSize = prevSize - absDiff
  const side: 1 | -1 = diff >= 0 ? 1 : -1

  if (remainingSize < C.MIN_BLOCK_SIZE) {
    return {
      isGameOver: true,
      isPerfect: false,
      newStreak: 0,
      comboLevel: 0,
      newScore: score,
      placedBlock: null,
      overhangPiece: {
        pos: [
          axis === 'x' ? movingPos : prev.x,
          y,
          axis === 'z' ? movingPos : prev.z,
        ],
        w: prev.w,
        h: C.BLOCK_HEIGHT,
        d: prev.d,
        color,
        side,
        axis,
      },
      isHeavySlice: true,
    }
  }

  // 3. Partial slice: keep overlapping region, drop overhang piece
  const newCenter = prevCenter + diff / 2
  const overhangCenter = newCenter + side * (remainingSize / 2 + absDiff / 2)

  const placedBlock: TowerBlock = {
    x: axis === 'x' ? newCenter : prev.x,
    y,
    z: axis === 'z' ? newCenter : prev.z,
    w: axis === 'x' ? remainingSize : prev.w,
    h: C.BLOCK_HEIGHT,
    d: axis === 'z' ? remainingSize : prev.d,
    color,
  }

  return {
    isGameOver: false,
    isPerfect: false,
    newStreak: 0,
    comboLevel: 0,
    newScore: score + 1 * mode.scoreMultiplier,
    placedBlock,
    overhangPiece: {
      pos: [
        axis === 'x' ? overhangCenter : prev.x,
        y,
        axis === 'z' ? overhangCenter : prev.z,
      ],
      w: axis === 'x' ? absDiff : prev.w,
      h: C.BLOCK_HEIGHT,
      d: axis === 'z' ? absDiff : prev.d,
      color,
      side,
      axis,
    },
    isHeavySlice: absDiff / prevSize > C.HEAVY_SLICE_RATIO,
  }
}
