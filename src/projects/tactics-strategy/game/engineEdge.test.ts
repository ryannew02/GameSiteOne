// src/projects/tactics-strategy/game/engineEdge.test.ts
import { describe, expect, it } from 'vitest'
import { createTacticsEngine } from './engine.ts'
import { finalizeOutcome } from './engineActions.ts'
import { createMemoryStorage } from './storage.ts'
import type { TsEvent } from './types.ts'

describe('tactics-strategy edge cases & menu regressions', () => {
  it('blocks selecting or acting with already-acted units or enemy units during playerTurn', () => {
    const e = createTacticsEngine(createMemoryStorage())
    e.start()
    const enemy = e.getSnapshot().units.find((u) => u.faction === 'enemy')!
    e.selectTile(enemy.col, enemy.row)
    expect(e.getSnapshot().selectedUnitId).toBeNull()

    const inf = e.getSnapshot().units.find((u) => u.faction === 'player' && u.typeId === 'infantry')!
    e.selectTile(inf.col, inf.row)
    e.waitSelectedUnit()
    expect(e.getSnapshot().units.find((u) => u.id === inf.id)?.acted).toBe(true)

    e.selectTile(inf.col, inf.row)
    expect(e.getSnapshot().selectedUnitId).toBeNull()
  })

  it('clears undo after waiting or ending turn', () => {
    const e = createTacticsEngine(createMemoryStorage())
    e.start()
    const inf = e.getSnapshot().units.find((u) => u.faction === 'player' && u.typeId === 'infantry')!
    e.selectTile(inf.col, inf.row)
    e.moveSelectedUnit(3, 6)
    expect(e.getSnapshot().moveUndo).not.toBeNull()
    e.endPlayerTurn()
    expect(e.getSnapshot().moveUndo).toBeNull()
    e.undoLastMove()
    expect(e.getSnapshot().units.find((u) => u.id === inf.id)?.col).toBe(3)
  })

  it('reaches defeat naturally via AI turns and persists gamesPlayed without losing records on returnToTitle', () => {
    const storage = createMemoryStorage({
      selectedMapId: 'crossroads',
      difficulty: 'hard',
      muted: true,
      wins: 2,
      bestTurnsByMap: { crossroads: 6 },
    })
    const e = createTacticsEngine(storage)
    e.start()
    for (let i = 0; i < 30 && e.getSnapshot().phase !== 'defeat'; i++) {
      if (e.getSnapshot().phase === 'playerTurn') e.endPlayerTurn()
      if (e.getSnapshot().phase === 'enemyTurn') e.skipEnemyTurn()
    }
    expect(e.getSnapshot().phase).toBe('defeat')
    expect(storage.getGamesPlayed()).toBe(1)
    expect(storage.getWins()).toBe(2)

    e.returnToTitle()
    expect(e.getSnapshot().phase).toBe('title')
    expect(e.getSnapshot().wins).toBe(2)
    expect(e.getSnapshot().bestTurnsByMap.crossroads).toBe(6)
    expect(e.getSnapshot().difficulty).toBe('hard')
    expect(e.getSnapshot().muted).toBe(true)
  })

  it('persists HQ capture victory, emits notice, and preserves lower bestTurns record', () => {
    const storage = createMemoryStorage({ selectedMapId: 'crossroads', bestTurnsByMap: { crossroads: 4 } })
    const e = createTacticsEngine(storage)
    e.start()
    const events: TsEvent[] = []
    let nextId = 100
    const ctx = { nextId: () => nextId++, emit: (ev: TsEvent) => events.push(ev), storage }

    const snap = { ...e.getSnapshot(), turn: 9 }
    const capturing = snap.units.map((u, idx) =>
      u.faction === 'player' && idx === 0
        ? { ...u, col: snap.map.enemyHq.col, row: snap.map.enemyHq.row }
        : u,
    )
    const winSnap = finalizeOutcome(snap, capturing, ctx, [], 0)
    expect(winSnap.phase).toBe('victory')
    expect(winSnap.notices.some((n) => n.text === 'HQ Captured!')).toBe(true)
    expect(events.some((ev) => ev.type === 'HQ_CAPTURED')).toBe(true)
    expect(storage.getWins()).toBe(1)
    expect(storage.getGamesPlayed()).toBe(1)
    // Lower existing record (4) must NOT be overwritten by 9
    expect(storage.getBestTurnsByMap().crossroads).toBe(4)

    // New better turn count (3) DOES update record
    storage.setBestTurnsForMap('crossroads', 3)
    expect(storage.getBestTurnsByMap().crossroads).toBe(3)
  })

  it('pause during enemyTurn resumes enemyTurn and returnToTitle preserves settings', () => {
    const storage = createMemoryStorage({ selectedMapId: 'twin-forts', difficulty: 'easy', muted: true })
    const e = createTacticsEngine(storage)
    e.start()
    e.endPlayerTurn()
    expect(e.getSnapshot().phase).toBe('enemyTurn')
    e.pause()
    expect(e.getSnapshot().phase).toBe('paused')
    e.resume()
    expect(e.getSnapshot().phase).toBe('enemyTurn')
    e.pause()
    e.returnToTitle()
    expect(e.getSnapshot().phase).toBe('title')
    expect(e.getSnapshot().mapId).toBe('twin-forts')
    expect(e.getSnapshot().difficulty).toBe('easy')
    expect(e.getSnapshot().muted).toBe(true)
  })
})
