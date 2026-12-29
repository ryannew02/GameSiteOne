// src/projects/tower-defense/game/towers.ts

import type { TowerDefinition, TowerInstance, TowerTypeId } from './types.ts'
import { SELL_REFUND_RATIO, MAX_TOWER_LEVEL } from './constants.ts'

export const TOWERS: Readonly<Record<TowerTypeId, TowerDefinition>> = {
  arrow: {
    typeId: 'arrow',
    name: 'Arrow',
    cost: 50,
    range: 2.9,
    damage: 7,
    fireRate: 1.9,
    projectileSpeed: 9,
    color: '#f0c040',
  },
  cannon: {
    typeId: 'cannon',
    name: 'Cannon',
    cost: 85,
    range: 2.4,
    damage: 16,
    fireRate: 0.65,
    projectileSpeed: 6,
    color: '#e06030',
    splashRadius: 1.2,
  },
  frost: {
    typeId: 'frost',
    name: 'Frost',
    cost: 70,
    range: 2.5,
    damage: 5,
    fireRate: 1.1,
    projectileSpeed: 7,
    color: '#50c8ff',
    slowFactor: 0.5,
    slowDuration: 2.2,
  },
  laser: {
    typeId: 'laser',
    name: 'Laser',
    cost: 110,
    range: 3.8,
    damage: 24,
    fireRate: 0.9,
    projectileSpeed: 14,
    color: '#c040ff',
  },
}

export function getTowerStatsForLevel(def: TowerDefinition, level: number): { damage: number; range: number; fireRate: number } {
  const mult = 1 + (level - 1) * 0.5
  return {
    damage: Math.round(def.damage * mult),
    range: def.range + (level - 1) * 0.5,
    fireRate: def.fireRate * (1 + (level - 1) * 0.15),
  }
}

export function getUpgradeCost(def: TowerDefinition, level: number): number {
  if (level >= MAX_TOWER_LEVEL) return -1
  return Math.round(def.cost * (0.5 + level * 0.3))
}

export function getSellValue(tower: TowerInstance): number {
  return Math.floor(tower.totalInvested * SELL_REFUND_RATIO)
}
