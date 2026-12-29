// src/projects/tower-defense/game/combat.test.ts

import { describe, it, expect } from 'vitest'
import { MAPS, getPathTileSet } from './maps.ts'
import { TOWERS, getUpgradeCost, getSellValue, getTowerStatsForLevel } from './towers.ts'
import { ENEMIES, getWaveDefinition } from './waves.ts'
import { START_GOLD, MAX_TOWER_LEVEL } from './constants.ts'
import type { TowerInstance, EnemyInstance, Projectile, TargetPriority } from './types.ts'
import { advanceEnemyAlongPath, pickTarget, applyProjectileHit } from './combat.ts'

describe('maps', () => {
  for (const [id, map] of Object.entries(MAPS)) {
    it(`${id} waypoints are in-bounds and form orthogonal segments`, () => {
      for (let i = 0; i < map.waypoints.length; i++) {
        const wp = map.waypoints[i]!
        const [c, r] = wp
        expect(c).toBeGreaterThanOrEqual(0)
        expect(c).toBeLessThan(map.cols)
        expect(r).toBeGreaterThanOrEqual(0)
        expect(r).toBeLessThan(map.rows)
        if (i > 0) {
          const prev = map.waypoints[i - 1]!
          const [pc, pr] = prev
          // Each segment must be purely horizontal or purely vertical
          expect(pc === c || pr === r).toBe(true)
        }
      }
    })
  }

  it('getPathTileSet covers all waypoints', () => {
    for (const map of Object.values(MAPS)) {
      const set = getPathTileSet(map)
      for (const wp of map.waypoints) {
        const [c, r] = wp
        expect(set.has(`${c},${r}`)).toBe(true)
      }
    }
  })
})

describe('towers', () => {
  it('all towers have positive cost within start gold', () => {
    for (const t of Object.values(TOWERS)) {
      expect(t.cost).toBeGreaterThan(0)
      expect(t.cost).toBeLessThanOrEqual(START_GOLD)
    }
  })

  it('upgrade cost returns -1 at max level', () => {
    for (const t of Object.values(TOWERS)) {
      expect(getUpgradeCost(t, MAX_TOWER_LEVEL)).toBe(-1)
    }
  })

  it('upgrade cost is positive below max level', () => {
    for (const t of Object.values(TOWERS)) {
      for (let lvl = 1; lvl < MAX_TOWER_LEVEL; lvl++) {
        expect(getUpgradeCost(t, lvl)).toBeGreaterThan(0)
      }
    }
  })

  it('sell value is 70% of total invested', () => {
    for (const t of Object.values(TOWERS)) {
      const tower: TowerInstance = {
        typeId: t.typeId, col: 0, row: 0, level: 1,
        targetPriority: 'first' as TargetPriority, cooldown: 0, totalInvested: t.cost,
      }
      expect(getSellValue(tower)).toBe(Math.floor(t.cost * 0.7))
    }
  })
})

describe('waves', () => {
  it('wave 1 has scouts only', () => {
    const w = getWaveDefinition(1)
    const first = w.groups[0]
    expect(first).toBeDefined()
    expect(first!.enemyTypeId).toBe('scout')
    expect(first!.count).toBe(5)
  })

  it('wave 6 has a boss', () => {
    const w = getWaveDefinition(6)
    const hasBoss = w.groups.some(g => g.enemyTypeId === 'boss')
    expect(hasBoss).toBe(true)
  })

  it('wave 12 has a boss', () => {
    const w = getWaveDefinition(12)
    const hasBoss = w.groups.some(g => g.enemyTypeId === 'boss')
    expect(hasBoss).toBe(true)
  })

  it('endless wave 15 scales up', () => {
    const w = getWaveDefinition(15)
    expect(w.waveNumber).toBe(15)
    expect(w.groups.length).toBeGreaterThanOrEqual(1)
  })
})

describe('enemies', () => {
  it('all enemies have positive stats', () => {
    for (const e of Object.values(ENEMIES)) {
      expect(e.hp).toBeGreaterThan(0)
      expect(e.speed).toBeGreaterThan(0)
      expect(e.bounty).toBeGreaterThan(0)
    }
  })
})

// ── Combat math tests ──────────────────────────────────────────

