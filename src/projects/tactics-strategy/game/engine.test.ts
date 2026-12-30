// src/projects/tactics-strategy/game/engine.test.ts
import { describe, expect, it } from 'vitest'
import { AI_STEP_INTERVAL_SEC } from './constants.ts'
import { createTacticsEngine } from './engine.ts'
import { createMemoryStorage } from './storage.ts'

function makeEngine(opts?: { mapId?: string; difficulty?: 'easy' | 'normal' | 'hard'; muted?: boolean }) {
  const storage = createMemoryStorage({
    selectedMapId: opts?.mapId ?? 'crossroads',
    difficulty: opts?.difficulty ?? 'normal',
    muted: opts?.muted ?? false,
  })
  return { engine: createTacticsEngine(storage), storage }
}

describe('TacticsEngine turn loop, undo & AI', () => {
  it('selects, moves onto valid tile, rejects water, and undoes move before wait', () => {
    const { engine: e } = makeEngine()
    e.start()
    const inf = e.getSnapshot().units.find((u) => u.faction === 'player' && u.typeId === 'infantry')!
    const origCol = inf.col
    const origRow = inf.row

    e.selectTile(inf.col, inf.row)
    expect(e.getSnapshot().selectedUnitId).toBe(inf.id)

    // Move to open plain (3,6)
    e.moveSelectedUnit(3, 6)
    expect(e.getSnapshot().units.find((u) => u.id === inf.id)?.col).toBe(3)
    expect(e.getSnapshot().moveUndo).not.toBeNull()

    // Water tile (2,2) cannot be entered
    e.moveSelectedUnit(2, 2)
    expect(e.getSnapshot().units.find((u) => u.id === inf.id)?.col).toBe(3)

    // Undo restores origin
    e.undoLastMove()
    const restored = e.getSnapshot().units.find((u) => u.id === inf.id)!
    expect(restored.col).toBe(origCol)
    expect(restored.row).toBe(origRow)
    expect(e.getSnapshot().moveUndo).toBeNull()

    // Move again then wait clears undo and marks unit acted
    e.moveSelectedUnit(3, 6)
    e.waitSelectedUnit()
    expect(e.getSnapshot().moveUndo).toBeNull()
    expect(e.getSnapshot().units.find((u) => u.id === inf.id)?.acted).toBe(true)
  })

  it('completes enemy turn via tick(dt) and increments turn, plus skipEnemyTurn finishes instantly', () => {
    const { engine: e } = makeEngine()
    e.start()
    e.endPlayerTurn()
    expect(e.getSnapshot().phase).toBe('enemyTurn')

    // Tick up to 10s in clamped frames until enemyTurn finishes
    for (let i = 0; i < 120 && e.getSnapshot().phase === 'enemyTurn'; i++) {
      e.tick(0.05)
    }
    expect(e.getSnapshot().phase).toBe('playerTurn')
    expect(e.getSnapshot().turn).toBe(2)

    e.endPlayerTurn()
    expect(e.getSnapshot().phase).toBe('enemyTurn')
    e.skipEnemyTurn()
    expect(e.getSnapshot().phase).toBe('playerTurn')
    expect(e.getSnapshot().turn).toBe(3)
  })

  it('advances at most one AI step per frame even on giant dt', () => {
    const { engine: e } = makeEngine()
    e.start()
    e.endPlayerTurn()
    const beforeActed = e.getSnapshot().units.filter((u) => u.faction === 'enemy' && u.acted).length
    e.tick(10) // clamped to 0.05 < AI_STEP_INTERVAL_SEC
    expect(e.getSnapshot().units.filter((u) => u.faction === 'enemy' && u.acted).length).toBe(beforeActed)
    for (let i = 0; i < Math.ceil(AI_STEP_INTERVAL_SEC / 0.05) + 1; i++) e.tick(0.05)
    expect(e.getSnapshot().units.filter((u) => u.faction === 'enemy' && u.acted).length).toBeGreaterThanOrEqual(1)
    expect(e.getSnapshot().phase).toBe('enemyTurn')
  })
})

describe('TacticsEngine pause memory, restart & persistence', () => {
  it('pauses mid-playerTurn and mid-enemyTurn, freezing tick and resuming exact phase', () => {
    const { engine: e } = makeEngine()
    e.start()
    e.pause()
    expect(e.getSnapshot().phase).toBe('paused')
    e.resume()
    expect(e.getSnapshot().phase).toBe('playerTurn')

    e.endPlayerTurn()
    expect(e.getSnapshot().phase).toBe('enemyTurn')
    e.pause()
    const frozen = e.getSnapshot()
    for (let i = 0; i < 30; i++) e.tick(0.05)
    expect(e.getSnapshot()).toBe(frozen)
    e.resume()
    expect(e.getSnapshot().phase).toBe('enemyTurn')
  })

  it('restart and returnToTitle preserve settings, wins, and bestTurnsByMap', () => {
    const { engine: e, storage } = makeEngine({
      mapId: 'river-ford',
      difficulty: 'hard',
      muted: true,
    })
    storage.setWins(3)
    storage.setBestTurnsForMap('river-ford', 7)
    storage.setBestTurnsForMap('river-ford', 12) // higher turn count must NOT overwrite
    const fresh = createTacticsEngine(storage)
    fresh.start()
    fresh.endPlayerTurn()
    fresh.pause()
    fresh.restart()
    expect(fresh.getSnapshot().phase).toBe('playerTurn')
    expect(fresh.getSnapshot().turn).toBe(1)
    expect(fresh.getSnapshot().difficulty).toBe('hard')
    expect(fresh.getSnapshot().muted).toBe(true)
    expect(fresh.getSnapshot().wins).toBe(3)
    expect(fresh.getSnapshot().bestTurnsByMap['river-ford']).toBe(7)

    fresh.returnToTitle()
    expect(fresh.getSnapshot().phase).toBe('title')
    expect(fresh.getSnapshot().mapId).toBe('river-ford')
    expect(fresh.getSnapshot().wins).toBe(3)
    expect(e.getSnapshot().mapId).toBe('river-ford')
  })
})
