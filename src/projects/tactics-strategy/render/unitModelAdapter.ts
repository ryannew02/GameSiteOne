// src/projects/tactics-strategy/render/unitModelAdapter.ts
// Swappable model adapter hook so any (unitType, team) can replace its procedural rig with a .glb/.gltf model.

import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import type { UnitTypeId } from '../game/types.ts'
import { buildProceduralUnitRig, type UnitRigHandles } from './proceduralRigBuilder.ts'
import type { TeamColor } from './unitRigMath.ts'

export type UnitModelKey = `${TeamColor}:${UnitTypeId}` | UnitTypeId
export type UnitModelFactory = (unitType: UnitTypeId, team: TeamColor) => UnitRigHandles

const customFactories = new Map<UnitModelKey, UnitModelFactory>()
const customGltfUrls = new Map<UnitModelKey, string>()

/** Registers a custom synchronous rig factory for a unit type (or specific team:unitType). */
export function registerUnitModelFactory(key: UnitModelKey, factory: UnitModelFactory): void {
  customFactories.set(key, factory)
}

/** Registers a .glb/.gltf model URL to swap in seamlessly over the procedural placeholder rig. */
export function registerGltfUnitModel(key: UnitModelKey, url: string): void {
  customGltfUrls.set(key, url)
}

function wrapGltfSceneAsRig(scene: THREE.Object3D, fallback: UnitRigHandles): UnitRigHandles {
  const root = new THREE.Group()
  root.name = `gltf-${fallback.root.name}`
  const hips = scene.getObjectByName('hips') instanceof THREE.Group ? (scene.getObjectByName('hips') as THREE.Group) : new THREE.Group()
  const pickMeshes: THREE.Mesh[] = []
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true
      obj.receiveShadow = true
      pickMeshes.push(obj)
    }
  })
  if (hips.parent !== root && hips !== scene) {
    root.add(scene)
  } else {
    root.add(scene)
  }
  const getGroup = (name: string) => {
    const found = scene.getObjectByName(name)
    return found instanceof THREE.Group ? found : new THREE.Group()
  }
  const materials: THREE.MeshStandardMaterial[] = []
  for (const m of pickMeshes) {
    if (m.material instanceof THREE.MeshStandardMaterial) materials.push(m.material)
  }
  return {
    root,
    hips,
    torso: getGroup('torso'),
    head: getGroup('head'),
    leftArm: getGroup('leftArm'),
    rightArm: getGroup('rightArm'),
    leftLeg: getGroup('leftLeg'),
    rightLeg: getGroup('rightLeg'),
    mountLegs: [],
    pickMeshes,
    headBarY: fallback.headBarY,
    baseHipsY: hips.position.y,
    baseTorsoY: getGroup('torso').position.y,
    materials,
    applyVisualState: (_acted, _hitFlash, _dead) => {},
    dispose: () => {
      for (const m of pickMeshes) {
        m.geometry.dispose()
      }
      for (const mat of materials) mat.dispose()
    },
  }
}

/**
 * Adapter hook returning the active UnitRigHandles for a unit.
 * Uses any registered custom factory or .glb/.gltf URL if present; otherwise falls back to the procedural chibi rig.
 */
export function useUnitModelAdapter(unitType: UnitTypeId, team: TeamColor): UnitRigHandles {
  const teamKey: UnitModelKey = `${team}:${unitType}`
  const customFactory = customFactories.get(teamKey) ?? customFactories.get(unitType)
  const gltfUrl = customGltfUrls.get(teamKey) ?? customGltfUrls.get(unitType)

  const procedural = useMemo(() => {
    return customFactory ? customFactory(unitType, team) : buildProceduralUnitRig(unitType, team)
  }, [unitType, team, customFactory])

  const [gltfRig, setGltfRig] = useState<UnitRigHandles | null>(null)

  useEffect(() => {
    if (!gltfUrl) return undefined
    let active = true
    let loaded: UnitRigHandles | null = null
    void import('three/examples/jsm/loaders/GLTFLoader.js')
      .then(({ GLTFLoader }) => {
        const loader = new GLTFLoader()
        loader.load(gltfUrl, (gltf) => {
          if (!active) return
          loaded = wrapGltfSceneAsRig(gltf.scene, procedural)
          setGltfRig(loaded)
        })
      })
      .catch(() => {
        // Silently keep procedural fallback if a custom GLTF fails to load
      })
    return () => {
      active = false
      if (loaded) loaded.dispose()
      setGltfRig(null)
    }
  }, [gltfUrl, procedural])

  useEffect(() => () => procedural.dispose(), [procedural])

  return gltfUrl && gltfRig ? gltfRig : procedural
}
