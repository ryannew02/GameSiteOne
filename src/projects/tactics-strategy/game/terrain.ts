// src/projects/tactics-strategy/game/terrain.ts

import type { TerrainDef, TerrainId } from './types.ts'

export const TERRAIN: Readonly<Record<TerrainId, TerrainDef>> = {
  plains: {
    id: 'plains',
    label: 'Plains',
    moveCost: 1,
    defenseBonus: 0,
    passable: true,
    color: '#dce8c6',
  },
  forest: {
    id: 'forest',
    label: 'Forest',
    moveCost: 2,
    defenseBonus: 2,
    passable: true,
    color: '#9ec48f',
  },
  hill: {
    id: 'hill',
    label: 'Hill',
    moveCost: 2,
    defenseBonus: 3,
    passable: true,
    color: '#c9bd9b',
  },
  water: {
    id: 'water',
    label: 'Water',
    moveCost: 99,
    defenseBonus: 0,
    passable: false,
    color: '#7db9de',
  },
  fortress: {
    id: 'fortress',
    label: 'Fortress',
    moveCost: 1,
    defenseBonus: 3,
    passable: true,
    color: '#b8c0cc',
  },
  hqPlayer: {
    id: 'hqPlayer',
    label: 'Blue HQ',
    moveCost: 1,
    defenseBonus: 3,
    passable: true,
    color: '#bfdbfe',
  },
  hqEnemy: {
    id: 'hqEnemy',
    label: 'Red HQ',
    moveCost: 1,
    defenseBonus: 3,
    passable: true,
    color: '#fecaca',
  },
}
