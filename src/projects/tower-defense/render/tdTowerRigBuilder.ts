// src/projects/tower-defense/render/tdTowerRigBuilder.ts
// Modern architectural low-poly 3D tower rigs with visual Level 1/2/3 upgrade tiers.

import * as THREE from 'three'
import type { TowerTypeId } from '../game/types.ts'
import type { TdClipSlot } from './gltfSpec.ts'

export interface TdTowerRigHandles {
  readonly root: THREE.Group
  readonly turret: THREE.Group
  readonly barrel: THREE.Group | null
  readonly crystal: THREE.Mesh | null
  readonly ring: THREE.Group | null
  readonly updateClip?: (dt: number, slot: TdClipSlot) => boolean
  readonly dispose: () => void
}

function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: readonly [number, number, number],
  rot?: readonly [number, number, number],
  geos?: THREE.BufferGeometry[],
): THREE.Mesh {
  if (geos) geos.push(geo)
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(pos[0], pos[1], pos[2])
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

export function buildTdTowerRig(typeId: TowerTypeId, level: number): TdTowerRigHandles {
  const geos: THREE.BufferGeometry[] = []
  const mats: THREE.MeshStandardMaterial[] = []
  const mkMat = (color: string, roughness = 0.52, metalness = 0.14, emissive?: string, ei = 0) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
      emissiveIntensity: ei,
    })
    mats.push(m)
    return m
  }

  const stone = mkMat('#f8fafc', 0.65, 0.05)
  const slate = mkMat('#334155', 0.45, 0.35)
  const gold = mkMat('#f59e0b', 0.3, 0.68)
  const wood = mkMat('#a47148', 0.82, 0.04)

  const root = new THREE.Group()
  root.name = `tower-${typeId}-lv${level}`

  const baseScale = 1 + (level - 1) * 0.07
  addPart(root, new THREE.CylinderGeometry(0.36 * baseScale, 0.42 * baseScale, 0.18, 8), stone, [0, 0.09, 0], undefined, geos)
  if (level >= 2) {
    addPart(root, new THREE.CylinderGeometry(0.39 * baseScale, 0.39 * baseScale, 0.05, 8), gold, [0, 0.19, 0], undefined, geos)
  }

  const turret = new THREE.Group()
  turret.name = 'turret'
  let barrel: THREE.Group | null = null
  let crystal: THREE.Mesh | null = null
  let ring: THREE.Group | null = null

  if (typeId === 'arrow') {
    const amber = mkMat('#eab308', 0.42, 0.22)
    const bodyH = 0.34 + (level - 1) * 0.12
    addPart(root, new THREE.CylinderGeometry(0.24, 0.3, bodyH, 8), stone, [0, 0.18 + bodyH / 2, 0], undefined, geos)
    addPart(root, new THREE.CylinderGeometry(0.28, 0.25, 0.08, 8), amber, [0, 0.18 + bodyH + 0.02, 0], undefined, geos)
    turret.position.set(0, 0.18 + bodyH + 0.12, 0)
    barrel = new THREE.Group()
    barrel.name = 'barrel'
    // Ballista frame + bow arms facing +Z
    addPart(barrel, new THREE.BoxGeometry(0.14, 0.1, 0.46), wood, [0, 0, 0.06], undefined, geos)
    addPart(barrel, new THREE.BoxGeometry(0.54 + (level - 1) * 0.08, 0.06, 0.08), amber, [0, 0.01, 0.22], undefined, geos)
    addPart(barrel, new THREE.ConeGeometry(0.05, 0.18, 6), gold, [0, 0.05, 0.34], [Math.PI / 2, 0, 0], geos)
    turret.add(barrel)
  } else if (typeId === 'cannon') {
    const coral = mkMat('#ea580c', 0.44, 0.2)
    const h = 0.26 + (level - 1) * 0.08
    addPart(root, new THREE.BoxGeometry(0.54, h, 0.54), stone, [0, 0.18 + h / 2, 0], undefined, geos)
    addPart(root, new THREE.BoxGeometry(0.58, 0.07, 0.58), coral, [0, 0.18 + h + 0.02, 0], undefined, geos)
    turret.position.set(0, 0.18 + h + 0.16, 0)
    addPart(turret, new THREE.CylinderGeometry(0.2, 0.24, 0.2, 10), coral, [0, -0.02, 0], undefined, geos)
    barrel = new THREE.Group()
    barrel.name = 'barrel'
    addPart(barrel, new THREE.CylinderGeometry(0.095 + (level - 1) * 0.015, 0.125, 0.48, 10), slate, [0, 0.02, 0.22], [Math.PI / 2, 0, 0], geos)
    addPart(barrel, new THREE.CylinderGeometry(0.115 + (level - 1) * 0.015, 0.115 + (level - 1) * 0.015, 0.06, 10), gold, [0, 0.02, 0.44], [Math.PI / 2, 0, 0], geos)
    if (level >= 3) {
      addPart(barrel, new THREE.BoxGeometry(0.08, 0.08, 0.26), gold, [-0.15, 0.02, 0.12], undefined, geos)
      addPart(barrel, new THREE.BoxGeometry(0.08, 0.08, 0.26), gold, [0.15, 0.02, 0.12], undefined, geos)
    }
    turret.add(barrel)
  } else if (typeId === 'frost') {
    const cyan = mkMat('#0ea5e9', 0.26, 0.2, '#38bdf8', 0.55)
    const ice = mkMat('#bae6fd', 0.22, 0.1, '#7dd3fc', 0.35)
    const h = 0.28 + (level - 1) * 0.1
    addPart(root, new THREE.CylinderGeometry(0.22, 0.32, h, 6), stone, [0, 0.18 + h / 2, 0], undefined, geos)
    turret.position.set(0, 0.18 + h + 0.34, 0)
    crystal = addPart(turret, new THREE.OctahedronGeometry(0.19 + (level - 1) * 0.03, 0), cyan, [0, 0, 0], undefined, geos)
    ring = new THREE.Group()
    addPart(ring, new THREE.TorusGeometry(0.29, 0.03, 6, 18), ice, [0, -0.02, 0], [Math.PI / 2, 0, 0], geos)
    if (level >= 2) {
      addPart(ring, new THREE.TorusGeometry(0.24, 0.025, 6, 14), gold, [0, 0.08, 0], [Math.PI / 3, 0.5, 0], geos)
    }
    turret.add(ring)
  } else {
    // Modern Prism Laser Obelisk
    const violet = mkMat('#9333ea', 0.3, 0.35, '#c084fc', 0.72)
    const h = 0.44 + (level - 1) * 0.14
    addPart(root, new THREE.BoxGeometry(0.14, h, 0.3), stone, [-0.14, 0.18 + h / 2, 0], [0, 0, -0.1], geos)
    addPart(root, new THREE.BoxGeometry(0.14, h, 0.3), stone, [0.14, 0.18 + h / 2, 0], [0, 0, 0.1], geos)
    addPart(root, new THREE.CylinderGeometry(0.16, 0.22, h * 0.6, 6), slate, [0, 0.18 + h * 0.3, 0], undefined, geos)
    turret.position.set(0, 0.18 + h + 0.1, 0)
    barrel = new THREE.Group()
    barrel.name = 'barrel'
    addPart(barrel, new THREE.CylinderGeometry(0.14, 0.18, 0.18, 8), slate, [0, 0, 0.06], [Math.PI / 2, 0, 0], geos)
    crystal = addPart(barrel, new THREE.SphereGeometry(0.11 + (level - 1) * 0.02, 10, 8), violet, [0, 0, 0.2], undefined, geos)
    if (level >= 3) {
      addPart(barrel, new THREE.TorusGeometry(0.18, 0.028, 6, 16), gold, [0, 0, 0.12], undefined, geos)
    }
    turret.add(barrel)
  }

  root.add(turret)

  return {
    root,
    turret,
    barrel,
    crystal,
    ring,
    dispose: () => {
      for (const g of geos) g.dispose()
      for (const m of mats) m.dispose()
    },
  }
}
