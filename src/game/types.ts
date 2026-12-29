export type Axis = 'x' | 'z'

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover'

export type ThemeId = 'classic' | 'neon' | 'sunset'

export type ModeId = 'zen' | 'classic' | 'turbo'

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
  id: ThemeId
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
  id: ModeId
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
  themeId: ThemeId
  modeId: ModeId
  muted: boolean
  webglLost: boolean
}

export type GameEvent =
  | { type: 'BLOCK_PLACED'; isPerfect: boolean; streak: number; comboLevel: number }
  | { type: 'SLICE'; isHeavy: boolean }
  | { type: 'GAME_OVER'; finalScore: number; blocksBuilt: number; isNewBest: boolean }
  | { type: 'UI_CLICK' }

export interface GameStorage {
  getBestScore: () => number
  setBestScore: (score: number) => void
  getMuted: () => boolean
  setMuted: (muted: boolean) => void
  getThemeId: () => string
  setThemeId: (themeId: string) => void
  getModeId: () => string
  setModeId: (modeId: string) => void
}
