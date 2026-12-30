// src/projects/tactics-strategy/render/gltfRuntime.ts
// Cached GLTFLoader, SkeletonUtils cloning, per-instance material tinting, and AnimationMixer driver.

import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { computeFitTransform, matchGltfClipName, type GltfModelSpec } from './gltfSpec.ts'
import type { UnitAnimState } from './unitRigMath.ts'

export interface CachedGltfAsset {
  readonly scene: THREE.Object3D
  readonly animations: readonly THREE.AnimationClip[]
}

export interface InstantiatedGltf {
  readonly root: THREE.Group
  readonly model: THREE.Object3D
  readonly pickMeshes: readonly THREE.Mesh[]
  readonly materials: readonly THREE.MeshStandardMaterial[]
  readonly hasClips: boolean
  readonly updateClip: (dt: number, slot: UnitAnimState) => boolean
  readonly applyVisualState: (acted: boolean, hitFlash: number, dead: boolean) => void
  readonly dispose: () => void
}

const WHITE_COLOR = new THREE.Color('#ffffff')
const ACTED_COLOR = new THREE.Color('#6b7280')
const DEAD_COLOR = new THREE.Color('#64748b')
const FLASH_COLOR = new THREE.Color('#fff7ed')

const cache = new Map<string, Promise<CachedGltfAsset>>()

export function loadGltfCached(url: string): Promise<CachedGltfAsset> {
  const existing = cache.get(url)
  if (existing) return existing
  const promise = import('three/examples/jsm/loaders/GLTFLoader.js').then(
    ({ GLTFLoader }) =>
      new Promise<CachedGltfAsset>((resolve, reject) => {
        new GLTFLoader().load(
          url,
          (gltf) => resolve({ scene: gltf.scene, animations: gltf.animations }),
          undefined,
          (err) => {
            cache.delete(url)
            reject(err)
          },
        )
      }),
  )
  cache.set(url, promise)
  return promise
}

export function clearGltfCache(): void {
  cache.clear()
}

export function instantiateGltfModel(
  asset: CachedGltfAsset,
  spec: GltfModelSpec,
  defaultHeight: number,
  name: string,
): InstantiatedGltf {
  const model = cloneSkinned(asset.scene)
  const pickMeshes: THREE.Mesh[] = []
  const clonedMaterials: THREE.Material[] = []
  const stdMats: THREE.MeshStandardMaterial[] = []
  const originals: Array<{ mat: THREE.MeshStandardMaterial; color: THREE.Color; emissive: THREE.Color; emissiveIntensity: number }> = []

  model.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    obj.castShadow = true
    obj.receiveShadow = true
    pickMeshes.push(obj)
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    const nextMats = mats.map((m) => {
      if (!(m instanceof THREE.Material)) return m
      const c = m.clone()
      clonedMaterials.push(c)
      if (c instanceof THREE.MeshStandardMaterial) {
        stdMats.push(c)
        originals.push({ mat: c, color: c.color.clone(), emissive: c.emissive.clone(), emissiveIntensity: c.emissiveIntensity })
      }
      return c
    })
    obj.material = Array.isArray(obj.material) ? nextMats : (nextMats[0] ?? obj.material)
  })

  model.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(model)
  const size = new THREE.Vector3()
  box.getSize(size)
  const fit = computeFitTransform(
    Number.isFinite(box.min.y) ? box.min.y : 0,
    size.y,
    spec.targetHeight ?? defaultHeight,
    spec.offsetY ?? 0,
    spec.yawOffsetDeg ?? 0,
  )

  const fitGroup = new THREE.Group()
  fitGroup.name = 'gltf-fit'
  fitGroup.scale.setScalar(fit.scale)
  fitGroup.position.y = fit.posY
  fitGroup.rotation.y = fit.yawRad
  fitGroup.add(model)

  const root = new THREE.Group()
  root.name = name
  root.add(fitGroup)

  const mixer = asset.animations.length > 0 ? new THREE.AnimationMixer(model) : null
  const actions = new Map<UnitAnimState, THREE.AnimationAction>()
  if (mixer) {
    const names = asset.animations.map((c) => c.name)
    const slots: readonly UnitAnimState[] = ['idle', 'move', 'attack', 'hit', 'dead']
    for (const slot of slots) {
      const matched = matchGltfClipName(names, slot, spec.clips?.[slot])
      const clip = matched ? asset.animations.find((c) => c.name === matched) : undefined
      if (!clip) continue
      const action = mixer.clipAction(clip)
      if (slot === 'dead' || slot === 'attack' || slot === 'hit') {
        action.setLoop(THREE.LoopOnce, 1)
        action.clampWhenFinished = slot === 'dead'
      } else {
        action.setLoop(THREE.LoopRepeat, Infinity)
      }
      actions.set(slot, action)
    }
  }

  let currentSlot: UnitAnimState | null = null
  const scratch = new THREE.Color()

  return {
    root,
    model,
    pickMeshes,
    materials: stdMats,
    hasClips: actions.size > 0,
    updateClip: (dt, slot) => {
      if (!mixer || actions.size === 0) return false
      const targetAction = actions.get(slot) ?? actions.get('idle')
      if (!targetAction) return false
      if (currentSlot !== slot) {
        const prev = currentSlot ? actions.get(currentSlot) : undefined
        targetAction.reset().fadeIn(0.14).play()
        if (prev && prev !== targetAction) prev.fadeOut(0.14)
        currentSlot = slot
      }
      mixer.update(dt)
      return true
    },
    applyVisualState: (acted, hitFlash, dead) => {
      const flash = Math.max(0, Math.min(1, hitFlash))
      for (const o of originals) {
        if (dead) scratch.copy(o.color).lerp(DEAD_COLOR, 0.58)
        else if (acted) scratch.copy(o.color).lerp(ACTED_COLOR, 0.48)
        else scratch.copy(o.color)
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
    },
    dispose: () => {
      if (mixer) mixer.stopAllAction()
      for (const m of clonedMaterials) m.dispose()
    },
  }
}
