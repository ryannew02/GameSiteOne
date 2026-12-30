// src/projects/tower-defense/render/tdModelAdapter.ts
// Swappable .glb/.gltf model adapter hooks so procedural TD towers and enemies can be replaced later.

import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import type { EnemyTypeId, TowerTypeId } from '../game/types.ts'
import { buildTdEnemyRig, type TdEnemyRigHandles } from './tdEnemyRigBuilder.ts'
import { buildTdTowerRig, type TdTowerRigHandles } from './tdTowerRigBuilder.ts'

const towerGltfUrls = new Map<TowerTypeId, string>()
const enemyGltfUrls = new Map<EnemyTypeId, string>()

export function registerTdTowerGltf(typeId: TowerTypeId, url: string): void {
  towerGltfUrls.set(typeId, url)
}

export function registerTdEnemyGltf(typeId: EnemyTypeId, url: string): void {
  enemyGltfUrls.set(typeId, url)
}

export function useTdTowerRig(typeId: TowerTypeId, level: number): TdTowerRigHandles {
  const procedural = useMemo(() => buildTdTowerRig(typeId, level), [typeId, level])
  const [custom, setCustom] = useState<TdTowerRigHandles | null>(null)
  const url = towerGltfUrls.get(typeId)

  useEffect(() => {
    if (!url) return undefined
    let active = true
    let loaded: TdTowerRigHandles | null = null
    void import('three/examples/jsm/loaders/GLTFLoader.js')
      .then(({ GLTFLoader }) => {
        new GLTFLoader().load(url, (gltf) => {
          if (!active) return
          const root = new THREE.Group()
          root.add(gltf.scene)
          gltf.scene.traverse((o) => {
            if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true }
          })
          const turretObj = gltf.scene.getObjectByName('turret')
          const barrelObj = gltf.scene.getObjectByName('barrel')
          loaded = {
            root,
            turret: turretObj instanceof THREE.Group ? turretObj : new THREE.Group(),
            barrel: barrelObj instanceof THREE.Group ? barrelObj : null,
            crystal: null,
            ring: null,
            dispose: () => {
              gltf.scene.traverse((o) => {
                if (o instanceof THREE.Mesh) {
                  o.geometry.dispose()
                  if (o.material instanceof THREE.Material) o.material.dispose()
                }
              })
            },
          }
          setCustom(loaded)
        })
      })
      .catch(() => {})
    return () => {
      active = false
      if (loaded) loaded.dispose()
      setCustom(null)
    }
  }, [url])

  useEffect(() => () => procedural.dispose(), [procedural])
  return url && custom ? custom : procedural
}

export function useTdEnemyRig(typeId: EnemyTypeId): TdEnemyRigHandles {
  const procedural = useMemo(() => buildTdEnemyRig(typeId), [typeId])
  const [custom, setCustom] = useState<TdEnemyRigHandles | null>(null)
  const url = enemyGltfUrls.get(typeId)

  useEffect(() => {
    if (!url) return undefined
    let active = true
    let loaded: TdEnemyRigHandles | null = null
    void import('three/examples/jsm/loaders/GLTFLoader.js')
      .then(({ GLTFLoader }) => {
        new GLTFLoader().load(url, (gltf) => {
          if (!active) return
          const root = new THREE.Group()
          root.add(gltf.scene)
          const mats: THREE.MeshStandardMaterial[] = []
          gltf.scene.traverse((o) => {
            if (o instanceof THREE.Mesh) {
              o.castShadow = true
              o.receiveShadow = true
              if (o.material instanceof THREE.MeshStandardMaterial) mats.push(o.material)
            }
          })
          const grp = (name: string) => {
            const found = gltf.scene.getObjectByName(name)
            return found instanceof THREE.Group ? found : new THREE.Group()
          }
          loaded = {
            root,
            hips: grp('hips'),
            torso: grp('torso'),
            head: grp('head'),
            leftArm: grp('leftArm'),
            rightArm: grp('rightArm'),
            leftLeg: grp('leftLeg'),
            rightLeg: grp('rightLeg'),
            headBarY: procedural.headBarY,
            baseHipsY: procedural.baseHipsY,
            applySlowTint: () => {},
            dispose: () => {
              gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
              for (const m of mats) m.dispose()
            },
          }
          setCustom(loaded)
        })
      })
      .catch(() => {})
    return () => {
      active = false
      if (loaded) loaded.dispose()
      setCustom(null)
    }
  }, [url, procedural])

  useEffect(() => () => procedural.dispose(), [procedural])
  return url && custom ? custom : procedural
}
