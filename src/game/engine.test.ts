import { describe, it, expect, afterEach } from 'vitest'
import { createGameEngine, type GameEngine } from './engine.ts'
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

    // Start game
    engine.start()
    expect(engine.getSnapshot().phase).toBe('playing')

    // 3 consecutive perfect drops trigger combo glow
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
    expect(engine.getSnapshot().phase).toBe('paused')
    engine.setLiveMovingPos(5)
    engine.drop()
    expect(engine.getSnapshot().blocksBuilt).toBe(3)
    expect(engine.getSnapshot().phase).toBe('paused')

    // Resume and perform a partial slice
    engine.resume()
    engine.setLiveMovingPos(1.0)
    engine.drop()
    snap = engine.getSnapshot()
    expect(snap.blocksBuilt).toBe(4)
    expect(snap.streak).toBe(0)
    expect(snap.score).toBe(19)
    expect(snap.falling.length).toBe(1)

    // Remove falling piece cleanly
    engine.removeFalling(snap.falling[0]!.id)
    expect(engine.getSnapshot().falling.length).toBe(0)

    // Miss triggers Game Over and persists new high score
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
    expect(snap.streak).toBe(0)
    expect(snap.maxCombo).toBe(0)
    expect(snap.falling.length).toBe(0)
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
    // Turbo mode doubles score: (1 + 5) * 2 = 12
    expect(engine.getSnapshot().score).toBe(12)
  })
})
