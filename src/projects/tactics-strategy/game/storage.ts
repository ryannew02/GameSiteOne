// src/projects/tactics-strategy/game/storage.ts

import { DEFAULT_MAP_ID } from './maps.ts'
import type { DifficultyId, TsStorage } from './types.ts'

const PREFIX = 'ts_'
const K_MAP = `${PREFIX}selected_map`
const K_DIFF = `${PREFIX}difficulty`
const K_MUTED = `${PREFIX}muted`
const K_WINS = `${PREFIX}wins`
const K_PLAYED = `${PREFIX}games_played`
const K_BEST_TURNS = `${PREFIX}best_turns_by_map`

function safeGet(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(key, value)
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function parseDifficulty(raw: string | null): DifficultyId {
  return raw === 'easy' || raw === 'hard' || raw === 'normal' ? raw : 'normal'
}

function parsePositiveInt(raw: string | null): number {
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0
}

function parseBestTurns(raw: string | null): Record<string, number> {
  if (!raw) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return {}
    const out: Record<string, number> = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = Math.floor(v)
    }
    return out
  } catch {
    return {}
  }
}

export const browserStorage: TsStorage = {
  getSelectedMapId: () => safeGet(K_MAP) ?? DEFAULT_MAP_ID,
  setSelectedMapId: (id) => safeSet(K_MAP, id),
  getDifficulty: () => parseDifficulty(safeGet(K_DIFF)),
  setDifficulty: (diff) => safeSet(K_DIFF, diff),
  getMuted: () => safeGet(K_MUTED) === '1',
  setMuted: (muted) => safeSet(K_MUTED, muted ? '1' : '0'),
  getWins: () => parsePositiveInt(safeGet(K_WINS)),
  setWins: (wins) => safeSet(K_WINS, String(Math.max(0, Math.floor(wins)))),
  getGamesPlayed: () => parsePositiveInt(safeGet(K_PLAYED)),
  setGamesPlayed: (count) => safeSet(K_PLAYED, String(Math.max(0, Math.floor(count)))),
  getBestTurnsByMap: () => parseBestTurns(safeGet(K_BEST_TURNS)),
  setBestTurnsForMap: (mapId, turns) => {
    if (!Number.isFinite(turns) || turns <= 0) return
    const next = parseBestTurns(safeGet(K_BEST_TURNS))
    const prev = next[mapId]
    if (prev === undefined || turns < prev) {
      next[mapId] = Math.floor(turns)
      safeSet(K_BEST_TURNS, JSON.stringify(next))
    }
  },
}

export interface MemoryStorageInit {
  selectedMapId?: string
  difficulty?: DifficultyId
  muted?: boolean
  wins?: number
  gamesPlayed?: number
  bestTurnsByMap?: Readonly<Record<string, number>>
}

export function createMemoryStorage(init?: MemoryStorageInit): TsStorage {
  let selectedMapId = init?.selectedMapId ?? DEFAULT_MAP_ID
  let difficulty: DifficultyId = init?.difficulty ?? 'normal'
  let muted = init?.muted ?? false
  let wins = init?.wins ?? 0
  let gamesPlayed = init?.gamesPlayed ?? 0
  const bestTurns: Record<string, number> = { ...(init?.bestTurnsByMap ?? {}) }

  return {
    getSelectedMapId: () => selectedMapId,
    setSelectedMapId: (id) => { selectedMapId = id },
    getDifficulty: () => difficulty,
    setDifficulty: (diff) => { difficulty = diff },
    getMuted: () => muted,
    setMuted: (m) => { muted = m },
    getWins: () => wins,
    setWins: (w) => { wins = Math.max(0, Math.floor(w)) },
    getGamesPlayed: () => gamesPlayed,
    setGamesPlayed: (c) => { gamesPlayed = Math.max(0, Math.floor(c)) },
    getBestTurnsByMap: () => ({ ...bestTurns }),
    setBestTurnsForMap: (mapId, turns) => {
      if (!Number.isFinite(turns) || turns <= 0) return
      const prev = bestTurns[mapId]
      if (prev === undefined || turns < prev) bestTurns[mapId] = Math.floor(turns)
    },
  }
}
