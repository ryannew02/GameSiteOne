// src/projects/tower-defense/game/engine.test.ts
import { describe, expect, it } from 'vitest'
import {
  EARLY_WAVE_BONUS_GOLD,
  MAX_TOWER_LEVEL,
  SELL_REFUND_RATIO,
  START_GOLD,
  START_LIVES,
  TOTAL_CAMPAIGN_WAVES,
} from './constants.ts'
import { createTowerDefenseEngine } from './engine.ts'
import { getPathTileSet } from './maps.ts'
import { createMemoryStorage } from './storage.ts'
import { TOWERS, getUpgradeCost } from './towers.ts'
import { ENEMIES } from './waves.ts'

type Engine = ReturnType<typeof createTowerDefenseEngine>

function makeEngine(opts?: { selectedMapId?: string; muted?: boolean }) {
  const storage = createMemoryStorage({ selectedMapId: opts?.selectedMapId ?? 'meadow-bend', muted: opts?.muted ?? false })
  return { engine: createTowerDefenseEngine(storage), storage }
}

function tickSec(e: Engine, seconds: number, dt = 0.025) {
  const steps = Math.ceil(seconds / dt)
  for (let i = 0; i < steps && e.getSnapshot().phase === 'playing'; i++) e.tick(dt)
}

function runMixedCampaign(e: Engine) {
  const road = getPathTileSet(e.getSnapshot().map)
  const tiles: Array<[number, number]> = []
  const scoreOf = ([c, r]: [number, number]) => {
    let s = 0
    for (const key of road) {
      const [rc = 0, rr = 0] = key.split(',').map(Number)
      if (Math.hypot(rc - c, rr - r) <= 2.6) s += 1
    }
    return s
  }
  for (let r = 0; r < e.getSnapshot().map.rows; r++) {
    for (let c = 0; c < e.getSnapshot().map.cols; c++) {
      if (!road.has(`${c},${r}`)) tiles.push([c, r])
    }
  }
  tiles.sort((a, b) => scoreOf(b) - scoreOf(a))
  let ti = 0
  const place = (id: 'arrow' | 'cannon' | 'frost' | 'laser') => {
    if (e.getSnapshot().gold < TOWERS[id].cost) return false
    while (ti < tiles.length) {
      const tile = tiles[ti++]
      if (!tile) break
      e.selectBuildType(id)
      const before = e.getSnapshot().towers.length
      e.placeTower(tile[0], tile[1])
      if (e.getSnapshot().towers.length > before) return true
    }
    return false
  }
  place('arrow'); place('arrow')
  const order = ['frost', 'cannon', 'laser', 'frost', 'laser', 'cannon', 'laser', 'cannon', 'laser'] as const
  let oi = 0
  for (let sec = 0; sec < 500 && e.getSnapshot().phase === 'playing'; sec++) {
    if (oi < order.length && order[oi] && e.getSnapshot().gold >= TOWERS[order[oi]!].cost) {
      if (place(order[oi]!)) oi++
    } else if (e.getSnapshot().towers.length >= 4) {
      for (const t of e.getSnapshot().towers) {
        const cost = getUpgradeCost(TOWERS[t.typeId], t.level)
        if (cost > 0 && e.getSnapshot().gold >= cost) {
          e.selectTower(t.id)
          e.upgradeSelectedTower()
          break
        }
      }
    }
    tickSec(e, 1)
  }
}

