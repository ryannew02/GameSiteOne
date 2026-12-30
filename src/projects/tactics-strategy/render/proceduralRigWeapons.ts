// src/projects/tactics-strategy/render/proceduralRigWeapons.ts
// Class-specific 3D headgear, shields, weapons, backpacks, and cavalry mounts for chibi rigs.

import * as THREE from 'three'
import type { UnitTypeId } from '../game/types.ts'
import { addMesh, buildMountLegs, type RigMaterialBag } from './proceduralRigParts.ts'

export interface RigGearRefs {
  mountLegs: THREE.Group[]
}

export function attachHeadgear(
  head: THREE.Group,
  unitType: UnitTypeId,
  bag: RigMaterialBag,
): void {
  const { trackGeo, primary, trim, metal, dark, cloak, wood } = bag
  if (unitType === 'infantry' || unitType === 'heavy' || unitType === 'cavalry') {
    const isHeavy = unitType === 'heavy'
    const helmH = isHeavy ? 0.24 : 0.19
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.32, helmH, 0.32)), metal, [0, 0.09, -0.01], undefined, 'helm')
    // Visor slit facing +Z so front is unmistakable
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.24, 0.055, 0.05)), dark, [0, 0.03, 0.15], undefined, 'visor')
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.06, 0.11, 0.05)), metal, [0, 0.03, 0.165], undefined, 'nasal')
    // Plume trailing back toward -Z
    const plumeH = isHeavy ? 0.16 : 0.13
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.07, plumeH, 0.24)), primary, [0, 0.24, -0.04], [-0.25, 0, 0], 'plume')
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.08, 0.08, 0.12)), trim, [0, 0.22, -0.17], [-0.6, 0, 0])
    if (isHeavy) {
      addMesh(head, trackGeo(new THREE.BoxGeometry(0.35, 0.06, 0.08)), trim, [0, 0.17, 0.14])
      addMesh(head, trackGeo(new THREE.BoxGeometry(0.06, 0.14, 0.06)), trim, [-0.18, 0.22, 0.04], [0, 0, 0.28])
      addMesh(head, trackGeo(new THREE.BoxGeometry(0.06, 0.14, 0.06)), trim, [0.18, 0.22, 0.04], [0, 0, -0.28])
    }
    return
  }

  if (unitType === 'archer') {
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.33)), cloak, [0, 0.1, -0.02], undefined, 'hood')
    addMesh(head, trackGeo(new THREE.ConeGeometry(0.2, 0.22, 5)), cloak, [0, 0.17, -0.12], [-0.95, 0, 0], 'hood-tail')
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.05, 0.12, 0.04)), trim, [0.14, 0.18, 0.02], [0.2, 0, -0.35], 'feather')
    addMesh(head, trackGeo(new THREE.BoxGeometry(0.32, 0.05, 0.28)), wood, [0, 0.07, 0.04])
    return
  }

  // Healer / Alchemist: wide-brimmed pointed hat + glowing band + goggles on front
  addMesh(head, trackGeo(new THREE.CylinderGeometry(0.26, 0.29, 0.04, 8)), primary, [0, 0.12, 0], undefined, 'brim')
  addMesh(head, trackGeo(new THREE.ConeGeometry(0.16, 0.28, 7)), primary, [0, 0.27, -0.04], [-0.24, 0, 0], 'hat-cone')
  addMesh(head, trackGeo(new THREE.CylinderGeometry(0.165, 0.17, 0.045, 7)), trim, [0, 0.15, -0.01])
  addMesh(head, trackGeo(new THREE.BoxGeometry(0.08, 0.06, 0.05)), bag.glow, [-0.07, 0.155, 0.145], undefined, 'goggle-l')
  addMesh(head, trackGeo(new THREE.BoxGeometry(0.08, 0.06, 0.05)), bag.glow, [0.07, 0.155, 0.145], undefined, 'goggle-r')
}

