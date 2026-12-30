// src/projects/tower-defense/render/gltfRuntime.ts
// Cached GLTFLoader, SkeletonUtils cloning, per-instance material tinting, and AnimationMixer driver.

import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { computeFitTransform, matchGltfClipName, type TdClipSlot, type TdGltfModelSpec } from './gltfSpec.ts'

export interface CachedGltfAsset {
  readonly scene: THREE.Object3D
  readonly animations: readonly THREE.AnimationClip[]
}

export interface InstantiatedGltf {
  readonly root: THREE.Group
  readonly model: THREE.Object3D
  readonly hasClips: boolean
  readonly updateClip: (dt: number, slot: TdClipSlot) => boolean
  readonly applyTint: (tintColor: THREE.Color | null, amount: number, emissiveBoost?: number) => void
  readonly dispose: () => void
}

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
  spec: TdGltfModelSpec,
  defaultHeight: number,
): InstantiatedGltf {
  const model = cloneSkinned(asset.scene)
  const clonedMaterials: THREE.Material[] = []
  const originals: Array<{ mat: THREE.MeshStandardMaterial; color: THREE.Color }> = []

  model.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    obj.castShadow = true
    obj.receiveShadow = true
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    const nextMats = mats.map((m) => {
      if (!(m instanceof THREE.Material)) return m
      const c = m.clone()
      clonedMaterials.push(c)
      if (c instanceof THREE.MeshStandardMaterial) {
        originals.push({ mat: c, color: c.color.clone() })
      }
      return c
    })
    obj.material = Array.isArray(obj.material) ? nextMats : (nextMats[0] ?? obj.material)
  })

  // Auto-scale and auto-ground box.min.y flush onto y = 0 inside fitGroup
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
  root.add(fitGroup)

  const hasClips = asset.animations.length > 0
  const mixer = hasClips ? new THREE.AnimationMixer(model) : null
  const actions = new Map<TdClipSlot, THREE.AnimationAction>()
  if (mixer) {
    const names = asset.animations.map((c) => c.name)
    const slots: readonly TdClipSlot[] = ['idle', 'move', 'attack', 'dead']
    for (const slot of slots) {
      const matched = matchGltfClipName(names, slot, spec.clips?.[slot])
      const clip = matched ? asset.animations.find((c) => c.name === matched) : undefined
      if (!clip) continue
      const action = mixer.clipAction(clip)
      if (slot === 'dead' || slot === 'attack') {
        action.setLoop(THREE.LoopOnce, 1)
        action.clampWhenFinished = slot === 'dead'
      } else {
        action.setLoop(THREE.LoopRepeat, Infinity)
      }
      actions.set(slot, action)
    }
  }

  let currentSlot: TdClipSlot | null = null
  const scratch = new THREE.Color()

  return {
    root,
    model,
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
    applyTint: (tintColor, amount) => {
      for (const o of originals) {
        scratch.copy(o.color)
        if (tintColor && amount > 0) scratch.lerp(tintColor, amount)
        o.mat.color.copy(scratch)
      }
    },
    dispose: () => {
      if (mixer) mixer.stopAllAction()
      for (const m of clonedMaterials) m.dispose()
    },
  }
}
