import { getTheme } from './themes.js'

/**
 * Explicit lifecycle phases prevent invalid boolean state combinations.
 */
export const PHASES = {
  TITLE: 'title',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAME_OVER: 'gameover',
}

/**
 * @typedef {Object} GameAppState
 * @property {'title'|'playing'|'paused'|'gameover'} phase
 * @property {number} gameKey
 * @property {number} score
 * @property {number} blocksBuilt
 * @property {number} bestScore
 * @property {number} streak
 * @property {number} maxCombo
 * @property {string} themeId
 */

export function createInitialAppState({ bestScore = 0, themeId = 'classic' } = {}) {
  return {
    phase: PHASES.TITLE,
    gameKey: 0,
    score: 0,
    blocksBuilt: 0,
    bestScore,
    streak: 0,
    maxCombo: 0,
    themeId: getTheme(themeId).id,
  }
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'START_GAME':
      return {
        ...state,
        phase: PHASES.PLAYING,
        score: 0,
        blocksBuilt: 0,
        streak: 0,
        maxCombo: 0,
      }

    case 'RESTART':
      return {
        ...state,
        phase: PHASES.PLAYING,
        gameKey: state.gameKey + 1,
        score: 0,
        blocksBuilt: 0,
        streak: 0,
        maxCombo: 0,
      }

    case 'PAUSE':
      if (state.phase !== PHASES.PLAYING) return state
      return { ...state, phase: PHASES.PAUSED }

    case 'RESUME':
      if (state.phase !== PHASES.PAUSED) return state
      return { ...state, phase: PHASES.PLAYING }

    case 'TOGGLE_PAUSE':
      if (state.phase === PHASES.PLAYING) return { ...state, phase: PHASES.PAUSED }
      if (state.phase === PHASES.PAUSED) return { ...state, phase: PHASES.PLAYING }
      return state

    case 'BLOCK_PLACED': {
      const { score, blocksBuilt, isPerfect, streak } = action
      return {
        ...state,
        score,
        blocksBuilt,
        streak,
        maxCombo: isPerfect ? Math.max(state.maxCombo, streak) : state.maxCombo,
      }
    }

    case 'GAME_OVER': {
      const finalScore = action.score ?? state.score
      const blocksBuilt = action.blocksBuilt ?? state.blocksBuilt
      return {
        ...state,
        phase: PHASES.GAME_OVER,
        score: finalScore,
        blocksBuilt,
        bestScore: Math.max(state.bestScore, finalScore),
      }
    }

    case 'SET_THEME':
      return {
        ...state,
        themeId: getTheme(action.themeId).id,
      }

    default:
      return state
  }
}
