// src/projects/tactics-strategy/render/spriteArt.ts
// Generates crisp 16x16 NearestFilter CanvasTextures and HUD portrait data URLs.

import * as THREE from 'three'
import type { Faction, UnitTypeId } from '../game/types.ts'
import { UNIT_PATTERNS } from './spritePatterns.ts'

const SHARED_PALETTE: Readonly<Record<string, string>> = {
  O: '#1c1816',
  M: '#adb4be',
  m: '#616773',
  S: '#dfb089',
  s: '#b5825d',
  W: '#7a5132',
  w: '#4a2f1c',
  G: '#c9a043',
  H: '#dfd5be',
}

const FACTION_PALETTE: Readonly<Record<Faction, Readonly<Record<string, string>>>> = {
  player: {
    T: '#3b6ea5',
    L: '#5b8ec2',
    D: '#274b73',
    P: '#7ea4c4',
  },
  enemy: {
    T: '#b8433e',
    L: '#d46960',
    D: '#7d2926',
    P: '#c97b42',
  },
}

export function spriteKey(typeId: UnitTypeId, faction: Faction): string {
  return `${faction}-${typeId}`
}

export function drawUnitSpriteCanvas(typeId: UnitTypeId, faction: Faction): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 16
  const ctx = canvas.getContext('2d')!
  const rows = UNIT_PATTERNS[typeId]
  const fPal = FACTION_PALETTE[faction]

  for (let y = 0; y < rows.length; y++) {
    const line = rows[y]
    if (!line) continue
    for (let x = 0; x < line.length; x++) {
      const ch = line[x]
      if (!ch || ch === '.') continue
      const color = fPal[ch] ?? SHARED_PALETTE[ch]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return canvas
}

const portraitCache = new Map<string, string>()

export function getUnitPortraitDataUrl(typeId: UnitTypeId, faction: Faction): string {
  const key = spriteKey(typeId, faction)
  const cached = portraitCache.get(key)
  if (cached) return cached
  if (typeof document === 'undefined') return ''
  const url = drawUnitSpriteCanvas(typeId, faction).toDataURL('image/png')
  portraitCache.set(key, url)
  return url
}

export interface UnitTextureSet {
  readonly textures: Readonly<Record<string, THREE.CanvasTexture>>
  dispose: () => void
}

const ALL_TYPES: readonly UnitTypeId[] = ['infantry', 'archer', 'cavalry', 'heavy', 'healer']
const ALL_FACTIONS: readonly Faction[] = ['player', 'enemy']

export function createUnitTextureSet(): UnitTextureSet {
  const textures: Record<string, THREE.CanvasTexture> = {}
  for (const faction of ALL_FACTIONS) {
    for (const typeId of ALL_TYPES) {
      const canvas = drawUnitSpriteCanvas(typeId, faction)
      const tex = new THREE.CanvasTexture(canvas)
      tex.magFilter = THREE.NearestFilter
      tex.minFilter = THREE.NearestFilter
      tex.generateMipmaps = false
      tex.colorSpace = THREE.SRGBColorSpace
      tex.needsUpdate = true
      textures[spriteKey(typeId, faction)] = tex
    }
  }
  return {
    textures,
    dispose: () => {
      Object.values(textures).forEach((t) => t.dispose())
    },
  }
}
