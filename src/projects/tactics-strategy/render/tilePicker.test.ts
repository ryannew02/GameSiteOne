// src/projects/tactics-strategy/render/tilePicker.test.ts
import { describe, expect, it } from 'vitest'
import { isTerrainTopFace, resolveBestPick } from './tilePicker.ts'

describe('tilePicker pure intersection resolver', () => {
  it('distinguishes upward tile top faces from vertical cliff side faces', () => {
    expect(isTerrainTopFace(1)).toBe(true)
    expect(isTerrainTopFace(0.95)).toBe(true)
    expect(isTerrainTopFace(0)).toBe(false)
    expect(isTerrainTopFace(-1)).toBe(false)
    expect(isTerrainTopFace(undefined)).toBe(false)
  })

  it('ignores transparent unit billboard margins so adjacent move tiles receive clicks', () => {
    const picked = resolveBestPick([
      { kind: 'unit', col: 3, row: 7, unitId: 4, distance: 10.0, opaque: false },
      { kind: 'overlay', overlayKind: 'move', col: 2, row: 7, distance: 11.2 },
      { kind: 'terrain-top', col: 2, row: 7, distance: 11.22 },
    ])
    expect(picked).toEqual({ kind: 'overlay', col: 2, row: 7 })
  })

  it('passes through vertical hill cliff sides to reach tiles or units behind them', () => {
    expect(
      resolveBestPick([
        { kind: 'terrain-side', col: 3, row: 7, distance: 9.8 },
        { kind: 'overlay', overlayKind: 'move', col: 3, row: 6, distance: 11.1 },
        { kind: 'terrain-top', col: 3, row: 6, distance: 11.12 },
      ]),
    ).toEqual({ kind: 'overlay', col: 3, row: 6 })

    expect(
      resolveBestPick([
        { kind: 'terrain-side', col: 4, row: 9, distance: 9.5 },
        { kind: 'unit', col: 4, row: 8, unitId: 5, distance: 10.9, opaque: true },
      ]),
    ).toEqual({ kind: 'unit', col: 4, row: 8 })
  })

  it('falls back to the nearest side face when nothing lies behind an outer diorama wall', () => {
    expect(
      resolveBestPick([
        { kind: 'terrain-side', col: 7, row: 7, distance: 8.2 },
        { kind: 'terrain-side', col: 6, row: 7, distance: 9.4 },
      ]),
    ).toEqual({ kind: 'terrain-side', col: 7, row: 7 })
  })

  it('returns null when only transparent sprite margins are hit over empty sky', () => {
    expect(
      resolveBestPick([{ kind: 'unit', col: 3, row: 7, unitId: 4, distance: 10, opaque: false }]),
    ).toBeNull()
  })

  it('selects opaque foreground unit pixels over tiles behind them regardless of array order', () => {
    expect(
      resolveBestPick([
        { kind: 'terrain-top', col: 2, row: 6, distance: 12.0 },
        { kind: 'unit', col: 3, row: 7, unitId: 4, distance: 10.1, opaque: true },
      ]),
    ).toEqual({ kind: 'unit', col: 3, row: 7 })
  })
})
