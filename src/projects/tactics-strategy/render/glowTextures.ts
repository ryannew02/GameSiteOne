// src/projects/tactics-strategy/render/glowTextures.ts
// Soft procedural radial glow textures for additive torch & selection halos (no extra packages).

import * as THREE from 'three'

export function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerRgba: string,
): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
  grad.addColorStop(0, innerColor)
  grad.addColorStop(0.32, midColor)
  grad.addColorStop(0.7, outerRgba)
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
