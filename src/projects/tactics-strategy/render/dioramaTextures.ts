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
  const grass = ['#6b9e4f', '#609246', '#76a958', '#5b8a42']
  const forest = ['#48723d', '#3f6735', '#517d45', '#3b5c31']
  const hillTop = ['#8da15b', '#7f9350', '#96aa65', '#9c9273']
  const dirt = ['#7a5c42', '#6b4f37', '#86654a', '#5e4530']
  const cliff = ['#6d665c', '#5e584f', '#7c7469', '#574e45']
  const cobble = ['#949ba6', '#838b96', '#a4abb5', '#78808c']
  const bed = ['#7d7358', '#6e644b', '#8c8164', '#635943']

  const tops: Record<TerrainId, THREE.CanvasTexture> = {
    plains: makeTopTex(grass, 'rgba(255,255,255,0.16)', 1, [
      [3, 4, '#92c46d'],
      [11, 9, '#92c46d'],
      [7, 12, '#4d7a36'],
    ]),
    forest: makeTopTex(forest, 'rgba(255,255,255,0.08)', 2, [
      [4, 6, '#715335'],
      [10, 4, '#2d4d27'],
      [12, 11, '#715335'],
    ]),
    hill: makeTopTex(hillTop, 'rgba(255,245,215,0.2)', 3, [
      [2, 12, '#8b8373'],
      [12, 3, '#a8a090'],
    ]),
    water: makeTopTex(bed, 'rgba(0,0,0,0.2)', 4, [
      [5, 5, '#5b533e'],
      [11, 10, '#9a8f72'],
    ]),
    fortress: makeCobbleTopTex(cobble, '#475569'),
    hqPlayer: makeCobbleTopTex(['#93b4dc', '#7ca1cc', '#a9c6e8'], '#2c4c7e', '#2563eb'),
    hqEnemy: makeCobbleTopTex(['#d99c9c', '#c78585', '#e5b3b3'], '#7f2424', '#dc2626'),
  }

  const sides: Record<TerrainId, THREE.CanvasTexture> = {
    plains: makeGrassCliffSide(grass, dirt, 11),
    forest: makeGrassCliffSide(forest, dirt, 22),
    hill: makeGrassCliffSide(hillTop, cliff, 33),
    water: makeStoneSide(bed, '#3c352a'),
    fortress: makeStoneSide(cobble, '#334155', '#64748b'),
    hqPlayer: makeStoneSide(['#7e90a8', '#6b7e96', '#8fa1ba'], '#263850', '#3b82f6'),
    hqEnemy: makeStoneSide(['#a37e7e', '#8e6b6b', '#b59090'], '#4a2626', '#ef4444'),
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
