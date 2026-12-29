import { createInitialBlocks, getAxisForLayer, resolveDrop } from './logic.ts'
import { getGameMode } from './modes.ts'
import { browserStorage } from './storage.ts'
import { getTheme } from './themes.ts'
import type { GameEvent, GameSnapshot, GameStorage, ModeId, ThemeId } from './types.ts'

type StateListener = () => void
type EventListener = (event: GameEvent) => void

export interface GameEngine {
  getSnapshot: () => GameSnapshot
  subscribe: (listener: StateListener) => () => void
  onEvent: (listener: EventListener) => () => void
  setLiveMovingPos: (pos: number) => void
  getLiveMovingPos: () => number
  start: () => void
  restart: () => void
  pause: () => void
  resume: () => void
  togglePause: () => void
  drop: () => void
  removeFalling: (id: number) => void
  setTheme: (themeId: ThemeId) => void
  setMode: (modeId: ModeId) => void
  toggleMute: () => void
  setWebglLost: (lost: boolean) => void
  dispose: () => void
}

function createInitialSnapshot(storage: GameStorage): GameSnapshot {
  const theme = getTheme(storage.getThemeId())
  const mode = getGameMode(storage.getModeId())
  return {
    phase: 'title',
    gameKey: 0,
    blocks: createInitialBlocks(theme.blockColor),
    falling: [],
    perfectPulse: null,
    comboGlow: false,
    dir: 1,
    score: 0,
    blocksBuilt: 0,
    streak: 0,
    maxCombo: 0,
    bestScore: storage.getBestScore(),
    themeId: theme.id,
    modeId: mode.id,
    muted: storage.getMuted(),
    webglLost: false,
  }
}

/**
 * Single-source-of-truth headless GameEngine.
 * Framework-free: runs identically in React+Three.js and Node.js simulation tests.
 */
export function createGameEngine(storage: GameStorage = browserStorage): GameEngine {
  let snapshot = createInitialSnapshot(storage)
  let liveMovingPos = 0
  let seqId = 0
  let pulseTimer: ReturnType<typeof setTimeout> | null = null
  let comboTimer: ReturnType<typeof setTimeout> | null = null

  const stateListeners = new Set<StateListener>()
  const eventListeners = new Set<EventListener>()

  const update = (patch: Partial<GameSnapshot>) => {
    snapshot = { ...snapshot, ...patch }
    for (const listener of stateListeners) listener()
  }

  const emit = (event: GameEvent) => {
    for (const listener of eventListeners) listener(event)
  }

  const clearTimers = () => {
    if (pulseTimer !== null) clearTimeout(pulseTimer)
    if (comboTimer !== null) clearTimeout(comboTimer)
    pulseTimer = null
    comboTimer = null
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      stateListeners.add(listener)
      return () => stateListeners.delete(listener)
    },
    onEvent(listener) {
      eventListeners.add(listener)
      return () => eventListeners.delete(listener)
    },
    // High-frequency 60fps coordinate update: intentionally skips React re-renders
    setLiveMovingPos(pos) { liveMovingPos = pos },
    getLiveMovingPos: () => liveMovingPos,

    start() {
      if (snapshot.phase !== 'title') return
      emit({ type: 'UI_CLICK' })
      update({ phase: 'playing' })
    },

    restart() {
      clearTimers()
      liveMovingPos = 0
      emit({ type: 'UI_CLICK' })
      const theme = getTheme(snapshot.themeId)
      update({
        phase: 'playing',
        gameKey: snapshot.gameKey + 1,
        blocks: createInitialBlocks(theme.blockColor),
        falling: [],
        perfectPulse: null,
        comboGlow: false,
        dir: 1,
        score: 0,
        blocksBuilt: 0,
        streak: 0,
        maxCombo: 0,
      })
    },

    pause() { if (snapshot.phase === 'playing') update({ phase: 'paused' }) },
    resume() { if (snapshot.phase === 'paused') update({ phase: 'playing' }) },
    togglePause() {
      if (snapshot.phase === 'playing') update({ phase: 'paused' })
      else if (snapshot.phase === 'paused') update({ phase: 'playing' })
    },

    drop() {
      if (snapshot.phase !== 'playing') return
      const theme = getTheme(snapshot.themeId)
      const mode = getGameMode(snapshot.modeId)
      const axis = getAxisForLayer(snapshot.blocks.length)

      const result = resolveDrop({
        blocks: snapshot.blocks,
        movingPos: liveMovingPos,
        axis,
        streak: snapshot.streak,
        score: snapshot.score,
        mode,
        colorFn: theme.blockColor,
      })

      const falling = result.overhangPiece
        ? [...snapshot.falling, { ...result.overhangPiece, id: ++seqId }]
        : snapshot.falling

      if (result.isGameOver) {
        const isNewBest = snapshot.score > snapshot.bestScore
        const bestScore = isNewBest ? snapshot.score : snapshot.bestScore
        if (isNewBest) storage.setBestScore(bestScore)
        update({ phase: 'gameover', falling, bestScore })
        emit({ type: 'GAME_OVER', finalScore: snapshot.score, blocksBuilt: snapshot.blocksBuilt, isNewBest })
        return
      }

      const placed = result.placedBlock!
      const blocks = [...snapshot.blocks, placed]
      const pulseId = result.isPerfect ? ++seqId : 0
      const perfectPulse = result.isPerfect
        ? { id: pulseId, x: placed.x, y: placed.y, z: placed.z, w: placed.w, d: placed.d }
        : snapshot.perfectPulse

      update({
        blocks,
        falling,
        perfectPulse,
        comboGlow: result.comboLevel > 0 ? true : snapshot.comboGlow,
        dir: snapshot.dir === 1 ? -1 : 1,
        score: result.newScore,
        blocksBuilt: blocks.length - 1,
        streak: result.newStreak,
        maxCombo: result.isPerfect ? Math.max(snapshot.maxCombo, result.newStreak) : snapshot.maxCombo,
      })

      emit({ type: 'BLOCK_PLACED', isPerfect: result.isPerfect, streak: result.newStreak, comboLevel: result.comboLevel })
      if (!result.isPerfect && result.overhangPiece) emit({ type: 'SLICE', isHeavy: result.isHeavySlice })

      if (result.isPerfect) {
        if (pulseTimer !== null) clearTimeout(pulseTimer)
        pulseTimer = setTimeout(() => {
          if (snapshot.perfectPulse?.id === pulseId) update({ perfectPulse: null })
        }, 700)
      }
      if (result.comboLevel > 0) {
        if (comboTimer !== null) clearTimeout(comboTimer)
        comboTimer = setTimeout(() => {
          if (snapshot.comboGlow) update({ comboGlow: false })
        }, 850)
      }
    },

    removeFalling(id) { update({ falling: snapshot.falling.filter((p) => p.id !== id) }) },

    setTheme(themeId) {
      const theme = getTheme(themeId)
      storage.setThemeId(theme.id)
      emit({ type: 'UI_CLICK' })
      update({ themeId: theme.id })
    },

    setMode(modeId) {
      const mode = getGameMode(modeId)
      storage.setModeId(mode.id)
      emit({ type: 'UI_CLICK' })
      update({ modeId: mode.id })
    },

    toggleMute() {
      const muted = !snapshot.muted
      storage.setMuted(muted)
      update({ muted })
    },

    setWebglLost(webglLost) { update({ webglLost }) },

    dispose() {
      clearTimers()
      stateListeners.clear()
      eventListeners.clear()
    },
  }
}

export const gameEngine = createGameEngine()
