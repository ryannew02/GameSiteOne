import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { C } from './game/constants.js'
import {
  ensureAudio,
  playPlace,
  playSlice,
  playGameOver,
  toggleMute,
  getMuteState,
} from './game/audio.js'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import HUD from './components/HUD.jsx'
import GameOverlays from './components/GameOverlays.jsx'
import TowerScene from './components/TowerScene.jsx'

const STORAGE_KEY_BEST = 'tower_best'

function readBestScore() {
  try {
    return parseInt(localStorage.getItem(STORAGE_KEY_BEST) || '0', 10) || 0
  } catch {
    return 0
  }
}

export default function App() {
  const [gameKey, setGameKey] = useState(0)
  const [started, setStarted] = useState(false)
  const [over, setOver] = useState(false)
  const [paused, setPaused] = useState(false)
  const [score, setScore] = useState(0)
  const [blocksBuilt, setBlocksBuilt] = useState(0)
  const [bestScore, setBestScore] = useState(readBestScore)
  const [streak, setStreak] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [showPerfect, setShowPerfect] = useState(false)
  const [isMuted, setIsMuted] = useState(getMuteState)
  const [shake, setShake] = useState(null)
  const [cooldownMs, setCooldownMs] = useState(0)
  const [webglLost, setWebglLost] = useState(false)

  const dropActionRef = useRef(null)
  const perfectTimerRef = useRef(null)
  const canvasElRef = useRef(null)

  useEffect(() => {
    return () => clearTimeout(perfectTimerRef.current)
  }, [])

  // Smoothly animate the restart cooldown bar on Game Over
  useEffect(() => {
    if (!over) {
      setCooldownMs(0)
      return
    }
    const endAt = performance.now() + C.RESTART_COOLDOWN_MS
    setCooldownMs(C.RESTART_COOLDOWN_MS)

    let rafId = 0
    const tick = () => {
      const remaining = Math.max(0, endAt - performance.now())
      setCooldownMs(remaining)
      if (remaining > 0) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [over])

  // Auto-pause when tab is backgrounded
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden && started && !over) setPaused(true)
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [started, over])

  // Clean up WebGL context listeners on unmount
  useEffect(() => {
    return () => {
      const el = canvasElRef.current
      if (!el) return
      el.removeEventListener('webglcontextlost', el._onLost)
      el.removeEventListener('webglcontextrestored', el._onRestored)
    }
  }, [])

  const initAudio = useCallback(() => {
    ensureAudio()
  }, [])

  const triggerShake = useCallback((heavy) => {
    setShake({ heavy, ts: Date.now() })
  }, [])

  const handleStart = useCallback(() => {
    initAudio()
    setStarted(true)
    setOver(false)
    setPaused(false)
  }, [initAudio])

  const handleRestart = useCallback(() => {
    if (cooldownMs > 0) return
    initAudio()
    clearTimeout(perfectTimerRef.current)
    setGameKey((k) => k + 1)
    setScore(0)
    setBlocksBuilt(0)
    setStreak(0)
    setMaxCombo(0)
    setShowPerfect(false)
    setOver(false)
    setPaused(false)
    setStarted(true)
  }, [cooldownMs, initAudio])

  const handleCanvasTap = useCallback(() => {
    initAudio()
    if (started && !over && !paused) {
      dropActionRef.current?.()
    }
  }, [started, over, paused, initAudio])

  // Keyboard controls: Space/Enter to start/drop/restart, Escape/P to pause
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (started && !over) {
          e.preventDefault()
          setPaused((p) => !p)
        }
        return
      }
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()

      if (!started && !over) {
        handleStart()
      } else if (over) {
        handleRestart()
      } else if (!paused) {
        handleCanvasTap()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [started, over, paused, handleStart, handleRestart, handleCanvasTap])

  const handleScoreChange = useCallback((newScore, built) => {
    setScore(newScore)
    setBlocksBuilt(built)
  }, [])

  const handlePlace = useCallback((isPerfect, nextStreak) => {
    playPlace(isPerfect, nextStreak)
    setStreak(nextStreak)
    if (isPerfect) {
      setMaxCombo((prev) => Math.max(prev, nextStreak))
    }
  }, [])

  const handlePerfectDrop = useCallback(() => {
    setShowPerfect(true)
    clearTimeout(perfectTimerRef.current)
    perfectTimerRef.current = setTimeout(() => setShowPerfect(false), 1200)
  }, [])

  const handleSlice = useCallback(
    (isHeavy) => {
      playSlice()
      if (isHeavy) triggerShake(false)
    },
    [triggerShake],
  )

  const handleGameOver = useCallback(
    (finalScore, built) => {
      setScore(finalScore)
      setBlocksBuilt(built)
      setOver(true)
      setPaused(false)
      playGameOver()
      triggerShake(true)
      setBestScore((prev) => {
        if (finalScore <= prev) return prev
        try {
          localStorage.setItem(STORAGE_KEY_BEST, String(finalScore))
        } catch {
          // Ignore storage errors
        }
        return finalScore
      })
    },
    [triggerShake],
  )

  const handleMuteToggle = useCallback(() => {
    initAudio()
    setIsMuted(toggleMute())
  }, [initAudio])

  return (
    <ErrorBoundary>
      <div className="game-container">
        <GameOverlays
          webglLost={webglLost}
          started={started}
          over={over}
          paused={paused}
          score={score}
          bestScore={bestScore}
          maxCombo={maxCombo}
          blocksBuilt={blocksBuilt}
          cooldownMs={cooldownMs}
          onStart={handleStart}
          onResume={() => setPaused(false)}
          onRestart={handleRestart}
          onInitAudio={initAudio}
        />

        <HUD
          started={started}
          over={over}
          paused={paused}
          score={score}
          streak={streak}
          showPerfect={showPerfect}
          isMuted={isMuted}
          onTogglePause={() => setPaused((p) => !p)}
          onToggleMute={handleMuteToggle}
        />

        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: C.CAMERA_POS, fov: C.CAMERA_FOV }}
          gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
          className="game-canvas"
          onPointerDown={handleCanvasTap}
          onCreated={({ gl }) => {
            const el = gl.domElement
            const onLost = (e) => {
              e.preventDefault()
              setWebglLost(true)
            }
            const onRestored = () => window.location.reload()
            el._onLost = onLost
            el._onRestored = onRestored
            el.addEventListener('webglcontextlost', onLost)
            el.addEventListener('webglcontextrestored', onRestored)
            canvasElRef.current = el
          }}
        >
          <TowerScene
            key={gameKey}
            started={started}
            paused={paused}
            over={over}
            shake={shake}
            dropActionRef={dropActionRef}
            onScoreChange={handleScoreChange}
            onPerfectDrop={handlePerfectDrop}
            onPlace={handlePlace}
            onSlice={handleSlice}
            onGameOver={handleGameOver}
          />
        </Canvas>
      </div>
    </ErrorBoundary>
  )
}
