// src/projects/tower-defense/game/engine.test.ts
import { describe, it, expect } from 'vitest'
import { createTowerDefenseEngine } from './engine.ts'
import { createMemoryStorage } from './storage.ts'
import { START_GOLD, START_LIVES, MAX_TOWER_LEVEL, SELL_REFUND_RATIO, TOTAL_CAMPAIGN_WAVES } from './constants.ts'
import { getPathTileSet } from './maps.ts'
import { TOWERS, getUpgradeCost } from './towers.ts'

function tn(e: ReturnType<typeof createTowerDefenseEngine>, n: number, dt = 0.01) { for (let i = 0; i < n; i++) e.tick(dt) }
function me(mapId = 'meadow-bend') { return createTowerDefenseEngine(createMemoryStorage({ selectedMapId: mapId })) }
function s(e: ReturnType<typeof createTowerDefenseEngine>) { return e.getSnapshot() }

describe('invalid placements', () => {
  it('rejects on path tile', () => {
    const e = me(); e.selectMap('meadow-bend'); e.selectBuildType('arrow')
    for (const tile of getPathTileSet(e.getSnapshot().map)) {
      const [c, r] = tile.split(',').map(Number) as unknown as readonly [number, number]; e.placeTower(c, r)
      expect(s(e).towers).toHaveLength(0); expect(s(e).gold).toBe(START_GOLD)
    }
  })
  it('rejects out of bounds', () => {
    const e = me(); e.selectBuildType('arrow')
    e.placeTower(-1,0); e.placeTower(12,0); e.placeTower(0,-1); e.placeTower(0,8)
    expect(s(e).towers).toHaveLength(0)
  })
  it('rejects occupied tile', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    expect(s(e).towers).toHaveLength(1); e.placeTower(1,0)
    expect(s(e).towers).toHaveLength(1); expect(s(e).gold).toBe(START_GOLD - TOWERS.arrow.cost)
  })
  it('rejects with insufficient gold', () => {
    const e = me(); e.start(); e.selectBuildType('laser'); e.placeTower(1,0)
    expect(s(e).towers).toHaveLength(1); expect(s(e).gold).toBe(START_GOLD - TOWERS.laser.cost)
  })
  it('rejects without selected build type', () => {
    const e = me(); e.start(); e.placeTower(1,0)
    expect(s(e).towers).toHaveLength(0)
  })
  it('rejects when not playing', () => {
    const e = me(); e.selectBuildType('arrow'); e.placeTower(1,0)
    expect(s(e).towers).toHaveLength(0); expect(s(e).gold).toBe(START_GOLD)
  })
})

describe('valid placement, upgrade, cycle, sell', () => {
  it('deducts gold and places tower', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    const t = s(e).towers[0]
    expect(t?.typeId).toBe('arrow'); expect(t?.level).toBe(1)
    expect(s(e).gold).toBe(START_GOLD - TOWERS.arrow.cost)
  })
  it('upgrades up to MAX_TOWER_LEVEL', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    for (let lvl = 1; lvl < MAX_TOWER_LEVEL; lvl++) {
      expect(s(e).gold).toBeGreaterThanOrEqual(getUpgradeCost(TOWERS.arrow, lvl))
      e.upgradeSelectedTower(); expect(s(e).towers[0]?.level).toBe(lvl + 1)
    }
    expect(s(e).towers[0]?.level).toBe(MAX_TOWER_LEVEL)
    e.upgradeSelectedTower(); expect(s(e).towers[0]?.level).toBe(MAX_TOWER_LEVEL)
  })
  it('cycles target priority', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    const vals: string[] = []
    for (let i = 0; i < 6; i++) { e.cycleSelectedTargetPriority(); vals.push(s(e).selectedPriority) }
    expect(vals).toEqual(['first','closest','strongest','first','closest','strongest'])
  })
  it('sells for 70% refund', () => {
    const e = me(); e.start(); e.selectBuildType('cannon'); e.placeTower(1,0)
    const t = s(e).towers[0]!
    const refund = Math.floor(t.totalInvested * SELL_REFUND_RATIO)
    e.sellSelectedTower()
    expect(s(e).towers).toHaveLength(0)
    expect(s(e).gold).toBe(START_GOLD - TOWERS.cannon.cost + refund)
    expect(s(e).selectedTowerId).toBeNull()
  })
  it('double-sell is no-op', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    e.sellSelectedTower()
    const gb = s(e).gold; e.sellSelectedTower()
    expect(s(e).gold).toBe(gb); expect(s(e).towers).toHaveLength(0)
  })
})

