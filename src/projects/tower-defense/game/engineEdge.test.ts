// src/projects/tower-defense/game/engineEdge.test.ts
import { describe, expect, it } from 'vitest'
import { START_GOLD, START_LIVES } from './constants.ts'
import { createTowerDefenseEngine } from './engine.ts'
import { MAX_PARTICLES, appendParticles, spawnKillFx, spawnSplashRing } from './fx.ts'
import { MAPS, getPathTileSet } from './maps.ts'
import { createMemoryStorage } from './storage.ts'
import { buildWaveSpawnQueue } from './waveSpawner.ts'
import { ENEMIES, formatWavePreview } from './waves.ts'

describe('edge cases, FX caps & menu transitions', () => {
  it('places with exact gold leaving 0 and rejects further purchases', () => {
    const e = createTowerDefenseEngine(createMemoryStorage())
    e.start()
    // 50 (Arrow) + 40 (Lv.2 upgrade) + 50 (Arrow) === 140 START_GOLD
    e.selectBuildType('arrow')
    e.placeTower(2, 2)
    e.upgradeSelectedTower()
    expect(e.getSnapshot().gold).toBe(START_GOLD - 90)
    e.selectBuildType('arrow')
    e.placeTower(4, 3)
    expect(e.getSnapshot().gold).toBe(0)
    expect(e.getSnapshot().towers).toHaveLength(2)
    e.placeTower(5, 3)
    expect(e.getSnapshot().towers).toHaveLength(2)
  })

  it('switching maps on Title updates path and rejects tiles on the new road', () => {
    const e = createTowerDefenseEngine(createMemoryStorage({ selectedMapId: 'meadow-bend' }))
    const meadowRoad = getPathTileSet(MAPS['meadow-bend'])
    const switchRoad = getPathTileSet(MAPS['switchback'])
    let switchOnlyTile: [number, number] | null = null
    for (const key of switchRoad) {
      if (!meadowRoad.has(key)) {
        const [c = 0, r = 0] = key.split(',').map(Number)
        switchOnlyTile = [c, r]
        break
      }
    }
    expect(switchOnlyTile).not.toBeNull()
    e.selectMap('switchback')
    expect(e.getSnapshot().phase).toBe('title')
    expect(e.getSnapshot().mapId).toBe('switchback')
    e.start()
    e.selectBuildType('arrow')
    e.placeTower(switchOnlyTile![0], switchOnlyTile![1])
    expect(e.getSnapshot().towers).toHaveLength(0)
  })

  it('pause -> restart resets run state and preserves settings & records', () => {
    const storage = createMemoryStorage({ selectedMapId: 'citadel-loop', muted: true })
    const e = createTowerDefenseEngine(storage)
    storage.setBestScore(500)
    storage.setBestWave(7)
    const fresh = createTowerDefenseEngine(storage)
    fresh.start()
    fresh.selectBuildType('arrow')
    fresh.placeTower(2, 2)
    fresh.sendNextWave()
    fresh.pause()
    expect(fresh.getSnapshot().phase).toBe('paused')
    fresh.restart()
    expect(fresh.getSnapshot().phase).toBe('playing')
    expect(fresh.getSnapshot().towers).toHaveLength(0)
    expect(fresh.getSnapshot().enemies).toHaveLength(0)
    expect(fresh.getSnapshot().gold).toBe(START_GOLD)
    expect(fresh.getSnapshot().lives).toBe(START_LIVES)
    expect(fresh.getSnapshot().bestScore).toBe(500)
    expect(fresh.getSnapshot().bestWave).toBe(7)
    expect(fresh.getSnapshot().muted).toBe(true)
    expect(e.getSnapshot().mapId).toBe('citadel-loop')
  })

  it('spawns kill bursts, splash rings, leak popups, and enforces MAX_PARTICLES cap', () => {
    let nextId = 1
    const genId = () => nextId++
    const scout = buildWaveSpawnQueue(1, [0, 1], genId)[0]!
    const killed = spawnKillFx(scout, genId, [], [])
    expect(killed.particles.length).toBeGreaterThanOrEqual(6)
    expect(killed.particles.length).toBeLessThanOrEqual(10)
    expect(killed.floatingTexts[0]?.text).toBe(`+$${ENEMIES.scout.bounty}`)

    const withRing = spawnSplashRing(3, 3, 1.2, '#e06030', genId, [])
    expect(withRing[0]?.kind).toBe('ring')
    expect(withRing[0]?.radius).toBe(1.2)

    let capped = withRing
    for (let i = 0; i < 30; i++) {
      capped = appendParticles(capped, killed.particles)
    }
    expect(capped.length).toBe(MAX_PARTICLES)

    const e = createTowerDefenseEngine(createMemoryStorage())
    e.start()
    e.sendNextWave()
    let sawLeakText = false
    for (let i = 0; i < 600 && e.getSnapshot().phase === 'playing'; i++) {
      e.tick(0.05)
      if (e.getSnapshot().floatingTexts.some((f) => f.text === '-1 ♥')) {
        sawLeakText = true
        break
      }
    }
    expect(sawLeakText).toBe(true)
  })

  it('formats wave preview and scales Wave 14+ endless bounty cleanly', () => {
    expect(formatWavePreview(1)).toBe('5× Scout')
    expect(formatWavePreview(3)).toBe('4× Scout, 3× Soldier')
    let id = 1
    const q14 = buildWaveSpawnQueue(14, [0, 0], () => id++)
    const soldier14 = q14.find((en) => en.typeId === 'soldier')
    expect(soldier14).toBeDefined()
    expect(soldier14!.bounty).toBeGreaterThan(ENEMIES.soldier.bounty)
    expect(soldier14!.maxHp).toBeGreaterThan(ENEMIES.soldier.hp)
  })

  it('gameover -> returnToTitle preserves bestScore, bestWave, selectedMapId, and muted', () => {
    const storage = createMemoryStorage({ selectedMapId: 'switchback', muted: true })
    const e = createTowerDefenseEngine(storage)
    e.start()
    e.sendNextWave()
    for (let i = 0; i < 4000 && e.getSnapshot().phase === 'playing'; i++) e.tick(0.05)
    expect(e.getSnapshot().phase).toBe('gameover')
    const bs = e.getSnapshot().bestScore
    const bw = e.getSnapshot().bestWave
    e.returnToTitle()
    expect(e.getSnapshot().phase).toBe('title')
    expect(e.getSnapshot().bestScore).toBe(bs)
    expect(e.getSnapshot().bestWave).toBe(bw)
    expect(e.getSnapshot().mapId).toBe('switchback')
    expect(e.getSnapshot().muted).toBe(true)
  })
})
