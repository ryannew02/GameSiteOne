// src/projects/tactics-strategy/render/proceduralRigBuilder.ts
// Assembles articulated chibi 3D rigs: root -> hips -> torso -> head, leftArm, rightArm, leftLeg, rightLeg.

import * as THREE from 'three'
import type { UnitTypeId } from '../game/types.ts'
import { addMesh, createRigMaterials, type RigMaterialBag } from './proceduralRigParts.ts'
import { attachBackAndShoulders, attachCavalryMount, attachHeadgear, attachWeapons } from './proceduralRigWeapons.ts'
import type { RigPose, TeamColor, UnitAnimState } from './unitRigMath.ts'

export interface UnitRigHandles {
  readonly root: THREE.Group
  readonly hips: THREE.Group
  readonly torso: THREE.Group
  readonly head: THREE.Group
  readonly leftArm: THREE.Group
  readonly rightArm: THREE.Group
  readonly leftLeg: THREE.Group
  readonly rightLeg: THREE.Group
  readonly mountLegs: readonly THREE.Group[]
  readonly pickMeshes: readonly THREE.Mesh[]
  readonly headBarY: number
  readonly baseHipsY: number
  readonly baseTorsoY: number
  readonly materials: readonly THREE.MeshStandardMaterial[]
  readonly updateClip?: (dt: number, slot: UnitAnimState) => boolean
  readonly dispose: () => void
  readonly applyVisualState: (acted: boolean, hitFlash: number, dead: boolean) => void
}

const WHITE_COLOR = new THREE.Color('#ffffff')
const ACTED_COLOR = new THREE.Color('#6b7280')
const DEAD_COLOR = new THREE.Color('#64748b')
const FLASH_COLOR = new THREE.Color('#fff7ed')

function attachBaseMaterialsTracker(bag: RigMaterialBag) {
  const originals = bag.all.map((m) => ({
    mat: m,
    color: m.color.clone(),
    emissive: m.emissive.clone(),
    emissiveIntensity: m.emissiveIntensity,
  }))
  const scratch = new THREE.Color()
  return (acted: boolean, hitFlash: number, dead: boolean) => {
    const flash = Math.max(0, Math.min(1, hitFlash))
    for (const o of originals) {
      if (dead) {
        scratch.copy(o.color).lerp(DEAD_COLOR, 0.58)
      } else if (acted) {
        scratch.copy(o.color).lerp(ACTED_COLOR, 0.48)
      } else {
        scratch.copy(o.color)
      }
      if (flash > 0 && !dead) scratch.lerp(WHITE_COLOR, flash * 0.55)
      o.mat.color.copy(scratch)
      if (flash > 0 && !dead) {
        o.mat.emissive.copy(FLASH_COLOR)
        o.mat.emissiveIntensity = o.emissiveIntensity + flash * 1.1
      } else {
        o.mat.emissive.copy(o.emissive)
        o.mat.emissiveIntensity = dead ? o.emissiveIntensity * 0.2 : o.emissiveIntensity
      }
    }
  }
}

