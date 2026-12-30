import { describe, it, expect } from 'vitest'
import { tacticsStrategyManifest } from './manifest.ts'

describe('Tactics Strategy project manifest', () => {
  it('declares valid isolated metadata', () => {
    expect(tacticsStrategyManifest.id).toBe('tactics-strategy')
    expect(tacticsStrategyManifest.category).toBe('games')
  })
})
