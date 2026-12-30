// src/projects/tactics-strategy/render/unitAlphaMask.ts
// Lazy 64x64 alpha bitmask cache so sprite raycasts ignore transparent margins around chibi units.

import type * as THREE from 'three'

const MASK_SIZE = 64
const ALPHA_THRESHOLD = 128

const maskCache = new WeakMap<THREE.Texture, Uint8Array>()

function buildMaskFromImage(image: unknown): Uint8Array | null {
  if (typeof document === 'undefined' || !image) return null
  const isLoadedImg =
    typeof HTMLImageElement !== 'undefined' &&
    image instanceof HTMLImageElement &&
    image.complete &&
    image.naturalWidth > 0
  const isCanvas = typeof HTMLCanvasElement !== 'undefined' && image instanceof HTMLCanvasElement
  if (!isLoadedImg && !isCanvas) return null

  try {
    const canvas = document.createElement('canvas')
    canvas.width = MASK_SIZE
    canvas.height = MASK_SIZE
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.clearRect(0, 0, MASK_SIZE, MASK_SIZE)
    ctx.drawImage(image as CanvasImageSource, 0, 0, MASK_SIZE, MASK_SIZE)
    const { data } = ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE)
    const mask = new Uint8Array(MASK_SIZE * MASK_SIZE)
    for (let i = 0; i < mask.length; i++) {
      mask[i] = (data[i * 4 + 3] ?? 0) >= ALPHA_THRESHOLD ? 1 : 0
    }
    return mask
  } catch {
    return null
  }
}

function getAlphaMask(texture: THREE.Texture): Uint8Array | null {
  const cached = maskCache.get(texture)
  if (cached) return cached
  const built = buildMaskFromImage(texture.image)
  if (built) maskCache.set(texture, built)
  return built
}

/**
 * Returns true if the ray hit an opaque pixel of the unit billboard texture.
 * Note: Three.js PlaneGeometry UVs stay in raw texture space even when scale.x = -1 flips the mesh.
 */
export function isSpriteHitOpaque(
  texture: THREE.Texture | undefined,
  uv: { x: number; y: number } | undefined,
): boolean {
  if (!uv) return false
  const u = Math.max(0, Math.min(0.999, uv.x))
  const v = Math.max(0, Math.min(0.999, uv.y))
  if (!texture) return false

  const mask = getAlphaMask(texture)
  if (!mask) {
    // Fallback while PNG decodes or in headless environments: tight central torso box.
    return u >= 0.24 && u <= 0.76 && v >= 0.06 && v <= 0.84
  }

  const px = Math.floor(u * MASK_SIZE)
  const py = Math.floor((1 - v) * MASK_SIZE)
  return mask[py * MASK_SIZE + px] === 1
}
