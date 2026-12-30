// src/projects/tactics-strategy/render/chibiRoster.ts
// Maps each implemented campaign to a class-faithful, fair, side-distinct chibi roster.

import type { TsMapId } from '../game/maps.ts'
import type { Faction, UnitTypeId } from '../game/types.ts'
import knight01 from '../assets/units/roster/01_knight.png'
import cavalry02 from '../assets/units/roster/02_cavalry.png'
import cavalryEnemy02 from '../assets/units/roster/02_cavalry_enemy.png'
import alchemist03 from '../assets/units/roster/03_alchemist.png'
import heavyKnight04 from '../assets/units/roster/04_heavy_knight.png'
import dragonKnight05 from '../assets/units/roster/05_dragon_knight.png'
import crossbow06 from '../assets/units/roster/06_crossbowman.png'
import longbow08 from '../assets/units/roster/08_longbowman.png'
import cleric09 from '../assets/units/roster/09_cleric.png'
import barbarian11 from '../assets/units/roster/11_barbarian.png'
import paladin15 from '../assets/units/roster/15_paladin.png'
import druid17 from '../assets/units/roster/17_druid.png'
import pikeman20 from '../assets/units/roster/20_pikeman.png'
import darkKnight21 from '../assets/units/roster/21_dark_knight.png'
import runeKnight26 from '../assets/units/roster/26_rune_knight.png'
import executioner31 from '../assets/units/roster/31_executioner.png'
import bishop32 from '../assets/units/roster/32_bishop.png'
import shieldbearer34 from '../assets/units/roster/34_shieldbearer.png'
import crusader35 from '../assets/units/roster/35_crusader.png'
import shaman37 from '../assets/units/roster/37_shaman.png'
import witchHunter44 from '../assets/units/roster/44_witch_hunter.png'

export function spriteKey(typeId: UnitTypeId, faction: Faction): string {
  return `${faction}-${typeId}`
}

export const CHIBI_ROSTERS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  // Crossroads: Kingdom Vanguard vs. Crimson Legion
  crossroads: {
    'player-infantry': knight01,
    'player-heavy': heavyKnight04,
    'player-archer': crossbow06,
    'player-cavalry': cavalry02,
    'player-healer': alchemist03,
    'enemy-infantry': dragonKnight05,
    'enemy-heavy': darkKnight21,
    'enemy-archer': longbow08,
    'enemy-cavalry': cavalryEnemy02,
    'enemy-healer': cleric09,
  },
  // River Ford: Crown River Watch vs. Frontier Raiders
  'river-ford': {
    'player-infantry': pikeman20,
    'player-heavy': shieldbearer34,
    'player-archer': crossbow06,
    'player-cavalry': cavalry02,
    'player-healer': druid17,
    'enemy-infantry': barbarian11,
    'enemy-heavy': executioner31,
    'enemy-archer': witchHunter44,
    'enemy-cavalry': cavalryEnemy02,
    'enemy-healer': shaman37,
  },
  // Twin Forts: Citadel Order vs. Dark Crusade
  'twin-forts': {
    'player-infantry': runeKnight26,
    'player-heavy': paladin15,
    'player-archer': crossbow06,
    'player-cavalry': cavalry02,
    'player-healer': bishop32,
    'enemy-infantry': crusader35,
    'enemy-heavy': darkKnight21,
    'enemy-archer': longbow08,
    'enemy-cavalry': cavalryEnemy02,
    'enemy-healer': cleric09,
  },
}

export function getMapSpriteUrls(mapId: TsMapId | string): Readonly<Record<string, string>> {
  return CHIBI_ROSTERS[mapId] ?? CHIBI_ROSTERS.crossroads!
}

export function getUnitSpriteUrl(
  typeId: UnitTypeId,
  faction: Faction,
  mapId: TsMapId | string = 'crossroads',
): string {
  const roster = getMapSpriteUrls(mapId)
  return roster[spriteKey(typeId, faction)] ?? knight01
}
