// src/projects/tactics-strategy/render/spriteArt.ts
// Exposes campaign HUD portrait URLs from chibiRoster (3D battlefield units use UnitView3D rigs).

import type { TsMapId } from '../game/maps.ts'
import type { Faction, UnitTypeId } from '../game/types.ts'
import { getUnitSpriteUrl } from './chibiRoster.ts'

export function getUnitPortraitDataUrl(
  typeId: UnitTypeId,
  faction: Faction,
  mapId: TsMapId | string = 'crossroads',
): string {
  return getUnitSpriteUrl(typeId, faction, mapId)
}
