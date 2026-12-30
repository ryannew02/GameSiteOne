// src/projects/tactics-strategy/render/propBuilders.ts
// Instance transform builders and wood plank texture for environmental props.

import * as THREE from 'three'
import type { MapDef } from '../game/types.ts'
import {
  deterministicHash,
  getBridgeAxis,
  getSurfaceY,
  tileToWorldXZ,
} from './dioramaMath.ts'
import type { FlatTile } from './useDioramaState.ts'

export interface PropTransforms {
  readonly trunks: THREE.Matrix4[]
  readonly lowerCones: THREE.Matrix4[]
  readonly upperCones: THREE.Matrix4[]
  readonly bushes: THREE.Matrix4[]
  readonly walls: THREE.Matrix4[]
  readonly caps: THREE.Matrix4[]
  readonly decks: THREE.Matrix4[]
  readonly rails: THREE.Matrix4[]
  readonly shadows: THREE.Matrix4[]
}

export function createWoodPlankTexture(): THREE.CanvasTexture {
  const size = 16
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#4a2e19'
  ctx.fillRect(0, 0, size, size)
  const planks = ['#8b5a34', '#9c683d', '#7a4d2c', '#a87446']
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = planks[i]!
    ctx.fillRect(0, i * 4, size, 3)
    ctx.fillStyle = 'rgba(255,235,200,0.14)'
    ctx.fillRect(0, i * 4, size, 1)
    ctx.fillStyle = '#3b2414'
    ctx.fillRect(2, i * 4 + 1, 1, 1)
    ctx.fillRect(13, i * 4 + 1, 1, 1)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function pushMatrix(
  list: THREE.Matrix4[],
  dummy: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  rotY = 0,
): void {
  dummy.position.set(x, y, z)
  dummy.rotation.set(0, rotY, 0)
  dummy.scale.set(sx, sy, sz)
  dummy.updateMatrix()
  list.push(dummy.matrix.clone())
}

const TREE_SLOTS: readonly (readonly [number, number])[] = [
  [-0.29, -0.27],
  [0.26, -0.28],
  [-0.27, 0.25],
]

const BUSH_SLOTS: readonly (readonly [number, number])[] = [
  [0.27, 0.24],
  [-0.02, -0.35],
  [0.34, -0.02],
]

function mirrorTileOffsetX(lx: number, lz: number, flipX: boolean): [number, number] {
  return flipX ? [-lx, lz] : [lx, lz]
}

export function buildPropTransforms(
  tiles: readonly FlatTile[],
  map: MapDef,
): PropTransforms {
  const trunks: THREE.Matrix4[] = []
  const lowerCones: THREE.Matrix4[] = []
  const upperCones: THREE.Matrix4[] = []
  const bushes: THREE.Matrix4[] = []
  const walls: THREE.Matrix4[] = []
  const caps: THREE.Matrix4[] = []
  const decks: THREE.Matrix4[] = []
  const rails: THREE.Matrix4[] = []
  const shadows: THREE.Matrix4[] = []
  const dummy = new THREE.Object3D()

  for (const tile of tiles) {
    const { x, z } = tileToWorldXZ(tile.col, tile.row, map)
    const sy = getSurfaceY(tile.terrain)

    if (tile.terrain === 'forest') {
      const count = 2 + (deterministicHash(tile.col, tile.row, 1) > 0.35 ? 1 : 0)
      const scaleTiers = [1.14, 0.82, 0.62]
      for (let i = 0; i < count; i++) {
        const slot = TREE_SLOTS[(i + Math.floor(deterministicHash(tile.col, tile.row, 5) * 3)) % 3]!
        const jx = (deterministicHash(tile.col, tile.row, i * 7 + 2) - 0.5) * 0.09
        const jz = (deterministicHash(tile.col, tile.row, i * 7 + 3) - 0.5) * 0.09
        const sc = (scaleTiers[i] ?? 0.8) + deterministicHash(tile.col, tile.row, i * 7 + 4) * 0.24
        const rotY = deterministicHash(tile.col, tile.row, i * 13 + 6) * Math.PI * 2
        const tx = x + slot[0] + jx
        const tz = z + slot[1] + jz
        pushMatrix(trunks, dummy, tx, sy + 0.14 * sc, tz, 0.062 * sc, 0.28 * sc, 0.062 * sc, rotY)
        pushMatrix(lowerCones, dummy, tx, sy + 0.31 * sc, tz, 0.23 * sc, 0.28 * sc, 0.23 * sc, rotY)
        pushMatrix(lowerCones, dummy, tx, sy + 0.48 * sc, tz, 0.18 * sc, 0.26 * sc, 0.18 * sc, rotY + 0.5)
        pushMatrix(upperCones, dummy, tx, sy + 0.64 * sc, tz, 0.13 * sc, 0.25 * sc, 0.13 * sc, rotY + 0.25)
        pushMatrix(shadows, dummy, tx, sy + 0.015, tz, 0.5 * sc, 1, 0.44 * sc)
      }
      const bushCount = 2 + (deterministicHash(tile.col, tile.row, 19) > 0.4 ? 1 : 0)
      for (let b = 0; b < bushCount; b++) {
        const bs = BUSH_SLOTS[b]!
        const bx = x + bs[0] + (deterministicHash(tile.col, tile.row, b * 5 + 21) - 0.5) * 0.08
        const bz = z + bs[1] + (deterministicHash(tile.col, tile.row, b * 5 + 22) - 0.5) * 0.08
        const bsc = 0.075 + deterministicHash(tile.col, tile.row, b * 5 + 23) * 0.055
        const brot = deterministicHash(tile.col, tile.row, b * 5 + 24) * Math.PI
        pushMatrix(bushes, dummy, bx, sy + bsc * 0.68, bz, bsc * 1.25, bsc * 0.88, bsc * 1.05, brot)
        pushMatrix(shadows, dummy, bx, sy + 0.015, bz, bsc * 3.1, 1, bsc * 2.6)
      }
    }

    const bridgeAxis = getBridgeAxis(map, tile.col, tile.row)

    if (tile.terrain === 'fortress' && !bridgeAxis) {
      // Asymmetric multi-height crumbling walls + trim/base courses along back rim leaving braziers & center clear
      const flipX = deterministicHash(tile.col, tile.row, 31) > 0.5
      const tallH = 0.46 + deterministicHash(tile.col, tile.row, 32) * 0.16
      const midH = 0.26 + deterministicHash(tile.col, tile.row, 33) * 0.14
      const lowH = 0.13 + deterministicHash(tile.col, tile.row, 34) * 0.1
      const segments: readonly (readonly [number, number, number, number, number, boolean])[] = [
        [-0.36, -0.36, 0.22, 0.22, tallH, true],
        [-0.08, -0.38, 0.32, 0.14, midH, true],
        [0.34, -0.36, 0.2, 0.2, midH + 0.08, true],
        [-0.38, -0.06, 0.14, 0.3, lowH + 0.1, false],
        [0.36, 0.02, 0.14, 0.22, lowH, false],
        [0.34, 0.34, 0.15, 0.14, 0.11, false],
      ]
      for (const [lx, lz, w, d, h, hasCap] of segments) {
        const [ox, oz] = mirrorTileOffsetX(lx, lz, flipX)
        pushMatrix(walls, dummy, x + ox, sy + h / 2, z + oz, w, h, d)
        pushMatrix(caps, dummy, x + ox, sy + 0.032, z + oz, w + 0.04, 0.064, d + 0.04)
        pushMatrix(shadows, dummy, x + ox, sy + 0.015, z + oz, w * 1.65, 1, d * 1.65)
        if (hasCap) {
          pushMatrix(caps, dummy, x + ox, sy + h + 0.032, z + oz, w + 0.045, 0.064, d + 0.045)
        }
      }
      const [rx, rz] = mirrorTileOffsetX(0.14, 0.36, flipX)
      const rRot = deterministicHash(tile.col, tile.row, 39) * 0.6
      pushMatrix(caps, dummy, x + rx, sy + 0.055, z + rz, 0.12, 0.11, 0.11, rRot)
      pushMatrix(shadows, dummy, x + rx, sy + 0.015, z + rz, 0.22, 1, 0.2)
    }

    if (bridgeAxis) {
      const alongX = bridgeAxis === 'x'
      const rot = alongX ? 0 : Math.PI / 2
      const beamY = sy + 0.032
      const plankY = sy + 0.072
      const sideOff = 0.22
      const railOff = 0.31
      // Support stringer beams
      for (const s of [-sideOff, sideOff]) {
        pushMatrix(rails, dummy, alongX ? x : x + s, beamY, alongX ? z + s : z, 1.06, 0.06, 0.08, rot)
      }
      // Slatted wooden planks with subtle height variation
      const plankCount = 6
      for (let p = 0; p < plankCount; p++) {
        const along = -0.44 + (p / (plankCount - 1)) * 0.88
        const jitter = (deterministicHash(tile.col, tile.row, p + 40) - 0.5) * 0.008
        const px = alongX ? x + along : x
        const pz = alongX ? z : z + along
        pushMatrix(decks, dummy, px, plankY + jitter, pz, 0.145, 0.04, 0.72, rot)
      }
      // 4 corner posts + 2 top handrails
      for (const s of [-railOff, railOff]) {
        for (const e of [-0.45, 0.45]) {
          const px = alongX ? x + e : x + s
          const pz = alongX ? z + s : z + e
          pushMatrix(rails, dummy, px, sy + 0.14, pz, 0.075, 0.28, 0.075)
        }
        pushMatrix(rails, dummy, alongX ? x : x + s, sy + 0.25, alongX ? z + s : z, 1.0, 0.055, 0.055, rot)
      }
    }
  }

  return { trunks, lowerCones, upperCones, bushes, walls, caps, decks, rails, shadows }
}
