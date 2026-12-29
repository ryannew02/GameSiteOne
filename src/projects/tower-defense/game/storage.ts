// src/projects/tower-defense/game/storage.ts

import type { TdStorage } from './types.ts'

const PREFIX = 'td_'

function readRaw(key: string, fallback: string): string {
  try {
    if (typeof localStorage === 'undefined') return fallback
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

function writeRaw(key: string, value: string | number | boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, String(value))
    }
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export const browserStorage: TdStorage = {
  getBestScore: () => parseInt(readRaw(`${PREFIX}bestScore`, '0'), 10) || 0,
  setBestScore: (score) => writeRaw(`${PREFIX}bestScore`, score),
  getBestWave: () => parseInt(readRaw(`${PREFIX}bestWave`, '0'), 10) || 0,
  setBestWave: (wave) => writeRaw(`${PREFIX}bestWave`, wave),
  getSelectedMapId: () => readRaw(`${PREFIX}selectedMapId`, 'meadow-bend'),
  setSelectedMapId: (id) => writeRaw(`${PREFIX}selectedMapId`, id),
  getMuted: () => readRaw(`${PREFIX}muted`, 'false') === 'true',
  setMuted: (muted) => writeRaw(`${PREFIX}muted`, muted),
}

/**
 * In-memory storage for deterministic unit & simulation tests.
 */
export function createMemoryStorage(
  initial?: Partial<{
    bestScore: number
    bestWave: number
    selectedMapId: string
    muted: boolean
  }>,
): TdStorage {
  let bestScore = initial?.bestScore ?? 0
  let bestWave = initial?.bestWave ?? 0
  let selectedMapId = initial?.selectedMapId ?? 'meadow-bend'
  let muted = initial?.muted ?? false

  return {
    getBestScore: () => bestScore,
    setBestScore: (s) => { bestScore = s },
    getBestWave: () => bestWave,
    setBestWave: (w) => { bestWave = w },
    getSelectedMapId: () => selectedMapId,
    setSelectedMapId: (id) => { selectedMapId = id },
    getMuted: () => muted,
    setMuted: (m) => { muted = m },
  }
}
