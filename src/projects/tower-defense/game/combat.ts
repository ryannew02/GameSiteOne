// src/projects/tower-defense/game/combat.ts

import type { EnemyInstance, TowerInstance, Projectile, GridCoord, TargetPriority } from './types.ts'
import { TOWERS, getTowerStatsForLevel } from './towers.ts'

// ── Enemy movement along path ───────────────────────────────────

export interface MoveResult {
  enemy: EnemyInstance
  reachedEnd: boolean
}

export function advanceEnemyAlongPath(
  enemy: EnemyInstance,
  waypoints: readonly GridCoord[],
  dt: number
): MoveResult {
  const slowMult = enemy.slowTimer > 0 ? 0.5 : 1
  const effectiveSpeed = enemy.speed * slowMult
  const dist = effectiveSpeed * dt

  const remaining = dist
  let progress = enemy.pathProgress

  // Find current segment
  let segIdx = 0
  for (let i = 0; i < waypoints.length - 1; i++) {
    const [cx, cy] = waypoints[i]!
    const [nx, ny] = waypoints[i + 1]!
    const segLen = Math.abs(nx - cx) + Math.abs(ny - cy)
    if (progress <= segLen) {
      segIdx = i
      break
    }
    progress -= segLen
  }

  const [sx, sy] = waypoints[segIdx]!
  const [ex, ey] = waypoints[segIdx + 1]!
  const segLen = Math.abs(ex - sx) + Math.abs(ey - sy)
  const segRemaining = segLen - progress

  // If remaining distance covers this segment and beyond, enemy reached end
  if (remaining >= segRemaining) {
    const totalProgress = enemy.pathProgress + remaining
    return {
      enemy: { ...enemy, x: ex, y: ey, pathProgress: totalProgress },
      reachedEnd: true,
    }
  }

  const ratio = remaining / Math.max(segRemaining, 0.01)
  const x = sx + (ex - sx) * ratio
  const y = sy + (ey - sy) * ratio

  return {
    enemy: { ...enemy, x, y, pathProgress: enemy.pathProgress + remaining },
    reachedEnd: false,
  }
}

// ── Target selection ────────────────────────────────────────────

export function pickTarget(
  tower: TowerInstance,
  enemies: readonly EnemyInstance[],
  priority: TargetPriority
): EnemyInstance | null {
  const towerDef = TOWERS[tower.typeId]
  if (!towerDef) return null

  const stats = getTowerStatsForLevel(towerDef, tower.level)
  const range = stats.range
  const tc = tower.col
  const tr = tower.row

  const inRange = enemies.filter(e => {
    const dx = e.x - tc
    const dy = e.y - tr
    return Math.sqrt(dx * dx + dy * dy) <= range
  })

  if (inRange.length === 0) return null

  switch (priority) {
    case 'first':
      return inRange.reduce((a, b) => (a.pathProgress >= b.pathProgress ? a : b))
    case 'closest':
      return inRange.reduce((a, b) => {
        const da = Math.sqrt((a.x - tc) ** 2 + (a.y - tr) ** 2)
        const db = Math.sqrt((b.x - tc) ** 2 + (b.y - tr) ** 2)
        return da <= db ? a : b
      })
    case 'strongest':
      return inRange.reduce((a, b) => (a.hp > b.hp ? a : b))
  }
}

// ── Projectile hit resolution ───────────────────────────────────

export interface HitResult {
  enemies: readonly EnemyInstance[]
  projectiles: readonly Projectile[]
}

export function applyProjectileHit(
  projectile: Projectile,
  enemies: readonly EnemyInstance[]
): HitResult {
  const newEnemies = [...enemies]

  const px = projectile.col
  const py = projectile.row

  if (projectile.splashRadius) {
    // AoE splash
    for (const e of newEnemies) {
      const dx = e.x - px
      const dy = e.y - py
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist <= (projectile.splashRadius ?? 0)) {
        const idx = newEnemies.indexOf(e)
        if (idx >= 0) {
          const newHp = Math.max(0, e.hp - projectile.damage)
          newEnemies[idx] = { ...e, hp: newHp }
        }
      }
    }
    return { enemies: newEnemies, projectiles: [] }
  }

  // Single target
  for (const e of newEnemies) {
    const dx = e.x - px
    const dy = e.y - py
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist <= e.size + 0.15) {
      const idx = newEnemies.indexOf(e)
      if (idx >= 0) {
        const newHp = Math.max(0, e.hp - projectile.damage)
        newEnemies[idx] = { ...e, hp: newHp }
      }
      return { enemies: newEnemies, projectiles: [] }
    }
  }

  return { enemies: newEnemies, projectiles: [projectile] }
}
