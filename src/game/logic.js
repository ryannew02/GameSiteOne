import { C, blockY, hslColor } from './constants.js'

/**
 * @typedef {Object} TowerBlock
 * @property {number} x
 * @property {number} y
 * @property {number} z
 * @property {number} w
 * @property {number} h
 * @property {number} d
 * @property {string} color
 */

/**
 * Returns the initial tower containing the starting base block.
 */
export function createInitialBlocks(colorFn = hslColor) {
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

/**
 * Alternates swing axis per layer: odd layers move along X, even layers along Z.
 */
export function getAxisForLayer(layerIndex) {
  return layerIndex % 2 === 1 ? 'x' : 'z'
}

/**
 * Returns the swing speed multiplier for the current tower height.
 */
export function getSpeedMultiplier(blockCount) {
  return Math.min(C.MAX_SPEED_MULT, 1 + Math.max(0, blockCount - 1) * C.SPEED_STEP)
}

/**
 * Computes how far the moving block swings from the previous block's center.
 */
export function getSwingRange(prevBlock, axis) {
  const size = axis === 'x' ? prevBlock.w : prevBlock.d
  return Math.max(size * 1.15, 2.4)
}

/**
 * Pure game-drop resolver.
 * Computes whether a drop is a perfect snap, partial slice, or game-over miss,
 * along with the resulting block, falling overhang piece, streak, and score.
 */
export function resolveDrop({ blocks, movingPos, axis, streak, score, colorFn = hslColor }) {
  const prev = blocks[blocks.length - 1]
  const layerIndex = blocks.length
  const y = blockY(layerIndex)
  const color = colorFn(layerIndex)

  const prevCenter = prev[axis]
  const prevSize = axis === 'x' ? prev.w : prev.d
  const diff = movingPos - prevCenter
  const absDiff = Math.abs(diff)

  // 1. Perfect drop: snap directly onto previous block center
  if (absDiff <= C.PERFECT_THRESHOLD) {
    const newStreak = streak + 1
    const comboLevel =
      newStreak >= C.COMBO_THRESHOLD ? newStreak - C.COMBO_THRESHOLD + 1 : 0
    const expand = comboLevel > 0 ? C.COMBO_EXPANSION : 0
    const w = Math.min(C.INITIAL_WIDTH, prev.w + expand)
    const d = Math.min(C.INITIAL_DEPTH, prev.d + expand)

    return {
      isGameOver: false,
      isPerfect: true,
      newStreak,
      comboLevel,
      newScore: score + 1 + C.PERFECT_SCORE,
      placedBlock: { x: prev.x, y, z: prev.z, w, h: C.BLOCK_HEIGHT, d, color },
      overhangPiece: null,
      isHeavySlice: false,
    }
  }

  // 2. Complete miss or remaining slice below minimum playable size
  const remainingSize = prevSize - absDiff
  const side = diff >= 0 ? 1 : -1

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

  const placedBlock = {
    x: axis === 'x' ? newCenter : prev.x,
    y,
    z: axis === 'z' ? newCenter : prev.z,
    w: axis === 'x' ? remainingSize : prev.w,
    h: C.BLOCK_HEIGHT,
    d: axis === 'z' ? remainingSize : prev.d,
    color,
  }

  const overhangPiece = {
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
  }

  return {
    isGameOver: false,
    isPerfect: false,
    newStreak: 0,
    comboLevel: 0,
    newScore: score + 1,
    placedBlock,
    overhangPiece,
    isHeavySlice: absDiff / prevSize > C.HEAVY_SLICE_RATIO,
  }
}
