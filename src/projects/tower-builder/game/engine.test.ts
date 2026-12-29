import { describe, it, expect, afterEach } from 'vitest'
import { createGameEngine, type GameEngine } from './engine.ts'
import type { GameFeatureLogic } from './featureTypes.ts'
import { createMemoryStorage } from './storage.ts'
import type { GameEvent } from './types.ts'

describe('headless GameEngine end-to-end simulation', () => {
  let engine: GameEngine | null = null

  afterEach(() => {
    engine?.dispose()
    engine = null
  })

  it('plays a full run: start -> perfect combo -> slice -> pause -> miss -> restart', () => {
    const storage = createMemoryStorage({ bestScore: 10, themeId: 'neon', modeId: 'classic' })
    engine = createGameEngine(storage)
    const events: GameEvent[] = []
    engine.onEvent((e) => events.push(e))

    expect(engine.getSnapshot().phase).toBe('title')
    expect(engine.getSnapshot().themeId).toBe('neon')

    engine.start()
    expect(engine.getSnapshot().phase).toBe('playing')

    for (let i = 0; i < 3; i++) {
      engine.setLiveMovingPos(0)
      engine.drop()
    }
    let snap = engine.getSnapshot()
    expect(snap.blocksBuilt).toBe(3)
    expect(snap.streak).toBe(3)
    expect(snap.maxCombo).toBe(3)
    expect(snap.score).toBe(18)
    expect(snap.comboGlow).toBe(true)
    expect(snap.perfectPulse).not.toBeNull()

    // Pause blocks drop inputs
    engine.pause()
    engine.setLiveMovingPos(5)
    engine.drop()
    expect(engine.getSnapshot().blocksBuilt).toBe(3)
    expect(engine.getSnapshot().phase).toBe('paused')

    // Resume and slice
    engine.resume()
    engine.setLiveMovingPos(1.0)
    engine.drop()
    snap = engine.getSnapshot()
    expect(snap.blocksBuilt).toBe(4)
    expect(snap.streak).toBe(0)
    expect(snap.score).toBe(19)
    expect(snap.falling.length).toBe(1)

    engine.removeFalling(snap.falling[0]!.id)
    expect(engine.getSnapshot().falling.length).toBe(0)

    // Miss triggers Game Over and persists best score
    engine.setLiveMovingPos(6.0)
    engine.drop()
    snap = engine.getSnapshot()
    expect(snap.phase).toBe('gameover')
    expect(snap.bestScore).toBe(19)
    expect(storage.getBestScore()).toBe(19)
    expect(events.some((e) => e.type === 'GAME_OVER' && e.isNewBest)).toBe(true)

    // Restart resets run state while preserving preferences & bestScore
    engine.restart()
    snap = engine.getSnapshot()
    expect(snap.phase).toBe('playing')
    expect(snap.gameKey).toBe(1)
    expect(snap.blocks.length).toBe(1)
    expect(snap.score).toBe(0)
    expect(snap.bestScore).toBe(19)
    expect(snap.themeId).toBe('neon')
  })

  it('persists mode, theme, and mute preferences through storage', () => {
    const storage = createMemoryStorage()
    engine = createGameEngine(storage)

    engine.setMode('turbo')
    engine.setTheme('sunset')
    engine.toggleMute()

    expect(storage.getModeId()).toBe('turbo')
    expect(storage.getThemeId()).toBe('sunset')
    expect(storage.getMuted()).toBe(true)

    engine.start()
    engine.setLiveMovingPos(0)
    engine.drop()
    expect(engine.getSnapshot().score).toBe(12)
  })

  it('runs pluggable GameFeatureLogic hooks (speed, score bonus, state, persistence, disabled flag)', () => {
    const storage = createMemoryStorage()
    const bonusFeature: GameFeatureLogic = {
      id: 'test-powerup',
      name: 'Test Powerup',
      initialState: { slowMo: true, coins: 0 },
      getSwingSpeedMultiplier: (ctx) =>
        ctx.getState({ slowMo: false, coins: 0 }).slowMo ? 0.5 : 1,
      getScoreBonus: (_ctx, res) => (res.isPerfect ? 25 : 0),
      onEvent(event, ctx) {
        if (event.type === 'BLOCK_PLACED' && event.isPerfect) {
          const prev = ctx.getState({ slowMo: true, coins: 0 })
          const nextCoins = prev.coins + 1
          ctx.setState({ ...prev, coins: nextCoins })
          ctx.storage.setJson('total_coins', nextCoins)
        }
      },
    }
    const disabledFeature: GameFeatureLogic = {
      id: 'disabled-feat',
      name: 'Disabled',
      enabled: false,
      getSwingSpeedMultiplier: () => 99,
      getScoreBonus: () => 999,
    }

    engine = createGameEngine(storage, [bonusFeature, disabledFeature])
    expect(engine.getSwingSpeedMultiplier()).toBe(0.5)

    engine.start()
    engine.setLiveMovingPos(0)
    engine.drop()

    // Base perfect (6) + feature bonus (25) = 31; disabled feature ignored
    expect(engine.getSnapshot().score).toBe(31)
    expect(engine.getFeatureState('test-powerup', { slowMo: false, coins: 0 }).coins).toBe(1)
    expect(storage.getJson('total_coins', 0)).toBe(1)

    // Restart resets per-run featureState cleanly while keeping persistent JSON storage
    engine.restart()
    expect(engine.getFeatureState('test-powerup', { slowMo: false, coins: 99 }).coins).toBe(0)
    expect(storage.getJson('total_coins', 0)).toBe(1)
  })

  it('supports mid-round settings changes, mid-round restart, and returning to title', () => {
    const storage = createMemoryStorage({ bestScore: 30, themeId: 'classic', modeId: 'classic' })
    engine = createGameEngine(storage)

    engine.start()
    engine.setLiveMovingPos(0)
    engine.drop()
    expect(engine.getSnapshot().score).toBe(6)

    // Pause mid-round and change theme + mode live
    engine.pause()
    engine.setTheme('neon')
    engine.setMode('turbo')
    expect(engine.getSnapshot().phase).toBe('paused')
    expect(engine.getSnapshot().themeId).toBe('neon')
    expect(engine.getSnapshot().modeId).toBe('turbo')

    // Mid-round restart resets score/blocks while keeping updated settings
    engine.restart()
    let snap = engine.getSnapshot()
    expect(snap.phase).toBe('playing')
    expect(snap.score).toBe(0)
    expect(snap.blocks.length).toBe(1)
    expect(snap.gameKey).toBe(1)
    expect(snap.themeId).toBe('neon')
    expect(snap.modeId).toBe('turbo')

    // Return to title resets run cleanly without losing bestScore or preferences
    engine.setLiveMovingPos(0)
    engine.drop()
    engine.returnToTitle()
    snap = engine.getSnapshot()
    expect(snap.phase).toBe('title')
    expect(snap.score).toBe(0)
    expect(snap.blocks.length).toBe(1)
    expect(snap.gameKey).toBe(2)
    expect(snap.bestScore).toBe(30)
    expect(snap.themeId).toBe('neon')
    expect(snap.modeId).toBe('turbo')
  })
})
