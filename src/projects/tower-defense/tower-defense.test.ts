import { describe, it, expect } from 'vitest'
import { towerDefenseManifest } from './manifest.ts'

describe('Tower Defense project manifest', () => {
  it('declares valid isolated metadata', () => {
    expect(towerDefenseManifest.id).toBe('tower-defense')
    expect(towerDefenseManifest.category).toBe('games')
  })
})
