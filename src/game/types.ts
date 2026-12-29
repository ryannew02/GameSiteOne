export type Axis = 'x' | 'z'

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover'

export interface TowerBlock {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  color: string
}

export interface FallingPieceData {
  id: number
  pos: [number, number, number]
  w: number
  h: number
  d: number
  color: string
  side: 1 | -1
  axis: Axis
}

export interface PerfectPulseData {
  id: number
  x: number
  y: number
  z: number
  w: number
  d: number
}

export interface ThemeDefinition {
  id: string
  label: string
  platformColor: string
  rimLightColor: string
  hemiSkyColor: string
  hemiGroundColor: string
  skyBaseHue: number
  skySaturation: number
  skyLightness: number
  blockColor: (layerIndex: number) => string
}

export interface GameModeDefinition {
  id: string
  label: string
  description: string
  baseSpeed: number
  speedStep: number
  maxSpeedMult: number
  perfectThreshold: number
  comboThreshold: number
  comboExpansion: number
  scoreMultiplier: number
}

export interface DropResolution {
  isGameOver: boolean
  isPerfect: boolean
  newStreak: number
  comboLevel: number
  newScore: number
  placedBlock: TowerBlock | null
  overhangPiece: Omit<FallingPieceData, 'id'> | null
  isHeavySlice: boolean
}

export interface GameSnapshot {
  phase: GamePhase
  gameKey: number
  blocks: readonly TowerBlock[]
  falling: readonly FallingPieceData[]
  perfectPulse: PerfectPulseData | null
  comboGlow: boolean
  dir: 1 | -1
  score: number
  blocksBuilt: number
  streak: number
  maxCombo: number
  bestScore: number
  themeId: string
  modeId: string
  muted: boolean
  webglLost: boolean
  /** Namespaced per-feature state keyed by feature `id`. */
  featureState: Readonly<Record<string, unknown>>
}

export type GameEvent =
  | { type: 'BLOCK_PLACED'; isPerfect: boolean; streak: number; comboLevel: number }
  | { type: 'SLICE'; isHeavy: boolean }
  | { type: 'GAME_OVER'; finalScore: number; blocksBuilt: number; isNewBest: boolean }
  | { type: 'UI_CLICK' }
  | { type: 'FEATURE_EVENT'; featureId: string; name: string; payload?: unknown }

export interface ToneOptions {
  freq: number
  endFreq?: number
  duration?: number
  type?: OscillatorType
  volume?: number
}

export interface GameStorage {
  getBestScore: () => number
  setBestScore: (score: number) => void
  getMuted: () => boolean
  setMuted: (muted: boolean) => void
  getThemeId: () => string
  setThemeId: (themeId: string) => void
  getModeId: () => string
  setModeId: (modeId: string) => void
  getJson: <T>(key: string, fallback: T) => T
  setJson: <T>(key: string, value: T) => void
}
