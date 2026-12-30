// src/projects/tactics-strategy/game/combat.test.ts
import { describe, expect, it } from 'vitest'
import { checkOutcome, previewAttack, resolveAttack, resolveHeal } from './combat.ts'
import { MAP_LIST, getMap, getTileAt } from './maps.ts'
import { findMovePath, getAttackableEnemyIds, getHealableAllyIds, getReachableTiles } from './pathfinding.ts'
import { TERRAIN } from './terrain.ts'
import type { MapDef, UnitInstance } from './types.ts'
import { UNITS } from './units.ts'

function miniMap(rows: readonly string[]): MapDef {
  const code: Record<string, MapDef['tiles'][number][number]> = {
    '.': 'plains', F: 'forest', H: 'hill', W: 'water', C: 'fortress', P: 'hqPlayer', E: 'hqEnemy',
  }
  return {
    id: 'mini', name: 'Mini', cols: rows[0]?.length ?? 0, rows: rows.length,
    tiles: rows.map((r) => [...r].map((c) => code[c] ?? 'plains')),
    playerHq: { col: 0, row: 0 }, enemyHq: { col: 4, row: 0 }, spawns: [],
  }
}

function makeUnit(
  id: number, typeId: UnitInstance['typeId'], faction: UnitInstance['faction'], col: number, row: number, hp?: number,
): UnitInstance {
  const maxHp = UNITS[typeId].maxHp
  return { id, typeId, faction, col, row, hp: hp ?? maxHp, maxHp, acted: false, moved: false }
}

describe('tactics maps, terrain & units', () => {
  it('validates map dimensions, HQ tiles, and starting squad placements', () => {
    expect(MAP_LIST).toHaveLength(3)
    for (const map of MAP_LIST) {
      expect(map.tiles).toHaveLength(map.rows)
      for (const line of map.tiles) {
        expect(line).toHaveLength(map.cols)
      }
      const pHq = getTileAt(map, map.playerHq.col, map.playerHq.row)
      const eHq = getTileAt(map, map.enemyHq.col, map.enemyHq.row)
      expect(pHq).toBe('hqPlayer')
      expect(eHq).toBe('hqEnemy')
      expect(TERRAIN.hqPlayer.passable).toBe(true)
      expect(TERRAIN.hqEnemy.passable).toBe(true)

      const seen = new Set<string>()
      let playerCount = 0
      let enemyCount = 0
      for (const sp of map.spawns) {
        const key = `${sp.col},${sp.row}`
        expect(seen.has(key)).toBe(false)
        seen.add(key)
        const tile = getTileAt(map, sp.col, sp.row)
        expect(tile).not.toBeNull()
        expect(TERRAIN[tile!].passable).toBe(true)
        if (sp.faction === 'player') playerCount++
        else enemyCount++
      }
      expect(playerCount).toBe(5)
      expect(enemyCount).toBe(5)
    }
    expect(getMap('crossroads').cols).toBe(8)
    expect(getMap('river-ford').cols).toBe(10)
    expect(getMap('twin-forts').rows).toBe(10)
    expect(getMap('unknown-id').id).toBe('crossroads')
  })

  it('defines expected terrain costs and unit range profiles', () => {
    expect(TERRAIN.water.passable).toBe(false)
    expect(TERRAIN.forest.moveCost).toBe(2)
    expect(TERRAIN.hill.defenseBonus).toBe(3)
    expect(UNITS.archer.minRange).toBe(2)
    expect(UNITS.archer.maxRange).toBe(3)
    expect(UNITS.cavalry.mov).toBe(4)
    expect(UNITS.heavy.mov).toBe(2)
    expect(UNITS.healer.healRange).toBe(1)
    expect(UNITS.healer.healAmount).toBe(10)
  })
})

