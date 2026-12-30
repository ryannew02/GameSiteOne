// src/projects/tactics-strategy/render/spriteArt.ts
// Loads transparent PNG unit sprites via THREE.TextureLoader with NearestFilter & exposes HUD portrait URLs.

import * as THREE from 'three'
import alchemistUrl from '../assets/units/alchemist.png'
import archerUrl from '../assets/units/archer.png'
import cavalryEnemyUrl from '../assets/units/cavalry-enemy.png'
import cavalryUrl from '../assets/units/cavalry.png'
import clericUrl from '../assets/units/cleric.png'
import crossbowUrl from '../assets/units/crossbow.png'
import heavyEnemyUrl from '../assets/units/heavy-enemy.png'
import heavyUrl from '../assets/units/heavy.png'
import knightUrl from '../assets/units/knight.png'
import lancerUrl from '../assets/units/lancer.png'
import type { Faction, UnitTypeId } from '../game/types.ts'

export function spriteKey(typeId: UnitTypeId, faction: Faction): string {
  return `${faction}-${typeId}`
}

const SPRITE_URLS: Readonly<Record<string, string>> = {
  'player-infantry': knightUrl,
  'player-heavy': heavyUrl,
  'player-archer': crossbowUrl,
  'player-cavalry': cavalryUrl,
  'player-healer': alchemistUrl,
  'enemy-infantry': lancerUrl,
  'enemy-heavy': heavyEnemyUrl,
  'enemy-archer': archerUrl,
  'enemy-cavalry': cavalryEnemyUrl,
  'enemy-healer': clericUrl,
}

export function getUnitPortraitDataUrl(typeId: UnitTypeId, faction: Faction): string {
  return SPRITE_URLS[spriteKey(typeId, faction)] ?? knightUrl
}

export interface UnitTextureSet {
  readonly textures: Readonly<Record<string, THREE.Texture>>
  dispose: () => void
}

export function createUnitTextureSet(): UnitTextureSet {
  const loader = new THREE.TextureLoader()
  const unique = new Map<string, THREE.Texture>()
  const textures: Record<string, THREE.Texture> = {}

  for (const [key, url] of Object.entries(SPRITE_URLS)) {
    let tex = unique.get(url)
    if (!tex) {
      tex = loader.load(url)
      tex.magFilter = THREE.NearestFilter
      tex.minFilter = THREE.NearestFilter
      tex.generateMipmaps = false
      tex.colorSpace = THREE.SRGBColorSpace
      tex.needsUpdate = true
      unique.set(url, tex)
    }
    textures[key] = tex
  }

  return {
    textures,
    dispose: () => {
      unique.forEach((t) => t.dispose())
    },
  }
}