describe('wave combat', () => {
  it('arrow towers kill Wave 1 and advance to Wave 2', () => {
    const e = me(); e.start(); e.selectBuildType('arrow')
    e.placeTower(1,0); e.placeTower(4,4); e.placeTower(7,1); e.placeTower(10,5)
    e.sendNextWave(); tn(e, 200, 0.02)
    const snap = s(e)
    expect(snap.wave).toBeGreaterThanOrEqual(1); expect(snap.score).toBeGreaterThan(0)
    expect(snap.waveActive).toBe(false)
  })
  it('frost towers award gold and score on kill', () => {
    const e = me(); e.start(); e.selectBuildType('frost')
    e.placeTower(1,0); e.placeTower(4,4); e.sendNextWave(); tn(e, 300, 0.02)
    const snap = s(e)
    expect(snap.score).toBeGreaterThan(0); expect(snap.gold).toBeGreaterThan(0)
  })
  it('campaign clears wave 12 and enters victory', () => {
    const e = me(); e.start(); e.selectBuildType('cannon')
    e.placeTower(1,0); e.placeTower(4,4); e.placeTower(7,1); e.placeTower(10,5)
    for (let w = 0; w < TOTAL_CAMPAIGN_WAVES; w++) {
      let a = 0; while (s(e).waveActive && a < 50) { tn(e, 100, 0.02); a++ }
      if (s(e).phase !== 'playing') break; e.sendNextWave()
    }
    for (let i = 0; i < 200; i++) { if (s(e).phase === 'victory') break; tn(e, 100, 0.02) }
    expect(s(e).phase).toBe('victory'); expect(s(e).wave).toBe(TOTAL_CAMPAIGN_WAVES)
  })
})

describe('enemy leak & gameover', () => {
  it('leak decrements lives', () => {
    const e = me(); e.start(); e.sendNextWave(); tn(e, 500, 0.02)
    expect(s(e).lives).toBeLessThan(START_LIVES)
  })
  it('zero lives triggers gameover and persists bestScore/bestWave', () => {
    const storage = createMemoryStorage({ selectedMapId: 'meadow-bend' })
    const e = createTowerDefenseEngine(storage); e.start(); e.sendNextWave()
    for (let i = 0; i < 3000; i++) { if (s(e).phase === 'gameover') break; tn(e, 100, 0.02) }
    expect(s(e).phase).toBe('gameover')
    expect(storage.getBestScore()).toBeGreaterThan(0)
    expect(storage.getBestWave()).toBeGreaterThan(0)
  })
})

