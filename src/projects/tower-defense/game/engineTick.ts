// src/projects/tower-defense/game/engineTick.ts

import { applyProjectileHit, advanceEnemyAlongPath, pickTarget } from './combat.ts'
import { TOTAL_CAMPAIGN_WAVES } from './constants.ts'
import { spawnKillFx, spawnLeakText, spawnSplashRing, stepFloatingTexts, stepParticles } from './fx.ts'
import { TOWERS, getTowerStatsForLevel } from './towers.ts'
import type { EnemyInstance, FloatingText, Particle, Projectile, TdSnapshot, TowerInstance } from './types.ts'
import { NEXT_WAVE_COUNTDOWN_SEC, getSpawnInterval, startWave, type TickContext } from './waveSpawner.ts'

const MAX_DT_SEC = 0.05

interface ProjectileStepResult {
  enemies: readonly EnemyInstance[]
  projectiles: Projectile[]
  particles: Particle[]
  floatingTexts: FloatingText[]
  goldGain: number
  scoreGain: number
}

function stepProjectiles(
  ctx: TickContext,
  projectiles: readonly Projectile[],
  initialEnemies: readonly EnemyInstance[],
  initialParticles: Particle[],
  initialTexts: FloatingText[],
  dt: number,
): ProjectileStepResult {
  let enemies: readonly EnemyInstance[] = initialEnemies
  let particles = initialParticles
  let floatingTexts = initialTexts
  let goldGain = 0
  let scoreGain = 0
  const surviving: Projectile[] = []

  for (const proj of projectiles) {
    const liveTarget = proj.targetEnemyId !== undefined ? enemies.find((e) => e.id === proj.targetEnemyId) : undefined
    const targetCol = liveTarget ? liveTarget.x : proj.targetCol
    const targetRow = liveTarget ? liveTarget.y : proj.targetRow
    const dx = targetCol - proj.col
    const dy = targetRow - proj.row
    const dist = Math.hypot(dx, dy)
    const step = proj.speed * dt

    if (dist <= step || dist === 0) {
      const landed: Projectile = { ...proj, col: targetCol, row: targetRow }
      if (proj.splashRadius !== undefined && proj.splashRadius > 0) {
        particles = spawnSplashRing(targetCol, targetRow, proj.splashRadius, proj.color, ctx.nextId, particles)
      }
      const hit = applyProjectileHit(landed, enemies)
      const alive: EnemyInstance[] = []
      for (const e of hit.enemies) {
        if (e.hp <= 0) {
          scoreGain += e.bounty
          goldGain += e.bounty
          const fx = spawnKillFx(e, ctx.nextId, particles, floatingTexts)
          particles = fx.particles
          floatingTexts = fx.floatingTexts
          ctx.emit({ type: 'ENEMY_KILLED', bounty: e.bounty, score: e.bounty })
        } else {
          alive.push(e)
        }
      }
      enemies = alive
    } else {
      surviving.push({
        ...proj,
        targetCol,
        targetRow,
        col: proj.col + (dx / dist) * step,
        row: proj.row + (dy / dist) * step,
      })
    }
  }
  return { enemies, projectiles: surviving, particles, floatingTexts, goldGain, scoreGain }
}

function stepWaveState(ctx: TickContext, s: TdSnapshot, dt: number): TdSnapshot {
  if (s.waveActive && s.spawnQueue.length === 0 && s.enemies.length === 0) {
    const bestScore = Math.max(s.bestScore, s.score)
    const bestWave = Math.max(s.bestWave, s.wave)
    ctx.storage.setBestScore(bestScore)
    ctx.storage.setBestWave(bestWave)
    ctx.emit({ type: 'WAVE_CLEARED', wave: s.wave })

    if (s.wave >= TOTAL_CAMPAIGN_WAVES && !s.isEndless) {
      ctx.emit({ type: 'VICTORY', score: s.score })
      return {
        ...s,
        phase: 'victory',
        waveActive: false,
        waveCountdown: 0,
        bestScore,
        bestWave,
      }
    }
    return {
      ...s,
      waveActive: false,
      waveCountdown: NEXT_WAVE_COUNTDOWN_SEC,
      bestScore,
      bestWave,
    }
  }

  if (!s.waveActive && s.waveCountdown > 0) {
    const nextCountdown = Math.max(0, s.waveCountdown - dt)
    return nextCountdown === 0 ? startWave(ctx, s) : { ...s, waveCountdown: nextCountdown }
  }
  return s
}

