import React, { useReducer, useState, useRef, useEffect, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { C } from './game/constants.js'
import { storage } from './game/storage.js'
import { getTheme } from './game/themes.js'
import { PHASES, createInitialAppState, gameReducer } from './game/reducer.js'
import {
  ensureAudio,
  playPlace,
  playSlice,
  playGameOver,
  toggleMute,
  getMuteState,
} from './game/audio.js'
import { useGameControls } from './hooks/useGameControls.js'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import HUD from './components/HUD.jsx'
import GameOverlays from './components/GameOverlays.jsx'
import TowerScene from './components/TowerScene.jsx'

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, null, () =>
    createInitialAppState({
      bestScore: storage.getBestScore(),
      themeId: storage.getThemeId(),
    }),
  )

  const [showPerfect, setShowPerfect] = useState(false)
  const [isMuted, setIsMuted] = useState(getMuteState)
  const [shake, setShake] = useState(null)
  const [webglLost, setWebglLost] = useState(false)

  const dropActionRef = useRef(null)
  const perfectTimerRef = useRef(null)
  const canvasElRef = useRef(null)
  const theme = getTheme(state.themeId)

  useEffect(() => {
    return () => {
      clearTimeout(perfectTimerRef.current)
      const el = canvasElRef.current
      if (el) {
        el.removeEventListener('webglcontextlost', el._onLost)
        el.removeEventListener('webglcontextrestored', el._onRestored)
      }
    }
  }, [])

  const handleStart = useCallback(() => {
    ensureAudio()
    dispatch({ type: 'START_GAME' })
  }, [])

  const handleRestart = useCallback(() => {
    ensureAudio()
    clearTimeout(perfectTimerRef.current)
    setShowPerfect(false)
    dispatch({ type: 'RESTART' })
  }, [])

  const handleDrop = useCallback(() => {
    ensureAudio()
    if (state.phase === PHASES.PLAYING) {
      dropActionRef.current?.()
    }
  }, [state.phase])

  const handleTogglePause = useCallback(() => dispatch({ type: 'TOGGLE_PAUSE' }), [])
  const handlePause = useCallback(() => dispatch({ type: 'PAUSE' }), [])
  const handleResume = useCallback(() => dispatch({ type: 'RESUME' }), [])

  const { cooldownMs } = useGameControls({
    phase: state.phase,
    onStart: handleStart,
    onDrop: handleDrop,
    onRestart: handleRestart,
    onTogglePause: handleTogglePause,
    onPause: handlePause,
  })

  const handleBlockPlaced = useCallback(
    ({ score, blocksBuilt, isPerfect, streak, didSlice, isHeavySlice }) => {
      dispatch({ type: 'BLOCK_PLACED', score, blocksBuilt, isPerfect, streak })
      playPlace(isPerfect, streak)

      if (isPerfect) {
        setShowPerfect(true)
        clearTimeout(perfectTimerRef.current)
        perfectTimerRef.current = setTimeout(() => setShowPerfect(false), 1200)
      } else if (didSlice) {
        playSlice()
        if (isHeavySlice) setShake({ heavy: false, ts: Date.now() })
      }
    },
    [],
  )

  const handleGameOver = useCallback(
    (finalScore, blocksBuilt) => {
      dispatch({ type: 'GAME_OVER', score: finalScore, blocksBuilt })
      if (finalScore > state.bestScore) storage.setBestScore(finalScore)
      playGameOver()
      setShake({ heavy: true, ts: Date.now() })
    },
    [state.bestScore],
  )

  const handleSelectTheme = useCallback((themeId) => {
    storage.setThemeId(themeId)
    dispatch({ type: 'SET_THEME', themeId })
  }, [])

  const handleMuteToggle = useCallback(() => {
    ensureAudio()
    setIsMuted(toggleMute())
  }, [])

  return (
    <ErrorBoundary>
      <div className="game-container">
        <GameOverlays
          webglLost={webglLost}
          phase={state.phase}
          score={state.score}
          bestScore={state.bestScore}
          maxCombo={state.maxCombo}
          blocksBuilt={state.blocksBuilt}
          themeId={state.themeId}
          cooldownMs={cooldownMs}
          onStart={handleStart}
          onResume={handleResume}
          onRestart={handleRestart}
          onSelectTheme={handleSelectTheme}
          onInitAudio={ensureAudio}
        />

        <HUD
          phase={state.phase}
          score={state.score}
          streak={state.streak}
          showPerfect={showPerfect}
          isMuted={isMuted}
          onTogglePause={handleTogglePause}
          onToggleMute={handleMuteToggle}
        />

        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: C.CAMERA_POS, fov: C.CAMERA_FOV }}
          gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
          className="game-canvas"
          onPointerDown={handleDrop}
          onCreated={({ gl }) => {
            const el = gl.domElement
            el._onLost = (e) => {
              e.preventDefault()
              setWebglLost(true)
            }
            el._onRestored = () => window.location.reload()
            el.addEventListener('webglcontextlost', el._onLost)
            el.addEventListener('webglcontextrestored', el._onRestored)
            canvasElRef.current = el
          }}
        >
          <TowerScene
            key={state.gameKey}
            phase={state.phase}
            theme={theme}
            shake={shake}
            dropActionRef={dropActionRef}
            onBlockPlaced={handleBlockPlaced}
            onGameOver={handleGameOver}
          />
        </Canvas>
      </div>
    </ErrorBoundary>
  )
}
