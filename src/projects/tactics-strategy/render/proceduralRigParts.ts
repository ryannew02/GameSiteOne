// src/projects/tactics-strategy/render/proceduralRigParts.ts
// Shared materials, palettes, and primitive builders for articulated chibi 3D unit rigs.

import * as THREE from 'three'
import type { TeamColor } from './unitRigMath.ts'

export interface RigPalette {
  readonly primary: string
  readonly secondary: string
  readonly trim: string
  readonly dark: string
  readonly skin: string
  readonly metal: string
  readonly wood: string
  readonly cloak: string
  readonly horseCoat: string
  readonly potion: string
}

export const TEAM_PALETTES: Readonly<Record<TeamColor, RigPalette>> = {
  blue: {
    primary: '#2c5ea8',
    secondary: '#6a97cf',
    trim: '#e6b84c',
    dark: '#1f2937',
    skin: '#f0c8a0',
    metal: '#aeb9c7',
    wood: '#784c2a',
    cloak: '#1d4078',
    horseCoat: '#d6cfc4',
    potion: '#34d399',
  },
  red: {
    primary: '#a83430',
    secondary: '#d16b5f',
    trim: '#d89b4a',
    dark: '#252026',
    skin: '#e8bc96',
    metal: '#8e96a3',
    wood: '#593720',
    cloak: '#6f1d1d',
    horseCoat: '#4a352c',
    potion: '#f59e0b',
  },
}

export interface RigMaterialBag {
  readonly primary: THREE.MeshStandardMaterial
  readonly secondary: THREE.MeshStandardMaterial
  readonly trim: THREE.MeshStandardMaterial
  readonly dark: THREE.MeshStandardMaterial
  readonly skin: THREE.MeshStandardMaterial
  readonly metal: THREE.MeshStandardMaterial
  readonly wood: THREE.MeshStandardMaterial
  readonly cloak: THREE.MeshStandardMaterial
  readonly horse: THREE.MeshStandardMaterial
  readonly glow: THREE.MeshStandardMaterial
  readonly all: THREE.MeshStandardMaterial[]
  readonly geometries: THREE.BufferGeometry[]
  readonly trackGeo: <T extends THREE.BufferGeometry>(g: T) => T
  readonly dispose: () => void
}

function makeStd(color: string, roughness = 0.62, metalness = 0.14): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

export function createRigMaterials(team: TeamColor): RigMaterialBag {
  const p = TEAM_PALETTES[team]
  const primary = makeStd(p.primary, 0.48, 0.25)
  const secondary = makeStd(p.secondary, 0.56, 0.15)
  const trim = makeStd(p.trim, 0.36, 0.68)
  const dark = makeStd(p.dark, 0.72, 0.2)
  const skin = makeStd(p.skin, 0.76, 0.02)
  const metal = makeStd(p.metal, 0.32, 0.78)
  const wood = makeStd(p.wood, 0.85, 0.04)
  const cloak = makeStd(p.cloak, 0.82, 0.04)
  const horse = makeStd(p.horseCoat, 0.78, 0.05)
  const glow = new THREE.MeshStandardMaterial({
    color: p.potion,
    emissive: p.potion,
    emissiveIntensity: 0.75,
    roughness: 0.24,
    metalness: 0.1,
  })
  const all = [primary, secondary, trim, dark, skin, metal, wood, cloak, horse, glow]
  const geometries: THREE.BufferGeometry[] = []
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g)
    return g
  }
  return {
    primary,
    secondary,
    trim,
    dark,
    skin,
    metal,
    wood,
    cloak,
    horse,
    glow,
    all,
    geometries,
    trackGeo,
    dispose: () => {
      for (const g of geometries) g.dispose()
      for (const m of all) m.dispose()
    },
  }
}

export function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  pos: readonly [number, number, number],
  rot?: readonly [number, number, number],
  name?: string,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(pos[0], pos[1], pos[2])
  if (rot) mesh.rotation.set(rot[0], rot[1], rot[2])
  mesh.castShadow = true
  mesh.receiveShadow = true
  if (name) mesh.name = name
  parent.add(mesh)
  return mesh
}

export function buildMountLegs(
  mount: THREE.Group,
  bag: RigMaterialBag,
): THREE.Group[] {
  const legs: THREE.Group[] = []
  const legGeo = bag.trackGeo(new THREE.BoxGeometry(0.11, 0.28, 0.11))
  const hoofGeo = bag.trackGeo(new THREE.BoxGeometry(0.12, 0.06, 0.13))
  const offsets: readonly (readonly [number, number, number])[] = [
    [-0.14, 0.3, 0.24],
    [0.14, 0.3, 0.24],
    [-0.14, 0.3, -0.24],
    [0.14, 0.3, -0.24],
  ]
  for (let i = 0; i < offsets.length; i++) {
    const o = offsets[i]!
    const pivot = new THREE.Group()
    pivot.position.set(o[0], o[1], o[2])
    addMesh(pivot, legGeo, bag.horse, [0, -0.14, 0])
    addMesh(pivot, hoofGeo, bag.dark, [0, -0.27, 0.01])
    mount.add(pivot)
    legs.push(pivot)
  }
  return legs
}