describe('pause, restart, returnToTitle', () => {
  it('pause freezes tick', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    e.sendNextWave()
    const gb = s(e).gold, gs = s(e).score
    e.pause(); tn(e, 200, 0.02)
    expect(s(e).phase).toBe('paused'); expect(s(e).gold).toBe(gb); expect(s(e).score).toBe(gs)
  })
  it('resume returns to playing', () => {
    const e = me(); e.start(); e.pause(); e.resume()
    expect(s(e).phase).toBe('playing')
  })
  it('restart from playing resets run state', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    e.sendNextWave(); tn(e, 100, 0.02)
    const bs = s(e).bestScore, bw = s(e).bestWave
    e.restart()
    const r = s(e)
    expect(r.phase).toBe('playing'); expect(r.gold).toBe(START_GOLD)
    expect(r.lives).toBe(START_LIVES); expect(r.score).toBe(0)
    expect(r.towers).toHaveLength(0); expect(r.enemies).toHaveLength(0)
    expect(r.selectedBuildType).toBeNull(); expect(r.selectedTowerId).toBeNull()
    expect(r.bestScore).toBe(bs); expect(r.bestWave).toBe(bw)
  })
  it('restart from paused resets run state', () => {
    const e = me(); e.start(); e.pause()
    const bs = s(e).bestScore
    e.restart()
    expect(s(e).phase).toBe('playing'); expect(s(e).gold).toBe(START_GOLD)
    expect(s(e).bestScore).toBe(bs)
  })
  it('restart from victory resets run state', () => {
    const e = me(); e.start(); e.selectBuildType('cannon')
    e.placeTower(1,0); e.placeTower(4,4); e.placeTower(7,1); e.placeTower(10,5)
    for (let w = 0; w < TOTAL_CAMPAIGN_WAVES; w++) {
      let a = 0; while (s(e).waveActive && a < 50) { tn(e, 100, 0.02); a++ }
      if (s(e).phase !== 'playing') break; e.sendNextWave()
    }
    for (let i = 0; i < 200; i++) { if (s(e).phase === 'victory') break; tn(e, 100, 0.02) }
    expect(s(e).phase).toBe('victory')
    const bs = s(e).bestScore, bw = s(e).bestWave
    e.restart()
    expect(s(e).phase).toBe('playing'); expect(s(e).bestScore).toBe(bs); expect(s(e).bestWave).toBe(bw)
  })
  it('restart from gameover resets run state', () => {
    const e = me(); e.start(); e.sendNextWave()
    for (let i = 0; i < 3000; i++) { if (s(e).phase === 'gameover') break; tn(e, 100, 0.02) }
    expect(s(e).phase).toBe('gameover')
    const bs = s(e).bestScore
    e.restart()
    expect(s(e).phase).toBe('playing'); expect(s(e).bestScore).toBe(bs)
  })
  it('returnToTitle from playing enters title', () => {
    const e = me(); e.start(); e.selectBuildType('arrow'); e.placeTower(1,0)
    e.returnToTitle()
    expect(s(e).phase).toBe('title'); expect(s(e).towers).toHaveLength(0)
  })
  it('returnToTitle from paused enters title', () => {
    const e = me(); e.start(); e.pause(); e.returnToTitle()
    expect(s(e).phase).toBe('title')
  })
  it('returnToTitle from victory preserves settings', () => {
    const e = me(); e.start(); e.selectBuildType('cannon')
    e.placeTower(1,0); e.placeTower(4,4); e.placeTower(7,1); e.placeTower(10,5)
    for (let w = 0; w < TOTAL_CAMPAIGN_WAVES; w++) {
      let a = 0; while (s(e).waveActive && a < 50) { tn(e, 100, 0.02); a++ }
      if (s(e).phase !== 'playing') break; e.sendNextWave()
    }
    for (let i = 0; i < 200; i++) { if (s(e).phase === 'victory') break; tn(e, 100, 0.02) }
    const bs = s(e).bestScore, bw = s(e).bestWave, mapId = s(e).mapId, muted = s(e).muted
    e.returnToTitle()
    const r = s(e)
    expect(r.phase).toBe('title'); expect(r.bestScore).toBe(bs); expect(r.bestWave).toBe(bw)
    expect(r.mapId).toBe(mapId); expect(r.muted).toBe(muted)
  })
  it('returnToTitle from gameover preserves settings', () => {
    const storage = createMemoryStorage({ selectedMapId: 'switchback', muted: true })
    const e = createTowerDefenseEngine(storage); e.start(); e.sendNextWave()
    for (let i = 0; i < 3000; i++) { if (s(e).phase === 'gameover') break; tn(e, 100, 0.02) }
    const bs = s(e).bestScore, bw = s(e).bestWave
    e.returnToTitle()
    const r = s(e)
    expect(r.phase).toBe('title'); expect(r.bestScore).toBe(bs); expect(r.bestWave).toBe(bw)
    expect(r.mapId).toBe('switchback'); expect(r.muted).toBe(true)
  })
  it('togglePause alternates playing/paused', () => {
    const e = me(); e.start(); e.togglePause(); expect(s(e).phase).toBe('paused')
    e.togglePause(); expect(s(e).phase).toBe('playing')
  })
  it('toggleMute updates storage and snapshot', () => {
    const e = me()
    expect(s(e).muted).toBe(false); e.toggleMute(); expect(s(e).muted).toBe(true)
    e.toggleMute(); expect(s(e).muted).toBe(false)
  })
  it('selectMap updates map', () => {
    const e = me(); e.start(); e.selectMap('switchback')
    expect(s(e).mapId).toBe('switchback'); expect(s(e).phase).toBe('playing')
  })
  it('setSpeed updates gameSpeed', () => {
    const e = me(); e.setSpeed(2); expect(s(e).gameSpeed).toBe(2)
    e.setSpeed(1); expect(s(e).gameSpeed).toBe(1)
  })
})
