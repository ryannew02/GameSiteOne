// src/projects/tower-defense/render/tdEnemyRigBuilder.ts
// Articulated world-space 3D enemy rigs (root -> hips -> torso -> head, arms, legs) with modern silhouettes.

import * as THREE from 'three'
import type { EnemyTypeId } from '../game/types.ts'
import type { TdClipSlot } from './gltfSpec.ts'
import type { TdEnemyPose } from './tdRigMath.ts'

export interface TdEnemyRigHandles {
  readonly root: THREE.Group
  readonly hips: THREE.Group
  readonly torso: THREE.Group
  readonly head: THREE.Group
  readonly leftArm: THREE.Group
  readonly rightArm: THREE.Group
  readonly leftLeg: THREE.Group
  readonly rightLeg: THREE.Group
  readonly headBarY: number
  readonly baseHipsY: number
  readonly updateClip?: (dt: number, slot: TdClipSlot) => boolean
  readonly applySlowTint: (slowed: boolean, dead: boolean) => void
  readonly dispose: () => void
}

const FROST_COLOR = new THREE.Color('#7dd3fc')
const DEAD_COLOR = new THREE.Color('#94a3b8')

const ENEMY_PALETTES: Readonly<Record<EnemyTypeId, { body: string; accent: string; dark: string; scale: number }>> = {
  scout: { body: '#f59e0b', accent: '#fef3c7', dark: '#334155', scale: 0.78 },
  soldier: { body: '#e11d48', accent: '#ffe4e6', dark: '#1e293b', scale: 0.94 },
  tank: { body: '#475569', accent: '#fb923c', dark: '#1e293b', scale: 1.18 },
  boss: { body: '#9f1239', accent: '#facc15', dark: '#0f172a', scale: 1.48 },
}

