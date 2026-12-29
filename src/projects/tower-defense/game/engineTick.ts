// src/projects/tower-defense/game/engineTick.ts
import { applyProjectileHit, advanceEnemyAlongPath, pickTarget } from './combat.ts'
import { TOTAL_CAMPAIGN_WAVES } from './constants.ts'
import { TOWERS, getTowerStatsForLevel } from './towers.ts'
import type { EnemyInstance, Projectile, TdSnapshot, TowerInstance } from './types.ts'
import {
  NEXT_WAVE_COUNTDOWN_SEC,
  getSpawnInterval,
  startWave,
  type TickContext,
} from './waveSpawner.ts'

const MAX_DT_SEC = 0.05

function stepProjectiles(
  ctx: TickContext,
  projectiles: readonly Projectile[],
  initialEnemies: readonly EnemyInstance[],
  dt: number,
): { enemies: readonly EnemyInstance[]; projectiles: Projectile[]; goldGain: number; scoreGain: number } {
  let enemies: readonly EnemyInstance[] = initialEnemies
  let goldGain = 0
  let scoreGain = 0
  const surviving: Projectile[] = []

  for (const proj of projectiles) {
    const liveTarget =
      proj.targetEnemyId !== undefined
        ? enemies.find((e) => e.id === proj.targetEnemyId)
        : undefined
    const targetCol = liveTarget ? liveTarget.x : proj.targetCol
    const targetRow = liveTarget ? liveTarget.y : proj.targetRow
    const dx = targetCol - proj.col
    const dy = targetRow - proj.row
    const dist = Math.hypot(dx, dy)
    const step = proj.speed * dt

    if (dist <= step || dist === 0) {
      const landed: Projectile = { ...proj, col: targetCol, row: targetRow }
      const hit = applyProjectileHit(landed, enemies)
      const alive: EnemyInstance[] = []
      for (const e of hit.enemies) {
        if (e.hp <= 0) {
          scoreGain += e.bounty
          goldGain += e.bounty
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
  return { enemies, projectiles: surviving, goldGain, scoreGain }
}

function stepWaveState(ctx: TickContext, s: TdSnapshot, dt: number): TdSnapshot {
  if (s.waveActive && s.spawnQueue.length === 0 && s.enemies.length === 0) {
    const waveScore = s.wave * 5, newScore = s.score + waveScore
    const bestScore = Math.max(s.bestScore, newScore)
    const bestWave = Math.max(s.bestWave, s.wave)
    ctx.storage.setBestScore(bestScore)
    ctx.storage.setBestWave(bestWave)
    ctx.emit({ type: 'WAVE_CLEARED', wave: s.wave })

    if (s.wave >= TOTAL_CAMPAIGN_WAVES && !s.isEndless) {
      ctx.emit({ type: 'VICTORY', score: newScore })
      return {
        ...s,
        phase: 'victory',
        waveActive: false,
        waveCountdown: 0,
        score: newScore,
        bestScore,
        bestWave,
      }
    }
    return {
      ...s,
      waveActive: false,
      waveCountdown: NEXT_WAVE_COUNTDOWN_SEC,
      score: newScore,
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

  let leaked = 0
  const movedEnemies: EnemyInstance[] = []
  let dotGoldGain = 0
  let dotScoreGain = 0
  for (const enemy of enemies) {
    let currentEnemy = enemy
    // Tick down damage-over-time (dotDamageRate damage per second)
    if (currentEnemy.dotRemaining && currentEnemy.dotRemaining > 0 && currentEnemy.hp > 0) {
      const dotRate = currentEnemy.dotDamageRate ?? 1
      let currentAccum = (currentEnemy.dotAccum ?? 0) + dt
      let killed = false
      while (currentAccum >= 1 / dotRate) {
        currentEnemy = {
          ...currentEnemy,
          hp: Math.max(0, currentEnemy.hp - 1),
          dotAccum: currentAccum - 1 / dotRate,
        }
        if (currentEnemy.hp <= 0) {
          dotScoreGain += currentEnemy.bounty
          dotGoldGain += currentEnemy.bounty
          ctx.emit({ type: 'ENEMY_KILLED', bounty: currentEnemy.bounty, score: currentEnemy.bounty })
          killed = true
          break
        }
        currentAccum = currentEnemy.dotAccum!
      }
      if (!killed) {
        const nextDot = currentEnemy.dotRemaining! - dt
        if (nextDot > 0) {
          currentEnemy = { ...currentEnemy, dotRemaining: nextDot, dotAccum: currentAccum }
        } else {
          currentEnemy = { ...currentEnemy, dotRemaining: undefined, dotAccum: undefined, dotDamageRate: undefined }
        }
      }
      if (killed) continue // enemy died to DoT, skip movement
    }
    const result = advanceEnemyAlongPath(currentEnemy, s.map.waypoints, dt)
    if (result.reachedEnd) leaked += 1
    else movedEnemies.push(result.enemy)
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
      dotDamage: def.dotDamage,
      dotDuration: def.dotDuration,
    })
    ctx.emit({ type: 'TOWER_SHOT' })
    return { ...tower, cooldown: 1 / stats.fireRate }
  })

  const projResult = stepProjectiles(ctx, nextProjectiles, enemies, dt)
  const stepped: TdSnapshot = {
    ...s,
    gold: s.gold + projResult.goldGain + dotGoldGain,
    lives,
    score: s.score + projResult.scoreGain + dotScoreGain,
    enemies: projResult.enemies,
    towers: nextTowers,
    projectiles: projResult.projectiles,
    spawnQueue,
    spawnTimer,
    particles: s.particles
      .map((p) => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, life: p.life - dt }))
      .filter((p) => p.life > 0),
    floatingTexts: s.floatingTexts
      .map((f) => ({ ...f, y: f.y - 0.5 * dt, life: f.life - dt }))
      .filter((f) => f.life > 0),
  }

  ctx.snap.value = stepWaveState(ctx, stepped, dt)
  ctx.notify()
}
