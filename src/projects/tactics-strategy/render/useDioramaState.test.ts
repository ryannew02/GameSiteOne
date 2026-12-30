// src/projects/tactics-strategy/render/useDioramaState.test.ts
import { describe, expect, it } from 'vitest'
import { createTacticsEngine } from '../game/engine.ts'
import { createMemoryStorage } from '../game/storage.ts'
import { deriveDioramaState, flattenMapTiles, tileKey } from './useDioramaState.ts'

describe('useDioramaState bridge helpers', () => {
  it('flattens map tiles matching rows * cols for all 3 maps', () => {
    for (const mapId of ['crossroads', 'river-ford', 'twin-forts'] as const) {
      const e = createTacticsEngine(createMemoryStorage({ selectedMapId: mapId }))
      const state = deriveDioramaState(e.getSnapshot())
      expect(state.tiles).toHaveLength(state.map.cols * state.map.rows)
      expect(flattenMapTiles(state.map)[0]).toEqual({
        col: 0,
        row: 0,
        terrain: state.map.tiles[0]?.[0],
      })
    }
  })

  it('derives selectedUnit, reachableKeys, cursor, and activeUnitId without mutating engine state', () => {
    const e = createTacticsEngine(createMemoryStorage({ selectedMapId: 'crossroads' }))
    e.start()
    const before = deriveDioramaState(e.getSnapshot())
    expect(before.selectedUnit).toBeNull()
    expect(before.selectedTile).toBeNull()
    expect(before.activeUnitId).not.toBeNull()

    const inf = e.getSnapshot().units.find((u) => u.faction === 'player' && u.typeId === 'infantry')!
    e.selectTile(inf.col, inf.row)
    const after = deriveDioramaState(e.getSnapshot())

    expect(after.selectedUnitId).toBe(inf.id)
    expect(after.selectedUnit?.id).toBe(inf.id)
    expect(after.selectedTile).toEqual({ col: inf.col, row: inf.row })
    expect(after.cursor).toEqual({ col: inf.col, row: inf.row })
    expect(after.activeUnitId).toBe(inf.id)
    expect(after.reachableKeys.has(tileKey(inf.col, inf.row))).toBe(true)
    expect(after.reachableKeys.size).toBe(after.reachableTiles.length)
  })
})
