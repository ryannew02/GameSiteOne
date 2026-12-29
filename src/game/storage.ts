import type { GameStorage } from './types.ts'

const KEYS = {
  BEST_SCORE: 'tower_best',
  MUTED: 'tower_muted',
  THEME_ID: 'tower_theme',
  MODE_ID: 'tower_mode',
} as const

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

export const browserStorage: GameStorage = {
  getBestScore: () => parseInt(readRaw(KEYS.BEST_SCORE, '0'), 10) || 0,
  setBestScore: (score) => writeRaw(KEYS.BEST_SCORE, score),
  getMuted: () => readRaw(KEYS.MUTED, 'false') === 'true',
  setMuted: (muted) => writeRaw(KEYS.MUTED, muted),
  getThemeId: () => readRaw(KEYS.THEME_ID, 'classic'),
  setThemeId: (themeId) => writeRaw(KEYS.THEME_ID, themeId),
  getModeId: () => readRaw(KEYS.MODE_ID, 'classic'),
  setModeId: (modeId) => writeRaw(KEYS.MODE_ID, modeId),
  getJson<T>(key: string, fallback: T): T {
    try {
      const raw = readRaw(`tower_feat_${key}`, '')
      return raw ? (JSON.parse(raw) as T) : fallback
    } catch {
      return fallback
    }
  },
  setJson<T>(key: string, value: T): void {
    try {
      writeRaw(`tower_feat_${key}`, JSON.stringify(value))
    } catch {
      // Ignore serialization errors
    }
  },
}

/**
 * In-memory storage for deterministic unit & simulation tests.
 */
export function createMemoryStorage(initial?: Partial<{
  bestScore: number
  muted: boolean
  themeId: string
  modeId: string
}>): GameStorage {
  let bestScore = initial?.bestScore ?? 0
  let muted = initial?.muted ?? false
  let themeId = initial?.themeId ?? 'classic'
  let modeId = initial?.modeId ?? 'classic'
  const jsonMap = new Map<string, unknown>()

  return {
    getBestScore: () => bestScore,
    setBestScore: (s) => { bestScore = s },
    getMuted: () => muted,
    setMuted: (m) => { muted = m },
    getThemeId: () => themeId,
    setThemeId: (t) => { themeId = t },
    getModeId: () => modeId,
    setModeId: (m) => { modeId = m },
    getJson<T>(key: string, fallback: T): T {
      return jsonMap.has(key) ? (jsonMap.get(key) as T) : fallback
    },
    setJson<T>(key: string, value: T): void {
      jsonMap.set(key, value)
    },
  }
}
