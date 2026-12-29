import { useState, useEffect, useRef } from 'react'
import { handleAudioEvent, ensureAudio } from '../game/audio.ts'
import { C } from '../game/constants.ts'
import { gameEngine } from '../game/engine.ts'
import type { GamePhase } from '../game/types.ts'

export interface ShakeTrigger {
  heavy: boolean
  ts: number
}

/**
 * Connects browser inputs, audio events, camera shake, perfect toast, and cooldown
 * to the headless GameEngine in one place.
 */
export function useGameControls(phase: GamePhase) {
  const [showPerfect, setShowPerfect] = useState(false)
  const [shake, setShake] = useState<ShakeTrigger | null>(null)
  const [remainingMs, setRemainingMs] = useState(0)
  const perfectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cooldownMs = phase === 'gameover' ? remainingMs : 0

  // Subscribe audio, toast, and camera shake to typed GameEvents
  useEffect(() => {
    const unsubscribe = gameEngine.onEvent((event) => {
      handleAudioEvent(event, gameEngine.getSnapshot().muted)

      if (event.type === 'BLOCK_PLACED' && event.isPerfect) {
        setShowPerfect(true)
        if (perfectTimerRef.current !== null) clearTimeout(perfectTimerRef.current)
        perfectTimerRef.current = setTimeout(() => setShowPerfect(false), 1100)
      } else if (event.type === 'SLICE' && event.isHeavy) {
        setShake({ heavy: false, ts: Date.now() })
      } else if (event.type === 'GAME_OVER') {
        setShowPerfect(false)
        setShake({ heavy: true, ts: Date.now() })
      }
    })

    return () => {
      unsubscribe()
      if (perfectTimerRef.current !== null) clearTimeout(perfectTimerRef.current)
    }
  }, [])

  // Animate the restart cooldown bar on Game Over
  useEffect(() => {
    if (phase !== 'gameover') return undefined
    const endAt = performance.now() + C.RESTART_COOLDOWN_MS

    let rafId = 0
    const tick = () => {
      const remaining = Math.max(0, endAt - performance.now())
      setRemainingMs(remaining)
      if (remaining > 0) rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [phase])

  // Auto-pause when tab is backgrounded
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden) gameEngine.pause()
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [])

  // Keyboard shortcuts: Space/Enter for primary action, Escape/P for pause, R for restart
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (phase === 'playing' || phase === 'paused') {
          e.preventDefault()
          gameEngine.togglePause()
        }
        return
      }
      if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (phase === 'playing' || phase === 'paused') {
          e.preventDefault()
          ensureAudio()
          gameEngine.restart()
        }
        return
      }
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()
      ensureAudio()

      if (phase === 'title') {
        gameEngine.start()
      } else if (phase === 'gameover' && cooldownMs <= 0) {
        gameEngine.restart()
      } else if (phase === 'playing') {
        gameEngine.drop()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, cooldownMs])

  return { showPerfect, shake, cooldownMs }
}
