// src/projects/tower-defense/render/tdModelAdapter.ts
// Swappable .glb/.gltf model adapter hooks using cached GLTFLoader, SkeletonUtils cloning, auto-fit, and AnimationMixer.

import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import type { EnemyTypeId, TowerTypeId } from '../game/types.ts'
import { buildTdEnemyRig, type TdEnemyRigHandles } from './tdEnemyRigBuilder.ts'
import { instantiateGltfModel, loadGltfCached } from './gltfRuntime.ts'
import { normalizeGltfInput, type TdClipSlot, type TdGltfModelInput, type TdGltfModelSpec } from './gltfSpec.ts'
import { buildTdTowerRig, type TdTowerRigHandles } from './tdTowerRigBuilder.ts'
import './modelManifest.ts'

export type TdTowerModelKey = TowerTypeId | `${TowerTypeId}:${1 | 2 | 3}`

const towerSpecs = new Map<TdTowerModelKey, TdGltfModelSpec>()
const enemySpecs = new Map<EnemyTypeId, TdGltfModelSpec>()

const DEFAULT_TOWER_HEIGHT: Readonly<Record<TowerTypeId, number>> = {
  arrow: 0.92,
  cannon: 0.78,
  frost: 1.05,
  laser: 1.12,
}

const DEFAULT_ENEMY_HEIGHT: Readonly<Record<EnemyTypeId, number>> = {
  scout: 0.62,
  soldier: 0.76,
  tank: 0.92,
  boss: 1.18,
}

const FROST_TINT = new THREE.Color('#7dd3fc')
const DEAD_TINT = new THREE.Color('#94a3b8')

/** Registers a .glb/.gltf model URL or full spec for a tower type (or level override like 'arrow:3'). */
export function registerTdTowerGltf(key: TdTowerModelKey, input: TdGltfModelInput): void {
  towerSpecs.set(key, normalizeGltfInput(input))
}

/** Registers a .glb/.gltf model URL or full spec for an enemy type. */
export function registerTdEnemyGltf(typeId: EnemyTypeId, input: TdGltfModelInput): void {
  enemySpecs.set(typeId, normalizeGltfInput(input))
}

export function clearTdGltfRegistry(): void {
  towerSpecs.clear()
  enemySpecs.clear()
}

export function useTdTowerRig(typeId: TowerTypeId, level: number): TdTowerRigHandles {
  const procedural = useMemo(() => buildTdTowerRig(typeId, level), [typeId, level])
  const [custom, setCustom] = useState<TdTowerRigHandles | null>(null)
  const levelKey = `${typeId}:${Math.max(1, Math.min(3, level))}` as TdTowerModelKey
  const spec = towerSpecs.get(levelKey) ?? towerSpecs.get(typeId)
  const hasPerLevel = towerSpecs.has(levelKey)

  useEffect(() => {
    if (!spec) return undefined
    let active = true
    let cleanup: (() => void) | null = null
    const targetHeight = spec.targetHeight ?? DEFAULT_TOWER_HEIGHT[typeId] * (hasPerLevel ? 1 : 1 + (level - 1) * 0.08)

    void loadGltfCached(spec.url)
      .then((asset) => {
        if (!active) return
        const inst = instantiateGltfModel(asset, { ...spec, targetHeight }, targetHeight)
        cleanup = inst.dispose
        const turretObj = inst.model.getObjectByName('turret')
        const barrelObj = inst.model.getObjectByName('barrel')
        const crystalObj = inst.model.getObjectByName('crystal')
        const ringObj = inst.model.getObjectByName('ring')
        setCustom({
          root: inst.root,
          turret: turretObj instanceof THREE.Group ? turretObj : new THREE.Group(),
          barrel: barrelObj instanceof THREE.Group ? barrelObj : null,
          crystal: crystalObj instanceof THREE.Mesh ? crystalObj : null,
          ring: ringObj instanceof THREE.Group ? ringObj : null,
          updateClip: inst.hasClips ? (dt: number, slot: TdClipSlot) => inst.updateClip(dt, slot) : undefined,
          dispose: inst.dispose,
        })
      })
      .catch(() => {
        // Keep procedural fallback if custom GLB fails to load
      })
    return () => {
      active = false
      if (cleanup) cleanup()
      setCustom(null)
    }
  }, [spec, typeId, level, hasPerLevel])

  useEffect(() => () => procedural.dispose(), [procedural])
  return spec && custom ? custom : procedural
}

export function useTdEnemyRig(typeId: EnemyTypeId): TdEnemyRigHandles {
  const procedural = useMemo(() => buildTdEnemyRig(typeId), [typeId])
  const [custom, setCustom] = useState<TdEnemyRigHandles | null>(null)
  const spec = enemySpecs.get(typeId)

  useEffect(() => {
    if (!spec) return undefined
    let active = true
    let cleanup: (() => void) | null = null
    const defaultH = DEFAULT_ENEMY_HEIGHT[typeId]

    void loadGltfCached(spec.url)
      .then((asset) => {
        if (!active) return
        const inst = instantiateGltfModel(asset, spec, defaultH)
        cleanup = inst.dispose
        const grp = (name: string) => {
          const found = inst.model.getObjectByName(name)
          return found instanceof THREE.Group ? found : new THREE.Group()
        }
        setCustom({
          root: inst.root,
          hips: grp('hips'),
          torso: grp('torso'),
          head: grp('head'),
          leftArm: grp('leftArm'),
          rightArm: grp('rightArm'),
          leftLeg: grp('leftLeg'),
          rightLeg: grp('rightLeg'),
          headBarY: (spec.targetHeight ?? defaultH) + 0.16,
          baseHipsY: grp('hips').position.y,
          updateClip: inst.hasClips ? (dt: number, slot: TdClipSlot) => inst.updateClip(dt, slot) : undefined,
          applySlowTint: (slowed, dead) => {
            if (dead) inst.applyTint(DEAD_TINT, 0.65)
            else if (slowed) inst.applyTint(FROST_TINT, 0.58)
            else inst.applyTint(null, 0)
          },
          dispose: inst.dispose,
        })
      })
      .catch(() => {
        // Keep procedural fallback if custom GLB fails to load
      })
    return () => {
      active = false
      if (cleanup) cleanup()
      setCustom(null)
    }
  }, [spec, typeId])

  useEffect(() => () => procedural.dispose(), [procedural])
  return spec && custom ? custom : procedural
}
