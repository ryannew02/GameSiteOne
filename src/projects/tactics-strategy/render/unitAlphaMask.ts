// src/projects/tactics-strategy/render/unitAlphaMask.ts
// Lazy alpha bitmask cache so sprite raycasts ignore transparent margins (supports UV sub-rects).

import type * as THREE from 'three'

const MIN_MASK_DIM = 64
const MAX_MASK_DIM = 384
const ALPHA_THRESHOLD = 128

interface AlphaMask {
  readonly width: number
  readonly height: number
  readonly bits: Uint8Array
}

const maskCache = new WeakMap<THREE.Texture, AlphaMask>()

function buildMaskFromImage(image: unknown): AlphaMask | null {
  if (typeof document === 'undefined' || !image) return null
  const isLoadedImg =
    typeof HTMLImageElement !== 'undefined' &&
    image instanceof HTMLImageElement &&
    image.complete &&
    image.naturalWidth > 0
  const isCanvas = typeof HTMLCanvasElement !== 'undefined' && image instanceof HTMLCanvasElement
  if (!isLoadedImg && !isCanvas) return null

  try {
    const src = image as HTMLImageElement | HTMLCanvasElement
    const natW = src instanceof HTMLImageElement ? src.naturalWidth : src.width
    const natH = src instanceof HTMLImageElement ? src.naturalHeight : src.height
    const scale = Math.min(1, MAX_MASK_DIM / Math.max(natW, natH))
    const width = Math.max(MIN_MASK_DIM, Math.round(natW * scale))
    const height = Math.max(MIN_MASK_DIM, Math.round(natH * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.clearRect(0, 0, width, height)
    ctx.drawImage(image as CanvasImageSource, 0, 0, width, height)
    const { data } = ctx.getImageData(0, 0, width, height)
    const bits = new Uint8Array(width * height)
    for (let i = 0; i < bits.length; i++) {
      bits[i] = (data[i * 4 + 3] ?? 0) >= ALPHA_THRESHOLD ? 1 : 0
    }
    return { width, height, bits }
  } catch {
    return null
  }
}

function getAlphaMask(texture: THREE.Texture): AlphaMask | null {
  const cached = maskCache.get(texture)
  if (cached) return cached
  const built = buildMaskFromImage(texture.image)
  if (built) maskCache.set(texture, built)
  return built
}

/**
 * Returns true if the ray hit an opaque pixel of the unit billboard texture (or active sheet cell).
 * Note: Three.js PlaneGeometry UVs stay in raw texture space even when scale.x = -1 flips the mesh.
 */
export function isSpriteHitOpaque(
  texture: THREE.Texture | undefined,
  uv: { x: number; y: number } | undefined,
): boolean {
  if (!uv) return false
  const uLocal = Math.max(0, Math.min(0.999, uv.x))
  const vLocal = Math.max(0, Math.min(0.999, uv.y))
  if (!texture) return false

  const mask = getAlphaMask(texture)
  if (!mask) {
    return uLocal >= 0.24 && uLocal <= 0.76 && vLocal >= 0.06 && vLocal <= 0.84
  }

  const u = Math.max(0, Math.min(0.999, texture.offset.x + uLocal * texture.repeat.x))
  const v = Math.max(0, Math.min(0.999, texture.offset.y + vLocal * texture.repeat.y))
  const px = Math.floor(u * mask.width)
  const py = Math.floor((1 - v) * mask.height)
  return mask.bits[py * mask.width + px] === 1
}