export function tickEngine(ctx: TickContext, rawDt: number): void {
  const s = ctx.snap.value
  if (s.phase !== 'playing' || !Number.isFinite(rawDt) || rawDt <= 0) return

  const dt = Math.min(rawDt, MAX_DT_SEC) * s.gameSpeed
  const spawnQueue = [...s.spawnQueue]
  let spawnTimer = s.spawnTimer
  let enemies: readonly EnemyInstance[] = s.enemies

  if (spawnQueue.length > 0) {
    spawnTimer -= dt
    if (spawnTimer <= 0) {
      const spawned = spawnQueue.shift()
      if (spawned) {
        enemies = [...enemies, spawned]
        spawnTimer = getSpawnInterval(s.wave, spawned.typeId)
      }
    }
  }

  let particles = stepParticles(s.particles, dt)
  let floatingTexts = stepFloatingTexts(s.floatingTexts, dt)
  const exitCoord = s.map.waypoints[s.map.waypoints.length - 1]
  let leaked = 0
  const movedEnemies: EnemyInstance[] = []
  for (const enemy of enemies) {
    const result = advanceEnemyAlongPath(enemy, s.map.waypoints, dt)
    if (result.reachedEnd) {
      leaked += 1
      if (exitCoord) floatingTexts = spawnLeakText(exitCoord[0], exitCoord[1], ctx.nextId, floatingTexts)
    } else {
      movedEnemies.push(result.enemy)
    }
  }
  enemies = movedEnemies

  const lives = leaked > 0 ? Math.max(0, s.lives - leaked) : s.lives
  if (leaked > 0) ctx.emit({ type: 'LIFE_LOST' })

  if (lives <= 0) {
    const bestScore = Math.max(s.bestScore, s.score)
    const bestWave = Math.max(s.bestWave, s.wave)
    ctx.storage.setBestScore(bestScore)
    ctx.storage.setBestWave(bestWave)
    ctx.snap.value = {
      ...s,
      phase: 'gameover',
      lives: 0,
      enemies,
      spawnQueue,
      spawnTimer,
      particles,
      floatingTexts,
      bestScore,
      bestWave,
    }
    ctx.emit({ type: 'GAME_OVER', score: s.score })
    ctx.notify()
    return
  }

  const nextProjectiles: Projectile[] = [...s.projectiles]
  const nextTowers: TowerInstance[] = s.towers.map((tower) => {
    const nextCd = Math.max(0, tower.cooldown - dt)
    if (nextCd > 0) return { ...tower, cooldown: nextCd }

    const def = TOWERS[tower.typeId]
    const stats = getTowerStatsForLevel(def, tower.level)
    const target = pickTarget(tower, enemies, tower.targetPriority)
    if (!target) return { ...tower, cooldown: 0 }

    nextProjectiles.push({
      id: ctx.nextId(),
      col: tower.col,
      row: tower.row,
      targetCol: target.x,
      targetRow: target.y,
      targetEnemyId: target.id,
      damage: stats.damage,
      speed: def.projectileSpeed,
      color: def.color,
      splashRadius: def.splashRadius,
      slowFactor: def.slowFactor,
      slowDuration: def.slowDuration,
    })
    ctx.emit({ type: 'TOWER_SHOT' })
    return { ...tower, cooldown: 1 / stats.fireRate }
  })

  const projResult = stepProjectiles(ctx, nextProjectiles, enemies, particles, floatingTexts, dt)
  particles = projResult.particles
  floatingTexts = projResult.floatingTexts
  const stepped: TdSnapshot = {
    ...s,
    gold: s.gold + projResult.goldGain,
    lives,
    score: s.score + projResult.scoreGain,
    enemies: projResult.enemies,
    towers: nextTowers,
    projectiles: projResult.projectiles,
    spawnQueue,
    spawnTimer,
    particles,
    floatingTexts,
  }

  ctx.snap.value = stepWaveState(ctx, stepped, dt)
  ctx.notify()
}
