// src/projects/tactics-strategy/render/dioramaTextures.ts
// Procedural 16x16 NearestFilter CanvasTextures for stepped HD-2D terrain blocks.

import * as THREE from 'three'
import type { TerrainId } from '../game/types.ts'

export interface TerrainTextureSet {
  readonly tops: Readonly<Record<TerrainId, THREE.CanvasTexture>>
  readonly sides: Readonly<Record<TerrainId, THREE.CanvasTexture>>
  dispose: () => void
}

function makeCanvas(size = 16): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  return [canvas, ctx]
}

function finishPixelTex(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function paintNoise(
  ctx: CanvasRenderingContext2D,
  palette: readonly string[],
  seed: number,
  size = 16,
): void {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453)
      const idx = Math.floor((h - Math.floor(h)) * palette.length)
      ctx.fillStyle = palette[idx] ?? palette[0]!
      ctx.fillRect(x, y, 1, 1)
    }
  }
}

function makeTopTex(
  palette: readonly string[],
  highlightLip: string,
  seed: number,
  flecks?: readonly [number, number, string][],
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(16)
  paintNoise(ctx, palette, seed)
  ctx.fillStyle = highlightLip
  ctx.fillRect(0, 0, 16, 1)
  ctx.fillRect(0, 0, 1, 16)
  ctx.fillStyle = 'rgba(0,0,0,0.16)'
  ctx.fillRect(0, 15, 16, 1)
  ctx.fillRect(15, 0, 1, 16)
  if (flecks) {
    for (const [fx, fy, color] of flecks) {
      ctx.fillStyle = color
      ctx.fillRect(fx, fy, 1, 1)
    }
  }
  return finishPixelTex(canvas)
}

function makeCobbleTopTex(
  palette: readonly string[],
  mortar: string,
  crestColor?: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(16)
  ctx.fillStyle = mortar
  ctx.fillRect(0, 0, 16, 16)
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 0 ? 0 : 2
    for (let col = -1; col < 4; col++) {
      ctx.fillStyle = palette[(row * 3 + col + 4) % palette.length]!
      ctx.fillRect(col * 4 + offset + 1, row * 4 + 1, 3, 3)
    }
  }
  if (crestColor) {
    ctx.strokeStyle = crestColor
    ctx.lineWidth = 2
    ctx.strokeRect(3, 3, 10, 10)
    ctx.fillStyle = crestColor
    ctx.fillRect(6, 6, 4, 4)
    ctx.fillStyle = 'rgba(255,255,255,0.5)'
    ctx.fillRect(7, 7, 2, 2)
  }
  return finishPixelTex(canvas)
}

function makeGrassCliffSide(
  lipPalette: readonly string[],
  dirtPalette: readonly string[],
  seed: number,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(16)
  paintNoise(ctx, dirtPalette, seed)
  ctx.fillStyle = 'rgba(0,0,0,0.15)'
  ctx.fillRect(0, 6, 16, 1)
  ctx.fillRect(0, 11, 16, 1)
  for (let x = 0; x < 16; x++) {
    const lipH = 2 + (Math.abs(Math.floor(Math.sin(x * 3.1 + seed) * 2)) % 2)
    ctx.fillStyle = lipPalette[x % lipPalette.length]!
    ctx.fillRect(x, 0, 1, lipH)
    ctx.fillStyle = 'rgba(0,0,0,0.24)'
    ctx.fillRect(x, lipH, 1, 1)
  }
  return finishPixelTex(canvas)
}

function makeStoneSide(
  palette: readonly string[],
  mortar: string,
  trimColor?: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(16)
  ctx.fillStyle = mortar
  ctx.fillRect(0, 0, 16, 16)
  for (let row = 0; row < 4; row++) {
    const off = row % 2 === 0 ? 0 : 3
    for (let col = -1; col < 3; col++) {
      ctx.fillStyle = palette[(row * 5 + col + 4) % palette.length]!
      ctx.fillRect(col * 6 + off + 1, row * 4 + 1, 5, 3)
    }
  }
  if (trimColor) {
    ctx.fillStyle = trimColor
    ctx.fillRect(0, 0, 16, 2)
  }
  return finishPixelTex(canvas)
}

export function createTerrainTextures(): TerrainTextureSet {
  const grass = ['#7a8248', '#8f8d4e', '#6f7840', '#858549']
  const forest = ['#555e36', '#4a532f', '#60683c', '#454c2c']
  const hillTop = ['#8f8d4e', '#9c9458', '#7a8248', '#b8a98a']
  const dirt = ['#6d5238', '#5e452f', '#7a5c3f', '#523b27']
  const cliff = ['#6d5238', '#7d6850', '#5a432d', '#8c7a60']
  const cobble = ['#b8a98a', '#a69779', '#c4b698', '#98886b']
  const bed = ['#7a684e', '#6d5238', '#8b7b5f', '#5c4b37']

  const tops: Record<TerrainId, THREE.CanvasTexture> = {
    plains: makeTopTex(grass, 'rgba(255,244,210,0.16)', 1, [
      [3, 4, '#a39f5d'],
      [11, 9, '#a39f5d'],
      [7, 12, '#596134'],
    ]),
    forest: makeTopTex(forest, 'rgba(245,232,196,0.09)', 2, [
      [4, 6, '#7d5c3a'],
      [10, 4, '#373f24'],
      [12, 11, '#6d5238'],
    ]),
    hill: makeTopTex(hillTop, 'rgba(255,242,205,0.22)', 3, [
      [2, 12, '#c7b899'],
      [12, 3, '#a39476'],
    ]),
    water: makeTopTex(bed, 'rgba(0,0,0,0.22)', 4, [
      [5, 5, '#544332'],
      [11, 10, '#9a896c'],
    ]),
    fortress: makeCobbleTopTex(cobble, '#594d3b'),
    hqPlayer: makeCobbleTopTex(['#8ea1b8', '#7c90a8', '#a1b2c6'], '#34475e', '#3b6ea5'),
    hqEnemy: makeCobbleTopTex(['#c4998c', '#b5887c', '#d1aa9d'], '#63302b', '#b8433e'),
  }

  const sides: Record<TerrainId, THREE.CanvasTexture> = {
    plains: makeGrassCliffSide(grass, dirt, 11),
    forest: makeGrassCliffSide(forest, dirt, 22),
    hill: makeGrassCliffSide(hillTop, cliff, 33),
    water: makeStoneSide(bed, '#3c3024'),
    fortress: makeStoneSide(cobble, '#463b2d', '#85755c'),
    hqPlayer: makeStoneSide(['#8c8982', '#7a7770', '#9c978e'], '#2d3b4d', '#3b6ea5'),
    hqEnemy: makeStoneSide(['#99837b', '#87716a', '#a89189'], '#4a2824', '#b8433e'),
  }

  return {
    tops,
    sides,
    dispose: () => {
      Object.values(tops).forEach((t) => t.dispose())
      Object.values(sides).forEach((t) => t.dispose())
    },
  }
}
