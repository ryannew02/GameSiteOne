// src/projects/tower-defense/game/combat.test.ts

import { describe, it, expect } from 'vitest'
import { advanceEnemyAlongPath, applyProjectileHit, pickTarget } from './combat.ts'
import { MAX_TOWER_LEVEL, START_GOLD } from './constants.ts'
import { MAPS, getPathTileSet, getTotalPathLength } from './maps.ts'
import { TOWERS, getSellValue, getTowerStatsForLevel, getUpgradeCost } from './towers.ts'
import type { EnemyInstance, Projectile, TargetPriority, TowerInstance } from './types.ts'
import { ENEMIES, getWaveDefinition } from './waves.ts'

function makeEnemy(overrides: Partial<EnemyInstance> = {}): EnemyInstance {
  return {
    id: 1,
    typeId: 'scout',
    x: 0,
    y: 0,
    hp: 20,
    maxHp: 20,
    speed: 2,
    bounty: 5,
    size: 0.3,
    color: '#ff0000',
    pathProgress: 0,
    slowTimer: 0,
    ...overrides,
  }
}

function makeTower(overrides: Partial<TowerInstance> = {}): TowerInstance {
  return {
    id: 1,
    typeId: 'arrow',
    col: 0,
    row: 0,
    level: 1,
    targetPriority: 'first' as TargetPriority,
    cooldown: 0,
    totalInvested: TOWERS.arrow.cost,
    ...overrides,
  }
}

describe('maps', () => {
  for (const [id, map] of Object.entries(MAPS)) {
    it(`${id} waypoints are in-bounds, orthogonal, and never overlap`, () => {
      const seen = new Set<string>()
      for (let i = 0; i < map.waypoints.length; i++) {
        const curr = map.waypoints[i]!
        expect(curr[0]).toBeGreaterThanOrEqual(0)
        expect(curr[0]).toBeLessThan(map.cols)
        expect(curr[1]).toBeGreaterThanOrEqual(0)
        expect(curr[1]).toBeLessThan(map.rows)
        if (i === 0) {
          seen.add(`${curr[0]},${curr[1]}`)
          continue
        }
        const prev = map.waypoints[i - 1]!
        expect(prev[0] === curr[0] || prev[1] === curr[1]).toBe(true)
        const dc = Math.sign(curr[0] - prev[0])
        const dr = Math.sign(curr[1] - prev[1])
        let c = prev[0]
        let r = prev[1]
        while (c !== curr[0] || r !== curr[1]) {
          c += dc
          r += dr
          const key = `${c},${r}`
          expect(seen.has(key)).toBe(false)
          seen.add(key)
        }
      }
      expect(getPathTileSet(map).size).toBe(seen.size)
      // Ensure substantial buildable space remains on every map
      expect(seen.size).toBeLessThan(map.cols * map.rows * 0.65)
    })
  }

  it('getPathTileSet includes interior road tiles between corners', () => {
    const set = getPathTileSet(MAPS['meadow-bend'])
    expect(set.has('1,1')).toBe(true)
    expect(set.has('2,1')).toBe(true)
    expect(set.has('3,3')).toBe(true)
    expect(set.has('0,0')).toBe(false)
    expect(getTotalPathLength(MAPS['meadow-bend'].waypoints)).toBe(22)
  })
})

describe('towers & waves', () => {
  it('all towers are affordable, scale cleanly, and refund 70%', () => {
    for (const def of Object.values(TOWERS)) {
      expect(def.cost).toBeGreaterThan(0)
      expect(def.cost).toBeLessThanOrEqual(START_GOLD)
      expect(getUpgradeCost(def, MAX_TOWER_LEVEL)).toBe(-1)
      expect(getUpgradeCost(def, 1)).toBeGreaterThan(0)
      const tower = makeTower({ typeId: def.typeId, totalInvested: def.cost })
      expect(getSellValue(tower)).toBe(Math.floor(def.cost * 0.7))
    }
    const s1 = getTowerStatsForLevel(TOWERS.arrow, 1)
    const s2 = getTowerStatsForLevel(TOWERS.arrow, 2)
    const s3 = getTowerStatsForLevel(TOWERS.arrow, 3)
    expect(s2.damage).toBeGreaterThan(s1.damage)
    expect(s3.damage).toBeGreaterThan(s2.damage)
    expect(s2.range).toBeGreaterThan(s1.range)
    expect(s3.fireRate).toBeGreaterThan(s2.fireRate)
  })

  it('generates campaign bosses (6 & 12) and scales endless wave 15', () => {
    expect(getWaveDefinition(1).groups[0]?.enemyTypeId).toBe('scout')
    expect(getWaveDefinition(6).groups.some((g) => g.enemyTypeId === 'boss')).toBe(true)
    expect(getWaveDefinition(12).groups.some((g) => g.enemyTypeId === 'boss')).toBe(true)
    expect(getWaveDefinition(15).groups.length).toBeGreaterThanOrEqual(3)
    for (const e of Object.values(ENEMIES)) {
      expect(e.hp).toBeGreaterThan(0)
      expect(e.speed).toBeGreaterThan(0)
      expect(e.bounty).toBeGreaterThan(0)
    }
  })
})