describe('placements & tower management', () => {
  it('rejects road tiles, out-of-bounds, occupied, insufficient gold, no type, and title phase', () => {
    const { engine: e } = makeEngine()
    e.selectBuildType('arrow')
    e.placeTower(1, 0)
    expect(e.getSnapshot().towers).toHaveLength(0)

    e.start()
    for (const tile of getPathTileSet(e.getSnapshot().map)) {
      const [c = -1, r = -1] = tile.split(',').map(Number)
      e.placeTower(c, r)
    }
    e.placeTower(-1, 0); e.placeTower(12, 0); e.placeTower(0, -1); e.placeTower(0, 8)
    e.selectBuildType(null); e.placeTower(1, 0)
    expect(e.getSnapshot().towers).toHaveLength(0)
    expect(e.getSnapshot().gold).toBe(START_GOLD)

    // Spend 135g (Cannon 85 + Arrow 50) leaving 5g -> next Arrow must be rejected
    e.selectBuildType('cannon'); e.placeTower(1, 0)
    e.selectBuildType('arrow'); e.placeTower(1, 0) // occupied
    expect(e.getSnapshot().towers).toHaveLength(1)
    e.placeTower(2, 0)
    expect(e.getSnapshot().gold).toBe(5)
    e.placeTower(4, 4) // insufficient gold
    expect(e.getSnapshot().towers).toHaveLength(2)
  })

  it('defaults to first priority, cycles properly, upgrades to max, and refunds 70% on sell', () => {
    const { engine: e } = makeEngine()
    e.start(); e.selectBuildType('arrow'); e.placeTower(2, 2)
    expect(e.getSnapshot().towers[0]?.targetPriority).toBe('first')

    const seen: string[] = [e.getSnapshot().towers[0]?.targetPriority ?? '']
    for (let i = 0; i < 3; i++) {
      e.cycleSelectedTargetPriority()
      seen.push(e.getSnapshot().selectedPriority)
    }
    expect(seen).toEqual(['first', 'closest', 'strongest', 'first'])

    // Upgrade to Lv 2 (40g), earn gold via early wave to reach Lv 3 (55g), reject Lv 4
    e.upgradeSelectedTower()
    expect(e.getSnapshot().towers[0]?.level).toBe(2)
    e.sendNextWave(); tickSec(e, 10)
    e.upgradeSelectedTower()
    expect(e.getSnapshot().towers[0]?.level).toBe(MAX_TOWER_LEVEL)
    const goldAtMax = e.getSnapshot().gold
    e.upgradeSelectedTower()
    expect(e.getSnapshot().towers[0]?.level).toBe(MAX_TOWER_LEVEL)
    expect(e.getSnapshot().gold).toBe(goldAtMax)

    const invested = e.getSnapshot().towers[0]?.totalInvested ?? 0
    e.sellSelectedTower()
    expect(e.getSnapshot().towers).toHaveLength(0)
    expect(e.getSnapshot().gold).toBe(goldAtMax + Math.floor(invested * SELL_REFUND_RATIO))
    e.sellSelectedTower() // double sell is safe no-op
    expect(e.getSnapshot().gold).toBe(goldAtMax + Math.floor(invested * SELL_REFUND_RATIO))
    e.selectBuildType('arrow'); e.placeTower(2, 2) // tile freed
    expect(e.getSnapshot().towers).toHaveLength(1)
  })
})

