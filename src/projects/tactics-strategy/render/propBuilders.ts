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
  [-0.31, -0.29],
  [0.29, -0.26],
  [-0.24, 0.28],
]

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
  const dummy = new THREE.Object3D()

  for (const tile of tiles) {
    const { x, z } = tileToWorldXZ(tile.col, tile.row, map)
    const sy = getSurfaceY(tile.terrain)

    if (tile.terrain === 'forest') {
      const count = 2 + (deterministicHash(tile.col, tile.row, 1) > 0.45 ? 1 : 0)
      for (let i = 0; i < count; i++) {
        const slot = TREE_SLOTS[i]!
        const jx = (deterministicHash(tile.col, tile.row, i * 7 + 2) - 0.5) * 0.08
        const jz = (deterministicHash(tile.col, tile.row, i * 7 + 3) - 0.5) * 0.08
        const sc = 0.78 + deterministicHash(tile.col, tile.row, i * 7 + 4) * 0.34
        const tx = x + slot[0] + jx
        const tz = z + slot[1] + jz
        pushMatrix(trunks, dummy, tx, sy + 0.14 * sc, tz, 0.065 * sc, 0.28 * sc, 0.065 * sc)
        pushMatrix(lowerCones, dummy, tx, sy + 0.36 * sc, tz, 0.21 * sc, 0.36 * sc, 0.21 * sc)
        pushMatrix(upperCones, dummy, tx, sy + 0.58 * sc, tz, 0.15 * sc, 0.28 * sc, 0.15 * sc)
      }
      const bx = x + 0.27 + (deterministicHash(tile.col, tile.row, 21) - 0.5) * 0.08
      const bz = z + 0.25 + (deterministicHash(tile.col, tile.row, 22) - 0.5) * 0.08
      const bsc = 0.09 + deterministicHash(tile.col, tile.row, 23) * 0.04
      pushMatrix(bushes, dummy, bx, sy + bsc * 0.7, bz, bsc * 1.2, bsc * 0.9, bsc * 1.1)
    }

    if (tile.terrain === 'fortress') {
      // Crumbling rim walls + corner crenellations leaving center clear for units
      const corners: readonly (readonly [number, number, number, number])[] = [
        [-0.36, -0.36, 0.2, 0.42],
        [0.36, -0.36, 0.2, 0.32],
        [-0.36, 0.36, 0.19, 0.28],
        [0.36, 0.36, 0.18, 0.22],
      ]
      for (let i = 0; i < corners.length; i++) {
        const [ox, oz, w, h] = corners[i]!
        pushMatrix(walls, dummy, x + ox, sy + h / 2, z + oz, w, h, w)
        if (i < 2) {
          pushMatrix(caps, dummy, x + ox, sy + h + 0.045, z + oz, w + 0.04, 0.09, w + 0.04)
        }
      }
      // Low broken parapet bar along back edge
      pushMatrix(walls, dummy, x, sy + 0.1, z - 0.39, 0.52, 0.2, 0.12)
    }

    const bridgeAxis = getBridgeAxis(map, tile.col, tile.row)
    if (bridgeAxis) {
      const rot = bridgeAxis === 'x' ? 0 : Math.PI / 2
      const deckY = sy + 0.045
      pushMatrix(decks, dummy, x, deckY, z, 1.04, 0.09, 0.68, rot)
      const railOff = 0.31
      if (bridgeAxis === 'x') {
        pushMatrix(rails, dummy, x, deckY + 0.11, z - railOff, 1.0, 0.12, 0.06, 0)
        pushMatrix(rails, dummy, x, deckY + 0.11, z + railOff, 1.0, 0.12, 0.06, 0)
      } else {
        pushMatrix(rails, dummy, x - railOff, deckY + 0.11, z, 1.0, 0.12, 0.06, rot)
        pushMatrix(rails, dummy, x + railOff, deckY + 0.11, z, 1.0, 0.12, 0.06, rot)
      }
    }
  }

  return { trunks, lowerCones, upperCones, bushes, walls, caps, decks, rails }
}
