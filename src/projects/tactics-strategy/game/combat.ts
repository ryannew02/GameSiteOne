// src/projects/tactics-strategy/game/combat.ts

import { DIFFICULTIES, MIN_ATTACK_DAMAGE } from './constants.ts'
import { getTileAt } from './maps.ts'
import { manhattan } from './pathfinding.ts'
import { TERRAIN } from './terrain.ts'
import type { CombatForecast, DifficultyId, MapDef, UnitInstance } from './types.ts'
import { UNITS } from './units.ts'

export interface AttackResult {
  readonly units: readonly UnitInstance[]
  readonly forecast: CombatForecast
  readonly attackerDefeated: boolean
  readonly defenderDefeated: boolean
}

export interface HealResult {
  readonly units: readonly UnitInstance[]
  readonly healedAmount: number
}

function getTerrainDefense(map: MapDef, col: number, row: number): number {
  const tile = getTileAt(map, col, row)
  return tile ? TERRAIN[tile].defenseBonus : 0
}

function calcDamage(
  atkBase: number,
  isEnemyAttacker: boolean,
  defenderDef: number,
  terrainBonus: number,
  diff: DifficultyId,
): number {
  const scaledAtk = isEnemyAttacker
    ? Math.round(atkBase * DIFFICULTIES[diff].enemyAtkMult)
    : atkBase
  return Math.max(MIN_ATTACK_DAMAGE, scaledAtk - defenderDef - terrainBonus)
}

export function previewAttack(
  attacker: UnitInstance,
  defender: UnitInstance,
  map: MapDef,
  diff: DifficultyId,
): CombatForecast {
  const aDef = UNITS[attacker.typeId]
  const dDef = UNITS[defender.typeId]
  const defenderTerrainBonus = getTerrainDefense(map, defender.col, defender.row)
  const damage = calcDamage(aDef.atk, attacker.faction === 'enemy', dDef.def, defenderTerrainBonus, diff)
  const defenderSurvives = defender.hp - damage > 0
  const dist = manhattan(attacker, defender)
  const inCounterRange = dist >= dDef.minRange && dist <= dDef.maxRange
  const willCounter = defenderSurvives && inCounterRange
  const attackerTerrainBonus = getTerrainDefense(map, attacker.col, attacker.row)
  const counterDamage = willCounter
    ? calcDamage(dDef.atk, defender.faction === 'enemy', aDef.def, attackerTerrainBonus, diff)
    : 0

  return {
    attackerId: attacker.id,
    defenderId: defender.id,
    damage,
    defenderSurvives,
    willCounter,
    counterDamage,
    defenderTerrainBonus,
  }
}

export function resolveAttack(
  units: readonly UnitInstance[],
  attackerId: number,
  defenderId: number,
  map: MapDef,
  diff: DifficultyId,
): AttackResult | null {
  const attacker = units.find((u) => u.id === attackerId && u.hp > 0)
  const defender = units.find((u) => u.id === defenderId && u.hp > 0)
  if (!attacker || !defender || attacker.faction === defender.faction) return null

  const forecast = previewAttack(attacker, defender, map, diff)
  const defenderHp = Math.max(0, defender.hp - forecast.damage)
  const attackerHp = forecast.willCounter
    ? Math.max(0, attacker.hp - forecast.counterDamage)
    : attacker.hp

  const nextUnits: UnitInstance[] = []
  for (const u of units) {
    if (u.id === defender.id) {
      if (defenderHp > 0) nextUnits.push({ ...u, hp: defenderHp })
    } else if (u.id === attacker.id) {
      if (attackerHp > 0) nextUnits.push({ ...u, hp: attackerHp, acted: true, moved: true })
    } else {
      nextUnits.push(u)
    }
  }

  return {
    units: nextUnits,
    forecast,
    attackerDefeated: attackerHp <= 0,
    defenderDefeated: defenderHp <= 0,
  }
}

export function resolveHeal(
  units: readonly UnitInstance[],
  healerId: number,
  allyId: number,
): HealResult | null {
  const healer = units.find((u) => u.id === healerId && u.hp > 0)
  const ally = units.find((u) => u.id === allyId && u.hp > 0)
  if (!healer || !ally || healer.faction !== ally.faction || healer.id === ally.id) return null
  const amount = UNITS[healer.typeId].healAmount ?? 0
  if (amount <= 0) return null

  const nextHp = Math.min(ally.maxHp, ally.hp + amount)
  const healedAmount = nextHp - ally.hp
  const nextUnits = units.map((u) => {
    if (u.id === healer.id) return { ...u, acted: true, moved: true }
    if (u.id === ally.id) return { ...u, hp: nextHp }
    return u
  })

  return { units: nextUnits, healedAmount }
}

export function checkOutcome(
  units: readonly UnitInstance[],
  map: MapDef,
): 'victory' | 'defeat' | null {
  const alivePlayers = units.filter((u) => u.faction === 'player' && u.hp > 0)
  const aliveEnemies = units.filter((u) => u.faction === 'enemy' && u.hp > 0)
  if (aliveEnemies.length === 0) return 'victory'
  if (alivePlayers.length === 0) return 'defeat'
  if (alivePlayers.some((u) => u.col === map.enemyHq.col && u.row === map.enemyHq.row)) {
    return 'victory'
  }
  if (aliveEnemies.some((u) => u.col === map.playerHq.col && u.row === map.playerHq.row)) {
    return 'defeat'
  }
  return null
}