describe('combat, economy & balance', () => {
  it('grants early-wave bonus, clears Wave 1 with 2 Arrows, and auto-advances to Wave 2', () => {
    const { engine: e } = makeEngine()
    const events: string[] = []
    e.onEvent((evt) => events.push(evt.type))
    e.start(); e.selectBuildType('arrow'); e.placeTower(2, 2); e.placeTower(4, 3)
    const goldBefore = e.getSnapshot().gold
    e.sendNextWave()
    expect(events).toContain('EARLY_BONUS')
    expect(e.getSnapshot().gold).toBe(goldBefore + EARLY_WAVE_BONUS_GOLD)
    expect(e.getSnapshot().floatingTexts.some((f) => f.text === `+$${EARLY_WAVE_BONUS_GOLD} Early!`)).toBe(true)
    tickSec(e, 18)
    expect(e.getSnapshot().wave).toBeGreaterThanOrEqual(2)
    expect(e.getSnapshot().score).toBeGreaterThan(0)
  })

  it('frost tower slows enemies without solo-clearing wave 1', () => {
    const { engine: e } = makeEngine()
    e.start(); e.selectBuildType('frost'); e.placeTower(2, 2); e.sendNextWave()
    let sawSlow = false
    for (let i = 0; i < 400; i++) {
      e.tick(0.025)
      if (e.getSnapshot().enemies.some((en) => en.slowTimer > 0)) sawSlow = true
    }
    expect(sawSlow).toBe(true)
    tickSec(e, 60)
    expect(e.getSnapshot().phase).toBe('gameover')
  })

  it('static 1 Cannon + 1 Arrow opening loses before Wave 12', () => {
    const { engine: e } = makeEngine()
    e.start()
    e.selectBuildType('cannon'); e.placeTower(2, 2)
    e.selectBuildType('arrow'); e.placeTower(4, 3)
    e.sendNextWave(); tickSec(e, 300)
    expect(e.getSnapshot().phase).toBe('gameover')
    expect(e.getSnapshot().wave).toBeLessThan(TOTAL_CAMPAIGN_WAVES)
  })

  it('mixed build+upgrade clears Wave 12 to victory and continues into Endless Wave 13+', () => {
    const { engine: e, storage } = makeEngine()
    e.start()
    runMixedCampaign(e)
    expect(e.getSnapshot().phase).toBe('victory')
    expect(e.getSnapshot().wave).toBe(TOTAL_CAMPAIGN_WAVES)
    expect(storage.getBestScore()).toBeGreaterThan(0)
    expect(storage.getBestWave()).toBe(TOTAL_CAMPAIGN_WAVES)
    e.continueEndless()
    expect(e.getSnapshot().phase).toBe('playing')
    expect(e.getSnapshot().isEndless).toBe(true)
    e.sendNextWave()
    expect(e.getSnapshot().wave).toBe(TOTAL_CAMPAIGN_WAVES + 1)
    expect(e.getSnapshot().spawnQueue[0]?.maxHp).toBe(Math.round(ENEMIES.scout.hp * 1.22))
    tickSec(e, 1)
    expect(e.getSnapshot().bestWave).toBeGreaterThanOrEqual(TOTAL_CAMPAIGN_WAVES + 1)
  })
})

describe('menus, lifecycle & edge cases', () => {
  it('pause freezes tick, giant dt is clamped, and mid-game selectMap resets to title', () => {
    const { engine: e } = makeEngine()
    e.start(); e.selectBuildType('arrow'); e.placeTower(2, 2); e.sendNextWave()
    e.tick(10) // clamped to <= 0.05s so enemies stay near spawn
    expect(e.getSnapshot().lives).toBe(START_LIVES)
    expect(e.getSnapshot().enemies.length).toBeGreaterThanOrEqual(1)
    e.pause()
    const snapBefore = e.getSnapshot()
    tickSec(e, 5)
    expect(e.getSnapshot()).toBe(snapBefore)
    e.resume(); expect(e.getSnapshot().phase).toBe('playing')
    e.selectMap('switchback')
    expect(e.getSnapshot().phase).toBe('title')
    expect(e.getSnapshot().mapId).toBe('switchback')
    expect(e.getSnapshot().towers).toHaveLength(0)
    expect(e.getSnapshot().enemies).toHaveLength(0)
  })

  it('restart and returnToTitle preserve bestScore, bestWave, mapId, and muted', () => {
    const { engine: e, storage } = makeEngine({ selectedMapId: 'switchback', muted: true })
    e.start(); e.sendNextWave(); tickSec(e, 100)
    expect(e.getSnapshot().phase).toBe('gameover')
    const bs = e.getSnapshot().bestScore, bw = e.getSnapshot().bestWave
    e.restart()
    expect(e.getSnapshot().phase).toBe('playing')
    expect(e.getSnapshot().gold).toBe(START_GOLD)
    expect(e.getSnapshot().lives).toBe(START_LIVES)
    expect(e.getSnapshot().bestScore).toBe(bs)
    expect(e.getSnapshot().bestWave).toBe(bw)
    e.pause(); e.returnToTitle()
    expect(e.getSnapshot().phase).toBe('title')
    expect(e.getSnapshot().mapId).toBe('switchback')
    expect(e.getSnapshot().muted).toBe(true)
    expect(storage.getMuted()).toBe(true)
    e.toggleMute(); expect(storage.getMuted()).toBe(false)
    e.setSpeed(2); expect(e.getSnapshot().gameSpeed).toBe(2)
  })
})
