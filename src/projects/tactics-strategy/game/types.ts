// src/projects/tactics-strategy/game/types.ts

export type TsPhase = 'title' | 'playerTurn' | 'enemyTurn' | 'paused' | 'victory' | 'defeat'

export type Faction = 'player' | 'enemy'

export type TerrainId =
  | 'plains'
  | 'forest'
  | 'hill'
  | 'water'
  | 'fortress'
  | 'hqPlayer'
  | 'hqEnemy'

export type UnitTypeId = 'infantry' | 'archer' | 'cavalry' | 'heavy' | 'healer'

export type DifficultyId = 'easy' | 'normal' | 'hard'

export interface GridCoord {
  readonly col: number
  readonly row: number
}

export interface DifficultyDef {
  readonly id: DifficultyId
  readonly label: string
  readonly description: string
  readonly enemyAtkMult: number
  readonly enemyHpMult: number
  readonly aggression: number
}

export interface TerrainDef {
  readonly id: TerrainId
  readonly label: string
  readonly moveCost: number
  readonly defenseBonus: number
  readonly passable: boolean
  readonly color: string
}

export interface UnitDef {
  readonly typeId: UnitTypeId
  readonly label: string
  readonly maxHp: number
  readonly atk: number
  readonly def: number
  readonly mov: number
  readonly minRange: number
  readonly maxRange: number
  readonly healRange?: number
  readonly healAmount?: number
}

export interface UnitInstance {
  readonly id: number
  readonly typeId: UnitTypeId
  readonly faction: Faction
  readonly col: number
  readonly row: number
  readonly hp: number
  readonly maxHp: number
  readonly acted: boolean
  readonly moved: boolean
}

export interface SquadSpawn {
  readonly typeId: UnitTypeId
  readonly faction: Faction
  readonly col: number
  readonly row: number
}

export interface MapDef {
  readonly id: string
  readonly name: string
  readonly cols: number
  readonly rows: number
  readonly tiles: readonly (readonly TerrainId[])[]
  readonly playerHq: GridCoord
  readonly enemyHq: GridCoord
  readonly spawns: readonly SquadSpawn[]
}

export interface MoveUndo {
  readonly unitId: number
  readonly fromCol: number
  readonly fromRow: number
  readonly wasMoved: boolean
}

export interface FloatingNotice {
  readonly id: number
  readonly col: number
  readonly row: number
  readonly text: string
  readonly color: string
  readonly life: number
  readonly maxLife: number
}

export interface CombatForecast {
  readonly attackerId: number
  readonly defenderId: number
  readonly damage: number
  readonly defenderSurvives: boolean
  readonly willCounter: boolean
  readonly counterDamage: number
  readonly defenderTerrainBonus: number
}

export interface TsSnapshot {
  readonly phase: TsPhase
  readonly pausedFromPhase: 'playerTurn' | 'enemyTurn'
  readonly mapId: string
  readonly map: MapDef
  readonly difficulty: DifficultyId
  readonly turn: number
  readonly cursor: GridCoord
  readonly selectedUnitId: number | null
  readonly reachableTiles: readonly GridCoord[]
  readonly attackableIds: readonly number[]
  readonly healableIds: readonly number[]
  readonly movePath: readonly GridCoord[]
  readonly hoveredEnemyId: number | null
  readonly forecast: CombatForecast | null
  readonly moveUndo: MoveUndo | null
  readonly units: readonly UnitInstance[]
  readonly notices: readonly FloatingNotice[]
  readonly aiStepTimer: number
  readonly turnBannerText: string | null
  readonly turnBannerMs: number
  readonly playerUnitsLost: number
  readonly muted: boolean
  readonly wins: number
  readonly gamesPlayed: number
  readonly bestTurnsByMap: Readonly<Record<string, number>>
}

export type TsEvent =
  | { type: 'SELECT' }
  | { type: 'MOVE' }
  | { type: 'ATTACK'; damage: number; counter: number; defeated: boolean }
  | { type: 'HEAL'; amount: number }
  | { type: 'UNIT_DEFEATED'; faction: Faction }
  | { type: 'HQ_CAPTURED'; faction: Faction }
  | { type: 'TURN_START'; faction: Faction; turn: number }
  | { type: 'VICTORY'; turns: number }
  | { type: 'DEFEAT'; turns: number }

export interface TsStorage {
  getSelectedMapId(): string
  setSelectedMapId(id: string): void
  getDifficulty(): DifficultyId
  setDifficulty(diff: DifficultyId): void
  getMuted(): boolean
  setMuted(muted: boolean): void
  getWins(): number
  setWins(wins: number): void
  getGamesPlayed(): number
  setGamesPlayed(count: number): void
  getBestTurnsByMap(): Readonly<Record<string, number>>
  setBestTurnsForMap(mapId: string, turns: number): void
}
