// src/projects/tactics-strategy/render/spriteSheetDefs.ts
// Pure sprite-sheet metadata, clip frame sampling, and UV window helpers (zero Three.js imports).

import knightSheet01 from '../assets/units/roster/01_knight_sheet.png'
import type { TsMapId } from '../game/maps.ts'
import type { Faction, UnitTypeId } from '../game/types.ts'

export interface SpriteAnimClip {
  readonly row: number
  readonly frames: number
  readonly fps: number
  readonly loop: boolean
}

export interface SpriteSheetDef {
  readonly url: string
  readonly cols: number
  readonly rows: number
  /** Single cell width / height aspect ratio so the billboard keeps true pixel proportions. */
  readonly cellAspect: number
  /** Plane height relative to standard 1.18 unit billboard so character body height matches peers. */
  readonly planeHeight: number
  /** Transparent pixels below the boot baseline as a fraction of cell height. */
  readonly bottomMarginFrac: number
  readonly idle: SpriteAnimClip
  readonly walk: SpriteAnimClip
  readonly attack: SpriteAnimClip
  readonly death?: SpriteAnimClip
  readonly deadIdle?: SpriteAnimClip
  readonly dust?: SpriteAnimClip
}

export interface SpriteFrameSample {
  readonly col: number
  readonly row: number
  readonly done: boolean
}

export interface SpriteFrameUV {
  readonly repeatX: number
  readonly repeatY: number
  readonly offsetX: number
  readonly offsetY: number
}

export function sampleClipFrame(clip: SpriteAnimClip, elapsedSec: number): SpriteFrameSample {
  const t = Math.max(0, elapsedSec)
  const raw = Math.floor(t * clip.fps)
  if (clip.loop) {
    return { col: raw % clip.frames, row: clip.row, done: false }
  }
  return {
    col: Math.min(clip.frames - 1, raw),
    row: clip.row,
    done: raw >= clip.frames,
  }
}

/**
 * Converts grid (col, row) with row=0 at top of PNG to Three.js UV repeat/offset (flipY = true).
 */
export function getSpriteFrameUV(
  col: number,
  row: number,
  cols: number,
  rows: number,
): SpriteFrameUV {
  return {
    repeatX: 1 / cols,
    repeatY: 1 / rows,
    offsetX: col / cols,
    offsetY: (rows - 1 - row) / rows,
  }
}

export const KNIGHT_SHEET_DEF: SpriteSheetDef = {
  url: knightSheet01,
  cols: 8,
  rows: 6,
  cellAspect: 228 / 184,
  planeHeight: 1.26,
  bottomMarginFrac: 6 / 184,
  idle: { row: 0, frames: 8, fps: 11.0, loop: true },
  walk: { row: 1, frames: 8, fps: 21.0, loop: true },
  attack: { row: 2, frames: 8, fps: 19.0, loop: false },
  death: { row: 3, frames: 8, fps: 16.0, loop: false },
  deadIdle: { row: 4, frames: 8, fps: 8.0, loop: true },
  dust: { row: 5, frames: 4, fps: 18.0, loop: true },
}

export function getUnitSpriteSheetDef(
  mapId: TsMapId | string,
  typeId: UnitTypeId,
  faction: Faction,
): SpriteSheetDef | null {
  if (mapId === 'crossroads' && typeId === 'infantry' && faction === 'player') {
    return KNIGHT_SHEET_DEF
  }
  return null
}
