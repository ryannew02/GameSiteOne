// src/projects/tower-defense/game/engineTick.ts

import type { TdSnapshot, TdEvent } from './types.ts'
import { TOWERS, getTowerStatsForLevel } from './towers.ts'
import { ENEMIES, getWaveDefinition } from './waves.ts'
import { advanceEnemyAlongPath, pickTarget, applyProjectileHit } from './combat.ts'

export interface TickContext {
  snap: { value: TdSnapshot }
  emit: (evt: TdEvent) => void
  notify: () => void
  nextId: () => number
  storage: { setBestScore(s: number): void; setBestWave(w: number): void }
}

export function tick(ctx: TickContext, rawDt: number): void {
  const { snap, emit, notify, nextId, storage } = ctx
  let s = snap.value
  if (s.phase !== 'playing') return
  const dt = Math.min(rawDt, 0.05) * s.gameSpeed
  const waypoints = s.map.waypoints

  // Spawn from queue
  let newQueue = [...s.spawnQueue]
  let newEnemies = [...s.enemies]
  if (newQueue.length > 0) {
    s = { ...s, spawnTimer: s.spawnTimer - dt }
    if (s.spawnTimer <= 0) {
      const spawned = newQueue[0]!
      const [sx, sy] = waypoints[0]!
      newEnemies.push({ ...spawned, x: sx, y: sy })
      newQueue.shift()
      const waveDef = getWaveDefinition(s.wave)
      let spawnInterval = 0.6
      for (const g of waveDef.groups) {
        if (g.enemyTypeId === spawned.typeId) { spawnInterval = g.interval; break }
      }
      s = { ...s, spawnTimer: spawnInterval }
    }
  }

  // Advance enemies
  const prevLen = newEnemies.length
  for (let i = newEnemies.length - 1; i >= 0; i--) {
    const e = newEnemies[i]!
    const result = advanceEnemyAlongPath(e, waypoints, dt)
    if (result.reachedEnd) {
      newEnemies.splice(i, 1)
    } else {
      newEnemies[i] = result.enemy
    }
  }
  if (newEnemies.length < prevLen) {
    s = { ...s, enemies: newEnemies, lives: s.lives - (prevLen - newEnemies.length) }
    emit({ type: 'LIFE_LOST' })
  } else {
    s = { ...s, enemies: newEnemies }
  }

  // Game over check
  if (s.lives <= 0) {
    const bs = Math.max(s.bestScore, s.score)
    s = { ...s, phase: 'gameover', score: s.score, bestScore: bs }
    storage.setBestScore(bs)
    emit({ type: 'GAME_OVER', score: s.score })
    snap.value = s
    notify()
    return
  }

  // Fire towers
  let newTowers = [...s.towers]
  let newProjectiles = [...s.projectiles]
  for (const t of newTowers) {
    if (t.cooldown > 0) {
      newTowers = newTowers.map(tw => tw.id === t.id ? { ...tw, cooldown: tw.cooldown - dt } : tw)
      continue
    }
    const def = TOWERS[t.typeId]
    if (!def) continue
    const stats = getTowerStatsForLevel(def, t.level)
    const target = pickTarget(t, newEnemies, t.targetPriority)
    if (target) {
      newTowers = newTowers.map(tw => tw.id === t.id ? { ...tw, cooldown: 1 / stats.fireRate } : tw)
      newProjectiles.push({
        id: nextId(), col: t.col, row: t.row, targetCol: Math.round(target.x), targetRow: Math.round(target.y),
        damage: stats.damage, speed: stats.projectileSpeed, color: def.color,
        splashRadius: def.splashRadius, slowFactor: def.slowFactor, slowDuration: def.slowDuration,
      })
      emit({ type: 'TOWER_SHOT' })
    }
  }

  // Move & resolve projectiles
  const finalProjectiles: typeof newProjectiles = []
  for (const p of newProjectiles) {
    const dx = p.targetCol - p.col
    const dy = p.targetRow - p.row
    const dist = Math.sqrt(dx * dx + dy * dy)
    if (dist <= p.speed * dt) {
      const hit = applyProjectileHit(p, newEnemies)
      newEnemies = hit.enemies
      for (let ei = newEnemies.length - 1; ei >= 0; ei--) {
        if (newEnemies[ei]!.hp <= 0) {
          const bounty = newEnemies[ei]!.bounty
          s = { ...s, score: s.score + bounty, gold: s.gold + bounty }
          emit({ type: 'ENEMY_KILLED', bounty, score: bounty })
          newEnemies.splice(ei, 1)
        }
      }
    } else {
      finalProjectiles.push({ ...p, col: p.col + (dx / dist) * p.speed * dt, row: p.row + (dy / dist) * p.speed * dt })
    }
  }

  // Update particles & floating texts
  s = {
    ...s, enemies: newEnemies, projectiles: finalProjectiles, spawnQueue: newQueue,
    towers: newTowers,
    particles: s.particles.map(p => ({ ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, life: p.life - dt })).filter(p => p.life > 0),
    floatingTexts: s.floatingTexts.map(f => ({ ...f, y: f.y - 0.5 * dt, life: f.life - dt })).filter(f => f.life > 0),
  }

  // Check wave clear
  if (s.waveActive && s.spawnQueue.length === 0 && newEnemies.length === 0) {
    s = { ...s, waveActive: false, waveCountdown: 3 }
    emit({ type: 'WAVE_CLEARED', wave: s.wave })
    if (s.wave >= 12) {
      const bs = Math.max(s.bestScore, s.score)
      const bw = Math.max(s.bestWave, s.wave)
      s = { ...s, phase: 'victory', bestScore: bs, bestWave: bw }
      storage.setBestScore(bs); storage.setBestWave(bw)
      emit({ type: 'VICTORY', score: s.score })
      snap.value = s
      notify()
      return
    }
  }

  // Wave countdown
  if (!s.waveActive && s.waveCountdown > 0) {
    s = { ...s, waveCountdown: s.waveCountdown - dt }
  }

  snap.value = s
  notify()
}
