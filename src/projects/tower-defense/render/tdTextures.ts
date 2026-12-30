// src/projects/tower-defense/render/tdTextures.ts
// Procedural matte painted canvas textures for the light, modern architectural TD diorama.

import * as THREE from 'three'

export interface TdTextureSet {
  readonly meadowTop: THREE.CanvasTexture
  readonly meadowSide: THREE.CanvasTexture
  readonly pathTop: THREE.CanvasTexture
  readonly pathSide: THREE.CanvasTexture
  readonly skirtTop: THREE.CanvasTexture
  readonly dispose: () => void
}

function makeTex(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.needsUpdate = true
  return tex
}

function makeMeadowTop(): THREE.CanvasTexture {
  const s = 64
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#a9ce92'
  ctx.fillRect(0, 0, s, s)
  // Soft architectural bevel frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'
  ctx.lineWidth = 3
  ctx.strokeRect(2, 2, s - 4, s - 4)
  ctx.strokeStyle = 'rgba(72, 108, 62, 0.14)'
  ctx.lineWidth = 2
  ctx.strokeRect(0.5, 0.5, s - 1, s - 1)
  // Gentle botanical speckles
  for (let i = 0; i < 18; i++) {
    const x = ((i * 23 + 7) % (s - 10)) + 5
    const y = ((i * 37 + 11) % (s - 10)) + 5
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220, 240, 198, 0.35)' : 'rgba(122, 165, 102, 0.24)'
    ctx.fillRect(x, y, 3, 3)
  }
  return makeTex(c)
}

function makeMeadowSide(): THREE.CanvasTexture {
  const s = 64
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#d9ccb9'
  ctx.fillRect(0, 0, s, s)
  // Soft sage turf cap overhang
  ctx.fillStyle = '#97be80'
  ctx.fillRect(0, 0, s, 11)
  ctx.fillStyle = '#86ab6f'
  ctx.fillRect(0, 11, s, 3)
  // Warm limestone / clay strata
  ctx.fillStyle = '#cbbba5'
  ctx.fillRect(0, 28, s, 12)
  ctx.fillStyle = '#b9a790'
  ctx.fillRect(0, 48, s, 16)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'
  ctx.fillRect(0, 14, s, 2)
  return makeTex(c)
}

function makePathTop(): THREE.CanvasTexture {
  const s = 64
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#ece5d8'
  ctx.fillRect(0, 0, s, s)
  // Clean inset stone paver
  ctx.fillStyle = '#f3eee4'
  ctx.fillRect(4, 4, s - 8, s - 8)
  ctx.strokeStyle = 'rgba(160, 148, 132, 0.26)'
  ctx.lineWidth = 2
  ctx.strokeRect(4, 4, s - 8, s - 8)
  ctx.fillStyle = 'rgba(180, 168, 152, 0.22)'
  ctx.fillRect(s / 2 - 1, 10, 2, s - 20)
  ctx.fillRect(10, s / 2 - 1, s - 20, 2)
  return makeTex(c)
}

function makePathSide(): THREE.CanvasTexture {
  const s = 64
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#cfc6b8'
  ctx.fillRect(0, 0, s, s)
  ctx.fillStyle = '#ded7ca'
  ctx.fillRect(0, 0, s, 10)
  ctx.fillStyle = '#b5ab9c'
  ctx.fillRect(0, 36, s, 28)
  return makeTex(c)
}

function makeSkirtTop(): THREE.CanvasTexture {
  const s = 64
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#bdd6ad'
  ctx.fillRect(0, 0, s, s)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)'
  ctx.lineWidth = 2
  ctx.strokeRect(2, 2, s - 4, s - 4)
  return makeTex(c)
}

export function createTdTextures(): TdTextureSet {
  const meadowTop = makeMeadowTop()
  const meadowSide = makeMeadowSide()
  const pathTop = makePathTop()
  const pathSide = makePathSide()
  const skirtTop = makeSkirtTop()
  return {
    meadowTop,
    meadowSide,
    pathTop,
    pathSide,
    skirtTop,
    dispose: () => {
      meadowTop.dispose()
      meadowSide.dispose()
      pathTop.dispose()
      pathSide.dispose()
      skirtTop.dispose()
    },
  }
}
