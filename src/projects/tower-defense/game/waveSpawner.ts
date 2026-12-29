// src/projects/tower-defense/game/waveSpawner.ts

import { TOTAL_CAMPAIGN_WAVES } from './constants.ts'
import type { EnemyInstance, GridCoord, TdEvent, TdSnapshot, TdStorage } from './types.ts'
import { ENEMIES, getWaveDefinition } from './waves.ts'

export const FIRST_WAVE_COUNTDOWN_SEC = 5
export const NEXT_WAVE_COUNTDOWN_SEC = 3

export interface TickContext {
  snap: { value: TdSnapshot }
  emit: (evt: TdEvent) => void
  notify: () => void
  nextId: () => number
  storage: Pick<TdStorage, 'setBestScore' | 'setBestWave'>
}

export function buildWaveSpawnQueue(
  waveNumber: number,
  spawnCoord: GridCoord,
  nextId: () => number,
): EnemyInstance[] {
  const waveDef = getWaveDefinition(waveNumber)
  const endlessLevel = Math.max(0, waveNumber - TOTAL_CAMPAIGN_WAVES)
  const hpScale = Math.pow(1.22, endlessLevel)
  const bountyScale = 1 + endlessLevel * 0.08
  const queue: EnemyInstance[] = []

  for (const group of waveDef.groups) {
    const def = ENEMIES[group.enemyTypeId]
    const scaledHp = Math.round(def.hp * hpScale)
    const scaledBounty = Math.max(1, Math.round(def.bounty * bountyScale))
    for (let i = 0; i < group.count; i++) {
      queue.push({
        id: nextId(),
        typeId: def.typeId,
        hp: scaledHp,
        maxHp: scaledHp,
        speed: def.speed,
        bounty: scaledBounty,
        color: def.color,
        size: def.size,
        pathProgress: 0,
        x: spawnCoord[0],
        y: spawnCoord[1],
        slowTimer: 0,
      })
    }
  }
  return queue
}

export function getSpawnInterval(
  waveNumber: number,
  typeId: EnemyInstance['typeId'],
): number {
  const waveDef = getWaveDefinition(waveNumber)
  const match = waveDef.groups.find((g) => g.enemyTypeId === typeId)
  return match ? match.interval : 0.6
}

export function startWave(ctx: TickContext, s: TdSnapshot): TdSnapshot {
  const spawnCoord = s.map.waypoints[0]
  if (!spawnCoord) return s
  const nextWave = s.wave + 1
  const queue = buildWaveSpawnQueue(nextWave, spawnCoord, ctx.nextId)
  const bestWave = Math.max(s.bestWave, nextWave)
  ctx.storage.setBestWave(bestWave)
  ctx.emit({ type: 'WAVE_STARTED' })
  return {
    ...s,
    wave: nextWave,
    bestWave,
    waveActive: true,
    waveCountdown: 0,
    spawnQueue: queue,
    spawnTimer: 0,
  }
}
