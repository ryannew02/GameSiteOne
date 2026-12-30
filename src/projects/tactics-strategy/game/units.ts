// src/projects/tactics-strategy/game/units.ts

import type { UnitDef, UnitTypeId } from './types.ts'

export const UNITS: Readonly<Record<UnitTypeId, UnitDef>> = {
  infantry: {
    typeId: 'infantry',
    label: 'Infantry',
    maxHp: 22,
    atk: 12,
    def: 4,
    mov: 3,
    minRange: 1,
    maxRange: 1,
  },
  archer: {
    typeId: 'archer',
    label: 'Archer',
    maxHp: 16,
    atk: 11,
    def: 2,
    mov: 3,
    minRange: 2,
    maxRange: 3,
  },
  cavalry: {
    typeId: 'cavalry',
    label: 'Cavalry',
    maxHp: 20,
    atk: 14,
    def: 2,
    mov: 4,
    minRange: 1,
    maxRange: 1,
  },
  heavy: {
    typeId: 'heavy',
    label: 'Heavy',
    maxHp: 30,
    atk: 11,
    def: 6,
    mov: 2,
    minRange: 1,
    maxRange: 1,
  },
  healer: {
    typeId: 'healer',
    label: 'Healer',
    maxHp: 16,
    atk: 6,
    def: 2,
    mov: 3,
    minRange: 1,
    maxRange: 1,
    healRange: 1,
    healAmount: 10,
  },
}