export function buildTdEnemyRig(typeId: EnemyTypeId): TdEnemyRigHandles {
  const pal = ENEMY_PALETTES[typeId]
  const geos: THREE.BufferGeometry[] = []
  const mats: THREE.MeshStandardMaterial[] = []
  const mkMat = (color: string, roughness = 0.5, metalness = 0.16, emissive?: string) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
      emissiveIntensity: emissive ? 0.65 : 0,
    })
    mats.push(m)
    return m
  }
  const bodyMat = mkMat(pal.body, 0.45, 0.2)
  const accentMat = mkMat(pal.accent, 0.4, 0.35)
  const darkMat = mkMat(pal.dark, 0.68, 0.28)
  const coreMat = mkMat(pal.accent, 0.22, 0.1, typeId === 'boss' ? '#fb7185' : undefined)

  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: readonly [number, number, number], rot?: readonly [number, number, number]) => {
    geos.push(geo)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(pos[0], pos[1], pos[2])
    if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
    mesh.castShadow = true
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }

  const root = new THREE.Group()
  root.name = `enemy-${typeId}`
  root.scale.setScalar(pal.scale)

  const hips = new THREE.Group()
  hips.name = 'hips'
  const baseHipsY = 0.22
  hips.position.set(0, baseHipsY, 0)
  root.add(hips)

  const leftLeg = new THREE.Group()
  leftLeg.name = 'leftLeg'
  leftLeg.position.set(-0.085, 0, 0)
  const rightLeg = new THREE.Group()
  rightLeg.name = 'rightLeg'
  rightLeg.position.set(0.085, 0, 0)
  const legW = typeId === 'tank' ? 0.12 : 0.09
  add(leftLeg, new THREE.BoxGeometry(legW, 0.18, legW), darkMat, [0, -0.09, 0])
  add(leftLeg, new THREE.BoxGeometry(legW + 0.02, 0.06, legW + 0.05), bodyMat, [0, -0.19, 0.02])
  add(rightLeg, new THREE.BoxGeometry(legW, 0.18, legW), darkMat, [0, -0.09, 0])
  add(rightLeg, new THREE.BoxGeometry(legW + 0.02, 0.06, legW + 0.05), bodyMat, [0, -0.19, 0.02])
  hips.add(leftLeg, rightLeg)

  const torso = new THREE.Group()
  torso.name = 'torso'
  torso.position.set(0, 0.12, 0)
  hips.add(torso)

  const chestW = typeId === 'tank' ? 0.36 : typeId === 'boss' ? 0.34 : 0.26
  const chestH = typeId === 'tank' ? 0.22 : 0.26
  const chestD = typeId === 'tank' ? 0.3 : 0.2
  add(torso, new THREE.BoxGeometry(chestW, chestH, chestD), bodyMat, [0, 0.1, 0])
  add(torso, new THREE.BoxGeometry(chestW * 0.45, chestH * 0.5, 0.04), coreMat, [0, 0.1, chestD / 2 + 0.01])
  // Back pack / fin (-Z) so sides & backs read cleanly when orbiting camera
  if (typeId === 'scout') {
    add(torso, new THREE.BoxGeometry(0.06, 0.2, 0.16), accentMat, [0, 0.16, -0.16], [-0.45, 0, 0])
  } else if (typeId === 'boss') {
    add(torso, new THREE.BoxGeometry(0.32, 0.34, 0.05), darkMat, [0, 0.02, -0.14], [0.22, 0, 0])
  } else {
    add(torso, new THREE.BoxGeometry(chestW * 0.7, chestH * 0.72, 0.09), darkMat, [0, 0.1, -(chestD / 2 + 0.04)])
  }

  const head = new THREE.Group()
  head.name = 'head'
  head.position.set(0, chestH + 0.03, 0)
  torso.add(head)
  add(head, new THREE.BoxGeometry(0.22, 0.2, 0.22), typeId === 'tank' ? darkMat : bodyMat, [0, 0.06, 0])
  // Forward visor (+Z)
  add(head, new THREE.BoxGeometry(0.18, 0.055, 0.04), typeId === 'boss' ? coreMat : darkMat, [0, 0.06, 0.115])
  if (typeId === 'boss') {
    add(head, new THREE.ConeGeometry(0.05, 0.18, 5), accentMat, [-0.11, 0.21, 0], [0, 0, 0.32])
    add(head, new THREE.ConeGeometry(0.05, 0.18, 5), accentMat, [0.11, 0.21, 0], [0, 0, -0.32])
    add(head, new THREE.BoxGeometry(0.26, 0.06, 0.26), accentMat, [0, 0.16, 0])
  } else if (typeId === 'scout') {
    add(head, new THREE.ConeGeometry(0.07, 0.16, 5), accentMat, [0, 0.2, -0.05], [-0.4, 0, 0])
  }

  const leftArm = new THREE.Group()
  leftArm.name = 'leftArm'
  leftArm.position.set(-(chestW / 2 + 0.055), 0.17, 0)
  const rightArm = new THREE.Group()
  rightArm.name = 'rightArm'
  rightArm.position.set(chestW / 2 + 0.055, 0.17, 0)
  const armGeo = typeId === 'tank' ? [0.11, 0.2, 0.18] : [0.085, 0.19, 0.085]
  add(leftArm, new THREE.BoxGeometry(armGeo[0], armGeo[1], armGeo[2]), typeId === 'tank' ? accentMat : darkMat, [0, -0.06, 0])
  add(rightArm, new THREE.BoxGeometry(armGeo[0], armGeo[1], armGeo[2]), typeId === 'tank' ? accentMat : darkMat, [0, -0.06, 0])
  torso.add(leftArm, rightArm)

  const originals = mats.map((m) => ({ mat: m, color: m.color.clone() }))
  const scratch = new THREE.Color()

  return {
    root,
    hips,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    headBarY: (0.86) * pal.scale,
    baseHipsY,
    applySlowTint: (slowed, dead) => {
      for (const o of originals) {
        scratch.copy(o.color)
        if (dead) scratch.lerp(DEAD_COLOR, 0.65)
        else if (slowed) scratch.lerp(FROST_COLOR, 0.58)
        o.mat.color.copy(scratch)
      }
    },
    dispose: () => {
      for (const g of geos) g.dispose()
      for (const m of mats) m.dispose()
    },
  }
}

export function applyTdEnemyPose(rig: TdEnemyRigHandles, pose: TdEnemyPose): void {
  rig.hips.position.y = rig.baseHipsY + pose.bodyY
  rig.hips.rotation.set(pose.hipsRotX, 0, pose.hipsRotZ)
  rig.torso.rotation.x = pose.torsoRotX
  rig.leftArm.rotation.x = pose.leftArmRotX
  rig.rightArm.rotation.x = pose.rightArmRotX
  rig.leftLeg.rotation.x = pose.leftLegRotX
  rig.rightLeg.rotation.x = pose.rightLegRotX
}
