import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { PHASES, createInitialAppState, gameReducer } from './reducer.js'
import { THEME_LIST, getTheme, getSkyColorForBlocks } from './themes.js'

describe('gameReducer state machine', () => {
  it('starts in TITLE with persisted bestScore and validated theme', () => {
    const state = createInitialAppState({ bestScore: 42, themeId: 'neon' })
    assert.equal(state.phase, PHASES.TITLE)
    assert.equal(state.bestScore, 42)
    assert.equal(state.themeId, 'neon')

    const fallback = createInitialAppState({ themeId: 'nonexistent' })
    assert.equal(fallback.themeId, 'classic')
  })

  it('transitions TITLE -> PLAYING -> PAUSED -> PLAYING cleanly', () => {
    let state = createInitialAppState()
    state = gameReducer(state, { type: 'START_GAME' })
    assert.equal(state.phase, PHASES.PLAYING)

    state = gameReducer(state, { type: 'TOGGLE_PAUSE' })
    assert.equal(state.phase, PHASES.PAUSED)

    state = gameReducer(state, { type: 'TOGGLE_PAUSE' })
    assert.equal(state.phase, PHASES.PLAYING)
  })

  it('ignores pause actions outside PLAYING/PAUSED', () => {
    const title = createInitialAppState()
    assert.equal(gameReducer(title, { type: 'PAUSE' }).phase, PHASES.TITLE)
    assert.equal(gameReducer(title, { type: 'TOGGLE_PAUSE' }).phase, PHASES.TITLE)
  })

  it('tracks score, blocksBuilt, streak, maxCombo, and high score', () => {
    let state = gameReducer(createInitialAppState({ bestScore: 5 }), { type: 'START_GAME' })
    state = gameReducer(state, {
      type: 'BLOCK_PLACED',
      score: 6,
      blocksBuilt: 1,
      isPerfect: true,
      streak: 1,
    })
    state = gameReducer(state, {
      type: 'BLOCK_PLACED',
      score: 12,
      blocksBuilt: 2,
      isPerfect: true,
      streak: 2,
    })
    assert.equal(state.score, 12)
    assert.equal(state.blocksBuilt, 2)
    assert.equal(state.maxCombo, 2)

    state = gameReducer(state, { type: 'GAME_OVER', score: 12, blocksBuilt: 2 })
    assert.equal(state.phase, PHASES.GAME_OVER)
    assert.equal(state.bestScore, 12)
  })

  it('increments gameKey and resets run stats on RESTART while keeping bestScore & theme', () => {
    let state = createInitialAppState({ bestScore: 20, themeId: 'sunset' })
    state = gameReducer(state, { type: 'START_GAME' })
    state = gameReducer(state, { type: 'GAME_OVER', score: 25, blocksBuilt: 8 })
    state = gameReducer(state, { type: 'RESTART' })

    assert.equal(state.phase, PHASES.PLAYING)
    assert.equal(state.gameKey, 1)
    assert.equal(state.score, 0)
    assert.equal(state.blocksBuilt, 0)
    assert.equal(state.maxCombo, 0)
    assert.equal(state.bestScore, 25)
    assert.equal(state.themeId, 'sunset')
  })
})

describe('visual themes registry', () => {
  it('provides valid colors and sky strings for every registered theme', () => {
    assert.ok(THEME_LIST.length >= 3)
    for (const theme of THEME_LIST) {
      assert.equal(getTheme(theme.id).id, theme.id)
      assert.match(theme.blockColor(0), /^hsl\(/)
      assert.match(getSkyColorForBlocks(theme, 20), /^hsl\(/)
    }
  })
})
