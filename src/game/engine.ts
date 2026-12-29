import { playTone } from './audio.ts'
import {
  createInitialSnapshot,
  type EventListener,
  type GameEngine,
  type StateListener,
} from './engineTypes.ts'
import {
  buildInitialFeatureState,
  computeFeatureScoreBonus,
  computeFeatureSpeedMultiplier,
  runOnEvent,
  runOnRunStart,
} from './featureRunner.ts'
import type { FeatureContext, GameFeatureLogic } from './featureTypes.ts'
import { createInitialBlocks, getAxisForLayer, resolveDrop } from './logic.ts'
import { getGameMode } from './modes.ts'
import { browserStorage } from './storage.ts'
import { getTheme } from './themes.ts'
import type { GameEvent, GameSnapshot, GameStorage } from './types.ts'

export type { GameEngine } from './engineTypes.ts'

export function createGameEngine(
  storage: GameStorage = browserStorage,
  initialFeatures: readonly GameFeatureLogic[] = [],
): GameEngine {
  let features: readonly GameFeatureLogic[] = initialFeatures
  let snapshot = createInitialSnapshot(storage, features)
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

  const getFeatureState = <T,>(featureId: string, fallback: T): T =>
    featureId in snapshot.featureState ? (snapshot.featureState[featureId] as T) : fallback

  const setFeatureState = <T,>(featureId: string, value: T) => {
    update({ featureState: { ...snapshot.featureState, [featureId]: value } })
  }

  const makeCtx = (featureId: string): FeatureContext => ({
    getSnapshot: () => snapshot,
    getState: (fallback) => getFeatureState(featureId, fallback),
    setState: (value) => setFeatureState(featureId, value),
    storage,
    playTone: (opts) => playTone(opts, snapshot.muted),
    emitEvent: (name, payload) => emit({ type: 'FEATURE_EVENT', featureId, name, payload }),
  })

  const emit = (event: GameEvent) => {
    for (const listener of eventListeners) listener(event)
    runOnEvent(features, event, makeCtx)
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
    registerFeatures(nextFeatures) {
      features = nextFeatures
      update({ featureState: { ...buildInitialFeatureState(features), ...snapshot.featureState } })
    },
    getFeatureState,
    setFeatureState,
    getSwingSpeedMultiplier: () => computeFeatureSpeedMultiplier(features, makeCtx),
    setLiveMovingPos(pos) { liveMovingPos = pos },
    getLiveMovingPos: () => liveMovingPos,

    start() {
      if (snapshot.phase !== 'title') return
      emit({ type: 'UI_CLICK' })
      update({ phase: 'playing' })
      runOnRunStart(features, makeCtx)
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
        featureState: buildInitialFeatureState(features),
      })
      runOnRunStart(features, makeCtx)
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

      const bonus = computeFeatureScoreBonus(features, result, makeCtx)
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
        score: result.newScore + bonus,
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
