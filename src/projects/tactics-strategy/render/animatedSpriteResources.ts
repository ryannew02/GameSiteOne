// src/projects/tactics-strategy/render/animatedSpriteResources.ts
// Resource factory, target lookup, and clip state resolver for sprite-sheet animated units.

import * as THREE from 'three'
import type { TsSnapshot } from '../game/types.ts'
import { tileToWorldXZ } from './dioramaMath.ts'
import { getSpriteFrameUV, sampleClipFrame, type SpriteFrameSample, type SpriteSheetDef } from './spriteSheetDefs.ts'

export interface AnimatedSpriteResources {
  readonly spriteTex: THREE.Texture
  readonly dustTex: THREE.Texture
  readonly planeGeo: THREE.PlaneGeometry
  readonly spriteMat: THREE.MeshBasicMaterial
  readonly flashMat: THREE.MeshBasicMaterial
  readonly dustMat: THREE.MeshBasicMaterial
  readonly dispose: () => void
}

export function createAnimatedSpriteResources(
  sheetDef: SpriteSheetDef,
  planeW: number,
  planeH: number,
): AnimatedSpriteResources {
  const loader = new THREE.TextureLoader()
  const dustTexRef: { current: THREE.Texture | null } = { current: null }

  const spriteTex = loader.load(sheetDef.url, () => {
    if (dustTexRef.current) dustTexRef.current.needsUpdate = true
  })
  spriteTex.magFilter = THREE.NearestFilter
  spriteTex.minFilter = THREE.NearestFilter
  spriteTex.generateMipmaps = false
  spriteTex.colorSpace = THREE.SRGBColorSpace
  spriteTex.wrapS = THREE.ClampToEdgeWrapping
  spriteTex.wrapT = THREE.ClampToEdgeWrapping
  const initUv = getSpriteFrameUV(0, sheetDef.idle.row, sheetDef.cols, sheetDef.rows)
  spriteTex.repeat.set(initUv.repeatX, initUv.repeatY)
  spriteTex.offset.set(initUv.offsetX, initUv.offsetY)

  const dustTex = spriteTex.clone()
  dustTexRef.current = dustTex
  if (sheetDef.dust) {
    const dUv = getSpriteFrameUV(0, sheetDef.dust.row, sheetDef.cols, sheetDef.rows)
    dustTex.repeat.set(dUv.repeatX, dUv.repeatY)
    dustTex.offset.set(dUv.offsetX, dUv.offsetY)
  }

  const planeGeo = new THREE.PlaneGeometry(planeW, planeH)
  const spriteMat = new THREE.MeshBasicMaterial({ map: spriteTex, alphaTest: 0.5, side: THREE.DoubleSide, color: '#ffffff' })
  const flashMat = new THREE.MeshBasicMaterial({ map: spriteTex, alphaTest: 0.5, side: THREE.DoubleSide, color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  const dustMat = new THREE.MeshBasicMaterial({ map: dustTex, alphaTest: 0.2, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthWrite: false })

  return {
    spriteTex, dustTex, planeGeo, spriteMat, flashMat, dustMat,
    dispose: () => {
      dustTexRef.current = null
      spriteTex.dispose(); dustTex.dispose(); planeGeo.dispose()
      spriteMat.dispose(); flashMat.dispose(); dustMat.dispose()
    },
  }
}

export function findAttackTargetXZ(snap: TsSnapshot, attackerId: number): { x: number; z: number } | null {
  const me = snap.units.find((u) => u.id === attackerId && u.hp > 0)
  if (!me) return null
  const target =
    snap.units.find((u) => u.id === snap.hoveredEnemyId && u.hp > 0) ??
    snap.units.find((u) => u.faction === 'enemy' && u.hp > 0 && u.col === snap.cursor.col && u.row === snap.cursor.row) ??
    snap.units.find((u) => u.faction === 'enemy' && u.hp > 0 && Math.abs(u.col - me.col) + Math.abs(u.row - me.row) === 1)
  return target ? tileToWorldXZ(target.col, target.row, snap.map) : null
}

export interface SpriteAnimClocks {
  idle: number
  walk: number
  attack: number | null
  death: number
  deathDone: boolean
  deadIdle: number
}

export interface SpriteFrameDecision {
  readonly frame: SpriteFrameSample
  readonly isAttacking: boolean
  readonly lungeX: number
  readonly showDust: boolean
  readonly dustClock: number
}

export function advanceSpriteAnim(
  clocks: SpriteAnimClocks,
  sheetDef: SpriteSheetDef,
  dt: number,
  dead: boolean,
  movingDist: number,
  selected: boolean,
  acted: boolean,
  facing: 1 | -1,
): SpriteFrameDecision {
  if (dead && sheetDef.death) {
    if (!clocks.deathDone) {
      clocks.death += dt
      const frame = sampleClipFrame(sheetDef.death, clocks.death)
      if (frame.done) clocks.deathDone = true
      return { frame, isAttacking: false, lungeX: 0, showDust: frame.col >= 5 && frame.col <= 6, dustClock: clocks.death }
    }
    if (sheetDef.deadIdle) {
      clocks.deadIdle += dt
      return { frame: sampleClipFrame(sheetDef.deadIdle, clocks.deadIdle), isAttacking: false, lungeX: 0, showDust: false, dustClock: 0 }
    }
    return { frame: sampleClipFrame(sheetDef.death, 99), isAttacking: false, lungeX: 0, showDust: false, dustClock: 0 }
  }
  if (clocks.attack !== null) {
    clocks.attack += dt
    const frame = sampleClipFrame(sheetDef.attack, clocks.attack)
    if (!frame.done) {
      const atkDur = sheetDef.attack.frames / sheetDef.attack.fps
      const lungeX = Math.sin(Math.min(1, clocks.attack / atkDur) * Math.PI) * 0.22 * facing
      return { frame, isAttacking: true, lungeX, showDust: frame.col >= 2 && frame.col <= 5, dustClock: clocks.attack }
    }
    clocks.attack = null
  }
  if (movingDist > 0.03) {
    clocks.walk += dt
    return { frame: sampleClipFrame(sheetDef.walk, clocks.walk), isAttacking: false, lungeX: 0, showDust: true, dustClock: clocks.walk }
  }
  clocks.idle += dt * (selected ? 1.24 : acted ? 0.56 : 1)
  return { frame: sampleClipFrame(sheetDef.idle, clocks.idle), isAttacking: false, lungeX: 0, showDust: false, dustClock: clocks.walk }
}
