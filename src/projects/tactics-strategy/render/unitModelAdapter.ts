// src/projects/tactics-strategy/render/unitModelAdapter.ts
// Swappable .glb/.gltf unit model adapter using cached GLTFLoader, SkeletonUtils cloning, auto-fit, and AnimationMixer.

import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import type { UnitTypeId } from '../game/types.ts'
import { instantiateGltfModel, loadGltfCached } from './gltfRuntime.ts'
import { normalizeGltfInput, type GltfModelInput, type GltfModelSpec } from './gltfSpec.ts'
import { buildProceduralUnitRig, type UnitRigHandles } from './proceduralRigBuilder.ts'
import type { TeamColor, UnitAnimState } from './unitRigMath.ts'
import './modelManifest.ts'

export type UnitModelKey = `${TeamColor}:${UnitTypeId}` | UnitTypeId
export type UnitModelFactory = (unitType: UnitTypeId, team: TeamColor) => UnitRigHandles

const customFactories = new Map<UnitModelKey, UnitModelFactory>()
const customGltfSpecs = new Map<UnitModelKey, GltfModelSpec>()

const DEFAULT_UNIT_HEIGHT: Readonly<Record<UnitTypeId, number>> = {
  infantry: 1.06,
  archer: 1.04,
  heavy: 1.12,
  healer: 1.08,
  cavalry: 1.34,
}

/** Registers a custom synchronous rig factory for a unit type (or specific team:unitType). */
export function registerUnitModelFactory(key: UnitModelKey, factory: UnitModelFactory): void {
  customFactories.set(key, factory)
}

/** Registers a .glb/.gltf model URL or full GltfModelSpec to swap over the procedural placeholder rig. */
export function registerGltfUnitModel(key: UnitModelKey, input: GltfModelInput): void {
  customGltfSpecs.set(key, normalizeGltfInput(input))
}

export function clearGltfUnitRegistry(): void {
  customGltfSpecs.clear()
  customFactories.clear()
}

/**
 * Adapter hook returning the active UnitRigHandles for a unit.
 * Uses any registered custom factory or .glb/.gltf spec if present; otherwise falls back to the procedural chibi rig.
 */
export function useUnitModelAdapter(unitType: UnitTypeId, team: TeamColor): UnitRigHandles {
  const teamKey: UnitModelKey = `${team}:${unitType}`
  const customFactory = customFactories.get(teamKey) ?? customFactories.get(unitType)
  const spec = customGltfSpecs.get(teamKey) ?? customGltfSpecs.get(unitType)

  const procedural = useMemo(() => {
    return customFactory ? customFactory(unitType, team) : buildProceduralUnitRig(unitType, team)
  }, [unitType, team, customFactory])

  const [gltfRig, setGltfRig] = useState<UnitRigHandles | null>(null)

  useEffect(() => {
    if (!spec) return undefined
    let active = true
    let cleanup: (() => void) | null = null
    const defaultH = DEFAULT_UNIT_HEIGHT[unitType]

    void loadGltfCached(spec.url)
      .then((asset) => {
        if (!active) return
        const inst = instantiateGltfModel(asset, spec, defaultH, `gltf-${team}-${unitType}`)
        cleanup = inst.dispose
        const getGroup = (name: string) => {
          const found = inst.model.getObjectByName(name)
          return found instanceof THREE.Group ? found : new THREE.Group()
        }
        const hips = getGroup('hips')
        const torso = getGroup('torso')
        setGltfRig({
          root: inst.root,
          hips,
          torso,
          head: getGroup('head'),
          leftArm: getGroup('leftArm'),
          rightArm: getGroup('rightArm'),
          leftLeg: getGroup('leftLeg'),
          rightLeg: getGroup('rightLeg'),
          mountLegs: [],
          pickMeshes: inst.pickMeshes,
          headBarY: (spec.targetHeight ?? defaultH) + 0.18,
          baseHipsY: hips.position.y,
          baseTorsoY: torso.position.y,
          materials: inst.materials,
          updateClip: inst.hasClips ? (dt: number, slot: UnitAnimState) => inst.updateClip(dt, slot) : undefined,
          applyVisualState: inst.applyVisualState,
          dispose: inst.dispose,
        })
      })
      .catch(() => {
        // Keep procedural fallback if a custom GLB fails to load
      })
    return () => {
      active = false
      if (cleanup) cleanup()
      setGltfRig(null)
    }
  }, [spec, unitType, team])

  useEffect(() => () => procedural.dispose(), [procedural])

  return spec && gltfRig ? gltfRig : procedural
}
