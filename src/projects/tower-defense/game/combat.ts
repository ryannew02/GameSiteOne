// src/projects/tower-defense/game/combat.ts

import { TOWERS, getTowerStatsForLevel } from './towers.ts'
import type {
  EnemyInstance,
  GridCoord,
  Projectile,
  TargetPriority,
  TowerInstance,
} from './types.ts'

export interface MoveResult {
  readonly enemy: EnemyInstance
  readonly reachedEnd: boolean
}

/**
 * Advances an enemy cleanly across any number of orthogonal waypoint segments,
 * honoring active frost slow and decaying `slowTimer` without mutation.
 */
export function advanceEnemyAlongPath(
  enemy: EnemyInstance,
  waypoints: readonly GridCoord[],
  dt: number,
): MoveResult {
  const last = waypoints[waypoints.length - 1]
  if (waypoints.length < 2 || !last) {
    return { enemy, reachedEnd: true }
  }

  const slowMult = enemy.slowTimer > 0 ? (enemy.slowFactor ?? 0.5) : 1
  const nextSlowTimer = Math.max(0, enemy.slowTimer - dt)
  const slowFactor = nextSlowTimer > 0 ? enemy.slowFactor : undefined
  const stepDist = Math.max(0, enemy.speed * slowMult * dt)
  const nextProgress = enemy.pathProgress + stepDist

  let remaining = nextProgress
  for (let i = 0; i < waypoints.length - 1; i++) {
    const start = waypoints[i]
    const end = waypoints[i + 1]
    if (!start || !end) continue

    const segLen = Math.abs(end[0] - start[0]) + Math.abs(end[1] - start[1])
    if (remaining <= segLen) {
      const ratio = segLen > 0 ? remaining / segLen : 0
      const x = start[0] + (end[0] - start[0]) * ratio
      const y = start[1] + (end[1] - start[1]) * ratio
      return {
        enemy: { ...enemy, x, y, pathProgress: nextProgress, slowTimer: nextSlowTimer, slowFactor },
        reachedEnd: false,
      }
    }
    remaining -= segLen
  }

  return {
    enemy: {
      ...enemy,
      x: last[0],
      y: last[1],
      pathProgress: nextProgress - remaining,
      slowTimer: nextSlowTimer,
      slowFactor,
    },
    reachedEnd: true,
  }
}

export function pickTarget(
  tower: TowerInstance,
  enemies: readonly EnemyInstance[],
  priority: TargetPriority,
): EnemyInstance | null {
  const towerDef = TOWERS[tower.typeId]
  const stats = getTowerStatsForLevel(towerDef, tower.level)
  const tc = tower.col
  const tr = tower.row
  const rangeSq = stats.range * stats.range

  const inRange = enemies.filter((e) => {
    const dx = e.x - tc
    const dy = e.y - tr
    return dx * dx + dy * dy <= rangeSq
  })

  if (inRange.length === 0) return null

  const first = inRange[0]
  if (!first) return null

  switch (priority) {
    case 'first':
      return inRange.reduce((a, b) => (a.pathProgress >= b.pathProgress ? a : b), first)
    case 'closest':
      return inRange.reduce((a, b) => {
        const da = (a.x - tc) ** 2 + (a.y - tr) ** 2
        const db = (b.x - tc) ** 2 + (b.y - tr) ** 2
        return da <= db ? a : b
      }, first)
    case 'strongest':
      return inRange.reduce((a, b) => (a.hp >= b.hp ? a : b), first)
  }
}

export interface HitResult {
  readonly enemies: readonly EnemyInstance[]
  readonly projectiles: readonly Projectile[]
}

function applyProjectileEffect(enemy: EnemyInstance, projectile: Projectile): EnemyInstance {
  const nextHp = Math.max(0, enemy.hp - projectile.damage)
  if (projectile.slowDuration && projectile.slowDuration > 0) {
    const dotRate = projectile.dotDamage ?? 1
    return {
      ...enemy,
      hp: nextHp,
      slowTimer: Math.max(enemy.slowTimer, projectile.slowDuration),
      slowFactor: projectile.slowFactor ?? 0.5,
      dotRemaining: projectile.dotDuration ?? 0,
      dotAccum: 0,
      dotDamageRate: dotRate,
    }
  }
  if (projectile.dotDuration && projectile.dotDuration > 0) {
    const dotRate = projectile.dotDamage ?? 1
    return {
      ...enemy,
      hp: nextHp,
      dotRemaining: Math.max(enemy.dotRemaining ?? 0, projectile.dotDuration),
      dotAccum: 0,
      dotDamageRate: dotRate,
    }
  }
  return { ...enemy, hp: nextHp }
}

/**
 * Resolves single-target or AoE splash projectile hits (plus frost slow refresh)
 * without mutating the input array.
 */
export function applyProjectileHit(
  projectile: Projectile,
  enemies: readonly EnemyInstance[],
): HitResult {
  const px = projectile.col
  const py = projectile.row

  if (projectile.splashRadius && projectile.splashRadius > 0) {
    const r = projectile.splashRadius
    const nextEnemies = enemies.map((e) => {
      const dist = Math.hypot(e.x - px, e.y - py)
      return dist <= r ? applyProjectileEffect(e, projectile) : e
    })
    return { enemies: nextEnemies, projectiles: [] }
  }

  let hitIdx = -1
  if (projectile.targetEnemyId !== undefined) {
    hitIdx = enemies.findIndex(
      (e) =>
        e.id === projectile.targetEnemyId &&
        Math.hypot(e.x - px, e.y - py) <= e.size + 0.25,
    )
  }
  if (hitIdx < 0) {
    hitIdx = enemies.findIndex((e) => Math.hypot(e.x - px, e.y - py) <= e.size + 0.2)
  }
  if (hitIdx < 0) {
    return { enemies: [...enemies], projectiles: [projectile] }
  }

  const nextEnemies = enemies.map((e, i) =>
    i === hitIdx ? applyProjectileEffect(e, projectile) : e,
  )
  return { enemies: nextEnemies, projectiles: [] }
}
