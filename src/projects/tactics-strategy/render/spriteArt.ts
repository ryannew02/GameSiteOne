// src/projects/tactics-strategy/render/spriteArt.ts
// Loads per-map chibi PNG sprites via THREE.TextureLoader with NearestFilter & exposes HUD portrait URLs.

import * as THREE from 'three'
import type { TsMapId } from '../game/maps.ts'
import type { Faction, UnitTypeId } from '../game/types.ts'
import { getMapSpriteUrls, getUnitSpriteUrl, spriteKey } from './chibiRoster.ts'

export { spriteKey }

export function getUnitPortraitDataUrl(
  typeId: UnitTypeId,
  faction: Faction,
  mapId: TsMapId | string = 'crossroads',
): string {
  return getUnitSpriteUrl(typeId, faction, mapId)
}

export interface UnitTextureSet {
  readonly textures: Readonly<Record<string, THREE.Texture>>
  dispose: () => void
}

export function createUnitTextureSet(mapId: TsMapId | string = 'crossroads'): UnitTextureSet {
  const loader = new THREE.TextureLoader()
  const urls = getMapSpriteUrls(mapId)
  const unique = new Map<string, THREE.Texture>()
  const textures: Record<string, THREE.Texture> = {}

  for (const [key, url] of Object.entries(urls)) {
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
