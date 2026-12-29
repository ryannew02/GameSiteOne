// src/projects/tower-defense/game/types.ts

export type TdPhase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover'

export type TowerTypeId = 'arrow' | 'cannon' | 'frost' | 'laser'

export type EnemyTypeId = 'scout' | 'soldier' | 'tank' | 'boss'

export type TargetPriority = 'first' | 'closest' | 'strongest'

export type GridCoord = readonly [number, number]

// ── Map Definition ──────────────────────────────────────────────

export interface MapDefinition {
  readonly id: string
  readonly name: string
  readonly cols: number
  readonly rows: number
  readonly waypoints: readonly GridCoord[]
}

// ── Tower Definition ────────────────────────────────────────────

export interface TowerDefinition {
  readonly typeId: TowerTypeId
  readonly name: string
  readonly cost: number
  readonly range: number
  readonly damage: number
  readonly fireRate: number
  readonly projectileSpeed: number
  readonly color: string
  readonly splashRadius?: number
  readonly slowFactor?: number
  readonly slowDuration?: number
  readonly dotDamage?: number
  readonly dotDuration?: number
}

export interface TowerInstance {
  readonly id: number
  readonly typeId: TowerTypeId
  readonly col: number
  readonly row: number
  readonly level: number
  readonly targetPriority: TargetPriority
  readonly cooldown: number
  readonly totalInvested: number
}

// ── Enemy Definition ────────────────────────────────────────────

export interface EnemyDefinition {
  readonly typeId: EnemyTypeId
  readonly hp: number
  readonly speed: number
  readonly bounty: number
  readonly color: string
  readonly size: number
}

export interface EnemyInstance {
  readonly id: number
  readonly typeId: EnemyTypeId
  readonly hp: number
  readonly maxHp: number
  readonly speed: number
  readonly bounty: number
  readonly color: string
  readonly size: number
  readonly pathProgress: number
  readonly x: number
  readonly y: number
  readonly slowTimer: number
  readonly slowFactor?: number
  readonly dotRemaining?: number
  readonly dotAccum?: number
  readonly dotDamageRate?: number
}

// ── Projectile ──────────────────────────────────────────────────

export interface Projectile {
  readonly id: number
  readonly col: number
  readonly row: number
  readonly targetCol: number
  readonly targetRow: number
  readonly targetEnemyId?: number
  readonly damage: number
  readonly speed: number
  readonly color: string
  readonly splashRadius?: number
  readonly slowFactor?: number
  readonly slowDuration?: number
  readonly dotDamage?: number
  readonly dotDuration?: number
}

// ── FX ──────────────────────────────────────────────────────────

export interface Particle {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly vx: number
  readonly vy: number
  readonly life: number
  readonly maxLife: number
  readonly color: string
}

export interface FloatingText {
  readonly id: number
  readonly x: number
  readonly y: number
  readonly text: string
  readonly color: string
  readonly life: number
}

// ── Wave Definition ─────────────────────────────────────────────

export interface WaveGroup {
  readonly enemyTypeId: EnemyTypeId
  readonly count: number
  readonly interval: number
}

export interface WaveDefinition {
  readonly waveNumber: number
  readonly groups: readonly WaveGroup[]
}

// ── Snapshot ────────────────────────────────────────────────────

export interface TdSnapshot {
  readonly phase: TdPhase
  readonly mapId: string
  readonly map: MapDefinition
  readonly gold: number
  readonly lives: number
  readonly score: number
  readonly wave: number
  readonly isEndless: boolean
  readonly gameSpeed: 1 | 2
  readonly muted: boolean
  readonly selectedBuildType: TowerTypeId | null
  readonly selectedTowerId: number | null
  readonly selectedPriority: TargetPriority
  readonly towers: readonly TowerInstance[]
  readonly enemies: readonly EnemyInstance[]
  readonly projectiles: readonly Projectile[]
  readonly particles: readonly Particle[]
  readonly floatingTexts: readonly FloatingText[]
  readonly spawnQueue: readonly EnemyInstance[]
  readonly spawnTimer: number
  readonly waveActive: boolean
  readonly waveCountdown: number
  readonly bestScore: number
  readonly bestWave: number
  readonly restartCooldown: number
}

// ── Events ──────────────────────────────────────────────────────

export type TdEvent =
  | { type: 'TOWER_BUILT'; cost: number }
  | { type: 'TOWER_UPGRADED'; cost: number }
  | { type: 'TOWER_SOLD'; refund: number }
  | { type: 'TOWER_SHOT' }
  | { type: 'ENEMY_KILLED'; bounty: number; score: number }
  | { type: 'LIFE_LOST' }
  | { type: 'WAVE_STARTED' }
  | { type: 'WAVE_CLEARED'; wave: number }
  | { type: 'VICTORY'; score: number }
  | { type: 'GAME_OVER'; score: number }
  | { type: 'EARLY_BONUS'; bonus: number }
  | { type: 'TOWER_PLACED'; towerId: number }

// ── Storage ─────────────────────────────────────────────────────

export interface TdStorage {
  getBestScore(): number
  setBestScore(score: number): void
  getBestWave(): number
  setBestWave(wave: number): void
  getSelectedMapId(): string
  setSelectedMapId(id: string): void
  getMuted(): boolean
  setMuted(muted: boolean): void
}
