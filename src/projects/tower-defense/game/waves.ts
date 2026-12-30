// src/projects/tower-defense/game/waves.ts

import type { EnemyDefinition, EnemyTypeId, WaveDefinition, WaveGroup } from './types.ts'

export const ENEMIES: Readonly<Record<EnemyTypeId, EnemyDefinition>> = {
  scout: {
    typeId: 'scout',
    hp: 28,
    speed: 3,
    bounty: 6,
    color: '#e0e040',
    size: 0.3,
  },
  soldier: {
    typeId: 'soldier',
    hp: 60,
    speed: 1.9,
    bounty: 10,
    color: '#e06040',
    size: 0.35,
  },
  tank: {
    typeId: 'tank',
    hp: 200,
    speed: 1,
    bounty: 22,
    color: '#808080',
    size: 0.4,
  },
  boss: {
    typeId: 'boss',
    hp: 750,
    speed: 0.65,
    bounty: 75,
    color: '#c02020',
    size: 0.5,
  },
}

function wg(typeId: EnemyTypeId, count: number, interval = 0.6): WaveGroup {
  return { enemyTypeId: typeId, count, interval }
}

const WAVE_PATTERNS: Readonly<Record<number, WaveGroup[]>> = {
  1: [wg('scout', 5)],
  2: [wg('scout', 7)],
  3: [wg('scout', 4), wg('soldier', 3)],
  4: [wg('soldier', 6)],
  5: [wg('scout', 5), wg('soldier', 4), wg('tank', 1)],
  6: [wg('soldier', 5), wg('tank', 3), wg('boss', 1)],
  7: [wg('scout', 8), wg('soldier', 5)],
  8: [wg('soldier', 8), wg('tank', 4)],
  9: [wg('scout', 6), wg('tank', 5), wg('boss', 1)],
  10: [wg('soldier', 10), wg('tank', 5), wg('boss', 2)],
  11: [wg('scout', 10), wg('soldier', 8), wg('tank', 4)],
  12: [wg('soldier', 8), wg('tank', 6), wg('boss', 3)],
}

export function getWaveDefinition(waveNumber: number): WaveDefinition {
  const base = WAVE_PATTERNS[waveNumber]
  if (base) return { waveNumber, groups: base }

  // Endless scaling (wave 13+)
  const scale = 1 + (waveNumber - 12) * 0.2
  const groups: WaveGroup[] = []
  groups.push(wg('scout', Math.round(5 * scale), 0.5))
  if (waveNumber >= 14) groups.push(wg('soldier', Math.round(4 * scale), 0.5))
  if (waveNumber >= 15) groups.push(wg('tank', Math.round(2 * scale), 0.8))
  if (waveNumber % 3 === 0) groups.push(wg('boss', 1, 1.2))
  return { waveNumber, groups }
}

const ENEMY_LABELS: Readonly<Record<EnemyTypeId, string>> = {
  scout: 'Scout',
  soldier: 'Soldier',
  tank: 'Tank',
  boss: 'Boss',
}

export function formatWavePreview(waveNumber: number): string {
  const wave = getWaveDefinition(waveNumber)
  return wave.groups.map((g) => `${g.count}× ${ENEMY_LABELS[g.enemyTypeId]}`).join(', ')
}