export function buildProceduralUnitRig(unitType: UnitTypeId, team: TeamColor): UnitRigHandles {
  const bag = createRigMaterials(team)
  const { trackGeo, primary, secondary, trim, dark, skin, metal, cloak } = bag
  const isMounted = unitType === 'cavalry'
  const isHeavy = unitType === 'heavy'
  const chestW = isHeavy ? 0.36 : 0.29
  const chestD = isHeavy ? 0.27 : 0.22
  const chestH = isHeavy ? 0.32 : 0.29

  const root = new THREE.Group()
  root.name = `rig-${team}-${unitType}`

  const hips = new THREE.Group()
  hips.name = 'hips'
  const baseHipsY = isMounted ? 0 : 0.28
  hips.position.set(0, baseHipsY, 0)
  root.add(hips)

  let mountLegs: THREE.Group[] = []
  if (isMounted) {
    mountLegs = attachCavalryMount(hips, bag).mountLegs
  } else {
    addMesh(hips, trackGeo(new THREE.BoxGeometry(chestW * 0.96, 0.11, chestD * 0.96)), dark, [0, 0.03, 0], undefined, 'belt')
    addMesh(hips, trackGeo(new THREE.BoxGeometry(0.08, 0.07, 0.04)), trim, [0, 0.03, chestD * 0.48 + 0.01])
  }

  const leftLeg = new THREE.Group()
  leftLeg.name = 'leftLeg'
  const rightLeg = new THREE.Group()
  rightLeg.name = 'rightLeg'
  if (isMounted) {
    leftLeg.position.set(-0.2, 0.56, -0.02)
    rightLeg.position.set(0.2, 0.56, -0.02)
  } else {
    leftLeg.position.set(-0.085, 0, 0)
    rightLeg.position.set(0.085, 0, 0)
  }
  const legGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.22, 0.11))
  const bootGeo = trackGeo(new THREE.BoxGeometry(0.125, 0.07, 0.155))
  const legMat = isHeavy || unitType === 'infantry' || isMounted ? metal : secondary
  addMesh(leftLeg, legGeo, legMat, [0, -0.11, 0])
  addMesh(leftLeg, bootGeo, dark, [0, -0.245, 0.02])
  addMesh(rightLeg, legGeo, legMat, [0, -0.11, 0])
  addMesh(rightLeg, bootGeo, dark, [0, -0.245, 0.02])
  hips.add(leftLeg, rightLeg)

  const torso = new THREE.Group()
  torso.name = 'torso'
  const baseTorsoY = isMounted ? 0.66 : 0.15
  torso.position.set(0, baseTorsoY, isMounted ? -0.02 : 0)
  hips.add(torso)

  addMesh(torso, trackGeo(new THREE.BoxGeometry(chestW, chestH, chestD)), unitType === 'archer' || unitType === 'healer' ? secondary : primary, [0, 0.08, 0], undefined, 'chest')
  // Front tabard / tunic strip on +Z
  addMesh(torso, trackGeo(new THREE.BoxGeometry(0.12, chestH * 0.9, 0.03)), unitType === 'healer' ? cloak : trim, [0, 0.05, chestD * 0.5 + 0.008], undefined, 'tabard')
  attachBackAndShoulders(torso, unitType, bag)

  const head = new THREE.Group()
  head.name = 'head'
  head.position.set(0, 0.28, 0)
  torso.add(head)
  addMesh(head, trackGeo(new THREE.BoxGeometry(0.27, 0.24, 0.26)), skin, [0, 0.05, 0], undefined, 'face')
  if (unitType === 'archer' || unitType === 'healer') {
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.045, 0.05, 0.03)), dark, [-0.06, 0.04, 0.135], undefined, 'eye-l')
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.045, 0.05, 0.03)), dark, [0.06, 0.04, 0.135], undefined, 'eye-r')
  }
  attachHeadgear(head, unitType, bag)

  const leftArm = new THREE.Group()
  leftArm.name = 'leftArm'
  leftArm.position.set(-(chestW / 2 + 0.065), 0.15, 0)
  const rightArm = new THREE.Group()
  rightArm.name = 'rightArm'
  rightArm.position.set(chestW / 2 + 0.065, 0.15, 0)
  const armGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.2, 0.1))
  const handGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.08, 0.095))
  const sleeveMat = unitType === 'archer' || unitType === 'healer' ? primary : metal
  addMesh(leftArm, armGeo, sleeveMat, [0, -0.07, 0])
  addMesh(leftArm, handGeo, skin, [0, -0.18, 0.02])
  addMesh(rightArm, armGeo, sleeveMat, [0, -0.07, 0])
  addMesh(rightArm, handGeo, skin, [0, -0.18, 0.02])
  attachWeapons(leftArm, rightArm, unitType, bag)
  torso.add(leftArm, rightArm)

  const pickMeshes: THREE.Mesh[] = []
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) pickMeshes.push(obj)
  })

  return {
    root,
    hips,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    mountLegs,
    pickMeshes,
    headBarY: isMounted ? 1.56 : 1.24,
    baseHipsY,
    baseTorsoY,
    materials: bag.all,
    dispose: bag.dispose,
    applyVisualState: attachBaseMaterialsTracker(bag),
  }
}

export function applyRigPose(rig: UnitRigHandles, pose: RigPose): void {
  rig.hips.position.y = rig.baseHipsY + pose.hipsY
  rig.hips.rotation.set(pose.hipsRotX, 0, pose.hipsRotZ)
  rig.torso.position.y = rig.baseTorsoY + pose.torsoY
  rig.torso.rotation.set(pose.torsoRotX, pose.torsoRotY, 0)
  rig.head.rotation.set(pose.headRotX, pose.headRotY, 0)
  rig.leftArm.rotation.set(pose.leftArmRotX, 0, pose.leftArmRotZ)
  rig.rightArm.rotation.set(pose.rightArmRotX, 0, pose.rightArmRotZ)
  rig.leftLeg.rotation.x = pose.leftLegRotX
  rig.rightLeg.rotation.x = pose.rightLegRotX
  for (let i = 0; i < rig.mountLegs.length; i++) {
    const leg = rig.mountLegs[i]
    if (!leg) continue
    // Diagonal equine trot gait: FL + BR vs FR + BL
    const sign = i === 0 || i === 3 ? 1 : -1
    leg.rotation.x = pose.mountStride * sign
  }
}