describe('combat', () => {
  it('advanceEnemyAlongPath moves enemy forward along waypoints', () => {
    const waypoints = [[0, 0], [3, 0], [3, 3]] as const
    const enemy: EnemyInstance = {
      id: 1, typeId: 'scout' as const, x: 0, y: 0, hp: 20, maxHp: 20,
      speed: 2, bounty: 5, size: 0.3, color: '#ff0000',
      pathProgress: 0, slowTimer: 0,
    }
    const result = advanceEnemyAlongPath(enemy, waypoints, 1)
    expect(result.reachedEnd).toBe(false)
    expect(result.enemy.pathProgress).toBeGreaterThan(enemy.pathProgress)
  })

  it('advanceEnemyAlongPath reaches end when beyond last waypoint', () => {
    const waypoints = [[0, 0], [2, 0]] as const
    const enemy: EnemyInstance = {
      id: 2, typeId: 'scout' as const, x: 0, y: 0, hp: 20, maxHp: 20,
      speed: 10, bounty: 5, size: 0.3, color: '#ff0000',
      pathProgress: 0, slowTimer: 0,
    }
    const result = advanceEnemyAlongPath(enemy, waypoints, 1)
    expect(result.reachedEnd).toBe(true)
  })

  it('pickTarget returns closest enemy when targetPriority is closest', () => {
    const tower: TowerInstance = {
      typeId: 'arrow', col: 1, row: 1, level: 1,
      targetPriority: 'closest' as TargetPriority, cooldown: 0, totalInvested: 50,
    }
    const enemies: EnemyInstance[] = [
      { id: 1, typeId: 'scout' as const, x: 0.5, y: 0.5, hp: 20, maxHp: 20, speed: 2, bounty: 5, size: 0.3, color: '#ff0000', pathProgress: 0, slowTimer: 0 },
      { id: 2, typeId: 'scout' as const, x: 2.5, y: 2.5, hp: 20, maxHp: 20, speed: 2, bounty: 5, size: 0.3, color: '#ff0000', pathProgress: 10, slowTimer: 0 },
    ]
    const target = pickTarget(tower, enemies, 'closest')
    expect(target).toBe(enemies[0])
  })

  it('pickTarget returns null when no enemies in range', () => {
    const tower: TowerInstance = {
      typeId: 'arrow', col: 0, row: 0, level: 1,
      targetPriority: 'first' as TargetPriority, cooldown: 0, totalInvested: 50,
    }
    const enemies: EnemyInstance[] = [
      { id: 3, typeId: 'scout' as const, x: 10, y: 10, hp: 20, maxHp: 20, speed: 2, bounty: 5, size: 0.3, color: '#ff0000', pathProgress: 0, slowTimer: 0 },
    ]
    const target = pickTarget(tower, enemies, 'first')
    expect(target).toBeNull()
  })

  it('applyProjectileHit deals damage to single target', () => {
    const proj: Projectile = {
      id: 1, col: 1, row: 1, targetCol: 1, targetRow: 1,
      damage: 10, speed: 5, color: '#f0c040',
    }
    const enemies: EnemyInstance[] = [
      { id: 4, typeId: 'scout' as const, x: 1, y: 1, hp: 20, maxHp: 20, speed: 2, bounty: 5, size: 0.3, color: '#ff0000', pathProgress: 0, slowTimer: 0 },
    ]
    const result = applyProjectileHit(proj, enemies)
    expect(result.enemies[0]!.hp).toBe(10)
    expect(result.projectiles.length).toBe(0)
  })

  it('applyProjectileHit deals AoE splash damage', () => {
    const proj: Projectile = {
      id: 2, col: 1, row: 1, targetCol: 1, targetRow: 1,
      damage: 15, speed: 5, color: '#e06030', splashRadius: 2,
    }
    const enemies: EnemyInstance[] = [
      { id: 5, typeId: 'scout' as const, x: 1, y: 1, hp: 20, maxHp: 20, speed: 2, bounty: 5, size: 0.3, color: '#ff0000', pathProgress: 0, slowTimer: 0 },
      { id: 6, typeId: 'scout' as const, x: 2, y: 1, hp: 20, maxHp: 20, speed: 2, bounty: 5, size: 0.3, color: '#ff0000', pathProgress: 0, slowTimer: 0 },
    ]
    const result = applyProjectileHit(proj, enemies)
    expect(result.enemies[0]!.hp).toBe(5)
    expect(result.enemies[1]!.hp).toBe(5)
  })

  it('getTowerStatsForLevel scales stats with level', () => {
    const arrow = TOWERS['arrow']!
    const stats1 = getTowerStatsForLevel(arrow, 1)
    const stats2 = getTowerStatsForLevel(arrow, 2)
    const stats3 = getTowerStatsForLevel(arrow, 3)
    expect(stats2.damage).toBeGreaterThan(stats1.damage)
    expect(stats3.damage).toBeGreaterThan(stats2.damage)
    expect(stats2.range).toBeGreaterThan(stats1.range)
    expect(stats3.fireRate).toBeGreaterThan(stats2.fireRate)
  })
})