describe('pathfinding & ranges', () => {
  it('respects forest cost, water walls, enemy blocking, and ally pass-through', () => {
    const m = miniMap(['P.F.E', '..W..', '.....'])
    const hero = makeUnit(1, 'infantry', 'player', 0, 0)
    const ally = makeUnit(2, 'infantry', 'player', 1, 0)
    const enemy = makeUnit(3, 'infantry', 'enemy', 0, 1)
    const reachable = getReachableTiles(hero, m, [hero, ally, enemy])
    const keys = new Set(reachable.map((t) => `${t.col},${t.row}`))
    expect(keys.has('0,1')).toBe(false) // enemy blocks
    expect(keys.has('2,1')).toBe(false) // water impassable
    expect(keys.has('1,0')).toBe(false) // cannot stop on ally
    expect(keys.has('2,0')).toBe(true) // passed through ally onto forest (cost 1+2=3)
    expect(keys.has('3,0')).toBe(false) // beyond MOV 3
    expect(findMovePath(hero, { col: 2, row: 0 }, m, [hero, ally, enemy])).toEqual([
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 2, row: 0 },
    ])
  })

  it('enforces Archer 2-3 range and Healer injured-ally range', () => {
    const archer = makeUnit(1, 'archer', 'player', 0, 0)
    const tooClose = makeUnit(2, 'infantry', 'enemy', 1, 0)
    const inRange2 = makeUnit(3, 'infantry', 'enemy', 2, 0)
    const inRange3 = makeUnit(4, 'infantry', 'enemy', 3, 0)
    const tooFar = makeUnit(5, 'infantry', 'enemy', 4, 0)
    expect(getAttackableEnemyIds(archer, archer, [archer, tooClose, inRange2, inRange3, tooFar])).toEqual([3, 4])

    const healer = makeUnit(6, 'healer', 'player', 0, 0)
    const hurt = makeUnit(7, 'infantry', 'player', 1, 0, 10)
    const full = makeUnit(8, 'infantry', 'player', 0, 1)
    expect(getHealableAllyIds(healer, healer, [healer, hurt, full])).toEqual([7])
  })
})

describe('combat, healing & outcomes', () => {
  it('applies terrain defense bonus and skips counterattack for out-of-range Archers', () => {
    const m = miniMap(['P.C.E', '..F..'])
    const infantry = makeUnit(1, 'infantry', 'player', 1, 0)
    const fortEnemy = makeUnit(2, 'infantry', 'enemy', 2, 0)
    const forecast = previewAttack(infantry, fortEnemy, m, 'normal')
    expect(forecast.defenderTerrainBonus).toBe(3)
    expect(forecast.damage).toBe(Math.max(2, UNITS.infantry.atk - UNITS.infantry.def - 3))
    expect(forecast.willCounter).toBe(true)

    const archer = makeUnit(3, 'archer', 'player', 0, 0)
    const res = resolveAttack([archer, fortEnemy], archer.id, fortEnemy.id, m, 'normal')
    expect(res).not.toBeNull()
    expect(res!.forecast.willCounter).toBe(false)
    expect(res!.units.find((u) => u.id === archer.id)?.hp).toBe(UNITS.archer.maxHp)
  })

  it('caps heal at maxHp and detects rout victory, defeat, and HQ captures', () => {
    const healer = makeUnit(1, 'healer', 'player', 0, 0)
    const ally = makeUnit(2, 'infantry', 'player', 1, 0, UNITS.infantry.maxHp - 4)
    const healed = resolveHeal([healer, ally], healer.id, ally.id)
    expect(healed?.healedAmount).toBe(4)
    expect(healed?.units.find((u) => u.id === ally.id)?.hp).toBe(UNITS.infantry.maxHp)

    const m = miniMap(['P...E'])
    expect(checkOutcome([makeUnit(1, 'infantry', 'player', 1, 0)], m)).toBe('victory')
    expect(checkOutcome([makeUnit(2, 'infantry', 'enemy', 3, 0)], m)).toBe('defeat')
    expect(
      checkOutcome([makeUnit(1, 'infantry', 'player', 4, 0), makeUnit(2, 'infantry', 'enemy', 2, 0)], m),
    ).toBe('victory')
    expect(
      checkOutcome([makeUnit(1, 'infantry', 'player', 2, 0), makeUnit(2, 'infantry', 'enemy', 0, 0)], m),
    ).toBe('defeat')
  })
})