export function attachBackAndShoulders(
  torso: THREE.Group,
  unitType: UnitTypeId,
  bag: RigMaterialBag,
): void {
  const { trackGeo, primary, cloak, trim, wood, metal, dark } = bag
  if (unitType === 'infantry' || unitType === 'cavalry') {
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.3, 0.34, 0.04)), cloak, [0, -0.01, -0.15], [0.16, 0, 0], 'cape')
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.13, 0.11, 0.16)), metal, [-0.21, 0.13, 0])
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.13, 0.11, 0.16)), metal, [0.21, 0.13, 0])
    return
  }
  if (unitType === 'heavy') {
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.38, 0.38, 0.05)), cloak, [0, -0.02, -0.19], [0.14, 0, 0], 'heavy-cape')
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.18, 0.16, 0.22)), primary, [-0.25, 0.14, 0])
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.18, 0.16, 0.22)), primary, [0.25, 0.14, 0])
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.2, 0.04, 0.24)), trim, [-0.25, 0.22, 0])
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.2, 0.04, 0.24)), trim, [0.25, 0.22, 0])
    return
  }
  if (unitType === 'archer') {
    // Quiver + arrow fletching on back (-Z)
    addMesh(torso, trackGeo(new THREE.CylinderGeometry(0.06, 0.05, 0.3, 6)), wood, [-0.08, 0.08, -0.16], [0.2, 0, 0.42], 'quiver')
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.09, 0.08, 0.05)), trim, [-0.14, 0.23, -0.18], [0.2, 0, 0.42])
    addMesh(torso, trackGeo(new THREE.BoxGeometry(0.26, 0.3, 0.04)), cloak, [0.02, 0, -0.14], [0.15, 0, 0])
    return
  }
  // Healer / Alchemist satchel & glowing vial on back (-Z)
  addMesh(torso, trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.12)), wood, [0, -0.02, -0.16], undefined, 'satchel')
  addMesh(torso, trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 6)), bag.glow, [0.07, 0.09, -0.2], undefined, 'back-vial')
  addMesh(torso, trackGeo(new THREE.BoxGeometry(0.24, 0.04, 0.04)), dark, [0, 0.08, -0.16])
}

