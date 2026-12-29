import { useState, useEffect } from 'react'
import { C } from '../game/constants.js'
import { PHASES } from '../game/reducer.js'

/**
 * Encapsulates keyboard shortcuts, visibility auto-pause, and Game Over cooldown.
 */
export function useGameControls({ phase, onStart, onDrop, onRestart, onTogglePause, onPause }) {
  const [remainingMs, setRemainingMs] = useState(0)
  const cooldownMs = phase === PHASES.GAME_OVER ? remainingMs : 0

  // Animate the restart cooldown bar whenever entering GAME_OVER
  useEffect(() => {
    if (phase !== PHASES.GAME_OVER) return undefined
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
      if (document.hidden && phase === PHASES.PLAYING) onPause()
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [phase, onPause])

  // Keyboard shortcuts: Space/Enter for primary action, Escape/P for pause
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (phase === PHASES.PLAYING || phase === PHASES.PAUSED) {
          e.preventDefault()
          onTogglePause()
        }
        return
      }
      if (e.code !== 'Space' && e.code !== 'Enter') return
      e.preventDefault()

      if (phase === PHASES.TITLE) {
        onStart()
      } else if (phase === PHASES.GAME_OVER && cooldownMs <= 0) {
        onRestart()
      } else if (phase === PHASES.PLAYING) {
        onDrop()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, cooldownMs, onStart, onDrop, onRestart, onTogglePause])

  return { cooldownMs }
}
