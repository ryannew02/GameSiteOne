// src/projects/tactics-strategy/game/constants.ts

import type { DifficultyDef, DifficultyId } from './types.ts'

export const RESTART_COOLDOWN_MS = 400
export const AI_STEP_INTERVAL_SEC = 0.45
export const TURN_BANNER_MS = 950
export const MAX_DT_SEC = 0.05
export const NOTICE_DURATION_SEC = 1.05
export const MIN_ATTACK_DAMAGE = 2

export const DIFFICULTY_LIST: readonly DifficultyDef[] = [
  {
    id: 'easy',
    label: 'Easy',
    description: 'Softer enemy strikes for learning terrain & ranges.',
    enemyAtkMult: 0.85,
    enemyHpMult: 0.9,
    aggression: 0.8,
  },
  {
    id: 'normal',
    label: 'Normal',
    description: 'Balanced tactical duel with symmetric squad stats.',
    enemyAtkMult: 1.0,
    enemyHpMult: 1.0,
    aggression: 1.0,
  },
  {
    id: 'hard',
    label: 'Hard',
    description: 'Stronger, relentless AI favoring kills and HQ threats.',
    enemyAtkMult: 1.15,
    enemyHpMult: 1.1,
    aggression: 1.25,
  },
]

export const DIFFICULTIES: Readonly<Record<DifficultyId, DifficultyDef>> = {
  easy: DIFFICULTY_LIST[0]!,
  normal: DIFFICULTY_LIST[1]!,
  hard: DIFFICULTY_LIST[2]!,
}