describe('combat', () => {
  it('advances smoothly across corners without snapping or leaking early', () => {
    const waypoints = [[0, 0], [3, 0], [3, 3]] as const
    const step1 = advanceEnemyAlongPath(makeEnemy({ speed: 2 }), waypoints, 0.5)
    expect(step1.reachedEnd).toBe(false)
    expect(step1.enemy.x).toBeCloseTo(1)
    expect(step1.enemy.y).toBeCloseTo(0)

    const step2 = advanceEnemyAlongPath(step1.enemy, waypoints, 0.5)
    expect(step2.reachedEnd).toBe(false)
    expect(step2.enemy.x).toBeCloseTo(2)
    expect(step2.enemy.y).toBeCloseTo(0)

    // Turning the corner at (3,0) onto the second segment must NOT leak early
    const step3 = advanceEnemyAlongPath(step2.enemy, waypoints, 1)
    expect(step3.reachedEnd).toBe(false)
    expect(step3.enemy.x).toBeCloseTo(3)
    expect(step3.enemy.y).toBeCloseTo(1)

    // Exceeding the final segment reaches the exit
    const step4 = advanceEnemyAlongPath(step3.enemy, waypoints, 2)
    expect(step4.reachedEnd).toBe(true)
    expect(step4.enemy.x).toBe(3)
    expect(step4.enemy.y).toBe(3)
  })

  it('slows enemies when slowTimer > 0 and decays the timer', () => {
    const waypoints = [[0, 0], [10, 0]] as const
    const slowed = makeEnemy({ speed: 4, slowTimer: 1, slowFactor: 0.5 })
    const res = advanceEnemyAlongPath(slowed, waypoints, 0.5)
    expect(res.enemy.x).toBeCloseTo(1)
    expect(res.enemy.slowTimer).toBeCloseTo(0.5)
  })

  it('pickTarget supports first, closest, and strongest priorities', () => {
    const tower = makeTower({ col: 1, row: 1 })
    const enemies = [
      makeEnemy({ id: 1, x: 1.5, y: 1, hp: 10, pathProgress: 2 }),
      makeEnemy({ id: 2, x: 2.5, y: 1, hp: 50, pathProgress: 5 }),
      makeEnemy({ id: 3, x: 3.5, y: 1, hp: 20, pathProgress: 9 }),
    ]
    expect(pickTarget(tower, enemies, 'first')?.id).toBe(3)
    expect(pickTarget(tower, enemies, 'closest')?.id).toBe(1)
    expect(pickTarget(tower, enemies, 'strongest')?.id).toBe(2)
    expect(pickTarget(makeTower({ col: 10, row: 7 }), enemies, 'first')).toBeNull()
  })

  it('applyProjectileHit handles single target, frost slow refresh, and AoE splash', () => {
    const frostProj: Projectile = {
      id: 1, col: 1, row: 1, targetCol: 1, targetRow: 1, targetEnemyId: 1,
      damage: 5, speed: 6, color: '#50c8ff', slowFactor: 0.5, slowDuration: 2.2,
    }
    const input = [makeEnemy({ id: 1, x: 1, y: 1, hp: 20 })]
    const frostRes = applyProjectileHit(frostProj, input)
    expect(input[0]?.hp).toBe(20)
    expect(frostRes.enemies[0]?.hp).toBe(15)
    expect(frostRes.enemies[0]?.slowTimer).toBeCloseTo(2.2)
    expect(frostRes.enemies[0]?.slowFactor).toBe(0.5)
    expect(frostRes.projectiles).toHaveLength(0)

    const splashProj: Projectile = {
      id: 2, col: 1, row: 1, targetCol: 1, targetRow: 1,
      damage: 15, speed: 5, color: '#e06030', splashRadius: 1.5,
    }
    const splashRes = applyProjectileHit(splashProj, [
      makeEnemy({ id: 1, x: 1, y: 1, hp: 20 }),
      makeEnemy({ id: 2, x: 2, y: 1, hp: 20 }),
      makeEnemy({ id: 3, x: 5, y: 5, hp: 20 }),
    ])
    expect(splashRes.enemies[0]?.hp).toBe(5)
    expect(splashRes.enemies[1]?.hp).toBe(5)
    expect(splashRes.enemies[2]?.hp).toBe(20)
    expect(splashRes.projectiles).toHaveLength(0)
  })
})