export function attachWeapons(
  leftArm: THREE.Group,
  rightArm: THREE.Group,
  unitType: UnitTypeId,
  bag: RigMaterialBag,
): void {
  const { trackGeo, primary, trim, metal, wood, dark, glow } = bag
  if (unitType === 'infantry' || unitType === 'cavalry') {
    // Kite shield on left arm
    addMesh(leftArm, trackGeo(new THREE.BoxGeometry(0.06, 0.32, 0.24)), primary, [-0.07, -0.1, 0.07], undefined, 'shield')
    addMesh(leftArm, trackGeo(new THREE.BoxGeometry(0.07, 0.2, 0.07)), trim, [-0.075, -0.09, 0.07])
    if (unitType === 'cavalry') {
      // Cavalry lance pointing forward (+Z)
      addMesh(rightArm, trackGeo(new THREE.CylinderGeometry(0.025, 0.04, 1.05, 6)), wood, [0.05, -0.1, 0.36], [Math.PI / 2, 0, 0], 'lance')
      addMesh(rightArm, trackGeo(new THREE.ConeGeometry(0.055, 0.28, 6)), metal, [0.05, -0.1, 0.94], [Math.PI / 2, 0, 0], 'lance-tip')
      addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.02, 0.11, 0.18)), primary, [0.05, -0.18, 0.68], undefined, 'pennant')
      return
    }
    // Broadsword on right arm pointing forward (+Z / up)
    addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.045, 0.12, 0.045)), wood, [0.02, -0.18, 0.08], [Math.PI / 3, 0, 0])
    addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.14, 0.035, 0.05)), trim, [0.02, -0.14, 0.14], [Math.PI / 3, 0, 0])
    addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.04, 0.42, 0.075)), metal, [0.02, -0.01, 0.32], [Math.PI / 3, 0, 0], 'sword')
    return
  }

  if (unitType === 'heavy') {
    // Tower shield on left arm + warhammer on right arm
    addMesh(leftArm, trackGeo(new THREE.BoxGeometry(0.08, 0.48, 0.32)), primary, [-0.1, -0.12, 0.09], undefined, 'tower-shield')
    addMesh(leftArm, trackGeo(new THREE.BoxGeometry(0.09, 0.44, 0.06)), trim, [-0.105, -0.12, 0.09])
    addMesh(rightArm, trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 6)), wood, [0.03, -0.04, 0.22], [Math.PI / 2.6, 0, 0])
    addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.15, 0.14, 0.22)), metal, [0.03, 0.08, 0.46], [Math.PI / 2.6, 0, 0], 'hammer-head')
    addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.16, 0.04, 0.23)), trim, [0.03, 0.08, 0.46], [Math.PI / 2.6, 0, 0])
    return
  }

  if (unitType === 'archer') {
    // Curved bow on left arm facing +Z
    addMesh(leftArm, trackGeo(new THREE.BoxGeometry(0.04, 0.54, 0.05)), wood, [-0.04, -0.06, 0.18], undefined, 'bow-limb')
    addMesh(leftArm, trackGeo(new THREE.BoxGeometry(0.02, 0.48, 0.015)), dark, [-0.04, -0.06, 0.08], undefined, 'bow-string')
    addMesh(rightArm, trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 4)), wood, [0.02, -0.08, 0.2], [Math.PI / 2, 0, 0], 'arrow')
    return
  }

  // Healer / Alchemist: glowing potion flask (leftArm) + crystal staff (rightArm)
  addMesh(leftArm, trackGeo(new THREE.SphereGeometry(0.075, 8, 6)), glow, [-0.02, -0.17, 0.1], undefined, 'flask')
  addMesh(leftArm, trackGeo(new THREE.CylinderGeometry(0.03, 0.04, 0.07, 6)), metal, [-0.02, -0.1, 0.1])
  addMesh(rightArm, trackGeo(new THREE.CylinderGeometry(0.025, 0.03, 0.72, 6)), wood, [0.03, 0.04, 0.14], [0.22, 0, 0], 'staff')
  addMesh(rightArm, trackGeo(new THREE.OctahedronGeometry(0.085, 0)), glow, [0.03, 0.41, 0.22], undefined, 'staff-gem')
  addMesh(rightArm, trackGeo(new THREE.BoxGeometry(0.11, 0.03, 0.11)), trim, [0.03, 0.33, 0.2], [0.22, 0, 0])
}

export function attachCavalryMount(hips: THREE.Group, bag: RigMaterialBag): RigGearRefs {
  const mount = new THREE.Group()
  mount.name = 'mount'
  const { trackGeo, horse, primary, trim, dark } = bag
  // Barrel body oriented along Z (+Z chest/head, -Z hindquarters/tail)
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.36, 0.28, 0.62)), horse, [0, 0.4, 0], undefined, 'horse-body')
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.38, 0.12, 0.34)), primary, [0, 0.44, -0.02], undefined, 'caparison')
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.39, 0.03, 0.36)), trim, [0, 0.37, -0.02])
  // Neck & head facing +Z
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.18, 0.32, 0.18)), horse, [0, 0.58, 0.29], [0.42, 0, 0], 'horse-neck')
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.16, 0.15, 0.27)), horse, [0, 0.72, 0.42], [0.25, 0, 0], 'horse-head')
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.175, 0.07, 0.18)), trim, [0, 0.76, 0.4], [0.25, 0, 0], 'chanfron')
  // Mane & tail on -Z
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.06, 0.26, 0.09)), dark, [0, 0.62, 0.2], [0.42, 0, 0], 'horse-mane')
  addMesh(mount, trackGeo(new THREE.BoxGeometry(0.09, 0.28, 0.1)), dark, [0, 0.32, -0.36], [0.45, 0, 0], 'horse-tail')
  const mountLegs = buildMountLegs(mount, bag)
  hips.add(mount)
  return { mountLegs }
}
