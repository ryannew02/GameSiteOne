// src/projects/tower-defense/hooks/useTowerDefense.ts

import { useEffect, useState, useSyncExternalStore } from 'react'
import { ensureTdAudio, handleTdAudioEvent } from '../game/audio.ts'
import { RESTART_COOLDOWN_MS } from '../game/constants.ts'
import { tdEngine } from '../game/engine.ts'
import type { TdPhase, TowerTypeId } from '../game/types.ts'
import { requestTdCameraRotate } from '../render/tdCameraControl.ts'

const BUILD_HOTKEYS: Readonly<Record<string, TowerTypeId>> = {
  Digit1: 'arrow',
  Digit2: 'cannon',
  Digit3: 'frost',
  Digit4: 'laser',
}

export function useTdSnapshot() {
  return useSyncExternalStore(
    (cb) => tdEngine.subscribe(cb),
    () => tdEngine.getSnapshot(),
  )
}

/**
 * Connects browser audio, RAF simulation loop, end-screen restart cooldown,
 * visibility auto-pause, and keyboard shortcuts to the headless engine.
 */
export function useTdLoop(phase: TdPhase) {
  const [remainingMs, setRemainingMs] = useState(0)
  const cooldownMs = phase === 'victory' || phase === 'gameover' ? remainingMs : 0

  // Audio event subscription + unlock on first interaction
  useEffect(() => {
    const unlock = () => ensureTdAudio()
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true, passive: true })
    const unsubscribe = tdEngine.onEvent((evt) => {
      handleTdAudioEvent(evt, tdEngine.getSnapshot().muted)
    })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      unsubscribe()
    }
  }, [])

  // Simulation RAF loop (runs only while actively playing)
  useEffect(() => {
    if (phase !== 'playing') return undefined
    let lastTime = performance.now()
    let rafId = 0

    const step = (now: number) => {
      const dt = Math.min(Math.max(0, (now - lastTime) / 1000), 0.05)
      lastTime = now
      tdEngine.tick(dt)
      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [phase])

  // Restart cooldown bar animation on Victory / Game Over
  useEffect(() => {
    if (phase !== 'victory' && phase !== 'gameover') return undefined
    const endAt = performance.now() + RESTART_COOLDOWN_MS
    let rafId = 0

    const tickCooldown = () => {
      const left = Math.max(0, endAt - performance.now())
      setRemainingMs(left)
      if (left > 0) rafId = requestAnimationFrame(tickCooldown)
    }
    rafId = requestAnimationFrame(tickCooldown)
    return () => cancelAnimationFrame(rafId)
  }, [phase])

  // Auto-pause when tab is backgrounded
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden) tdEngine.pause()
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return
      const target = e.target as HTMLElement | null
      const onInteractiveControl = Boolean(target?.closest('button, select, input'))
      const snap = tdEngine.getSnapshot()
      const inGame = snap.phase === 'playing' || snap.phase === 'paused'

      if (e.code === 'Escape') {
        if (snap.phase === 'playing' && (snap.selectedBuildType !== null || snap.selectedTowerId !== null)) {
          e.preventDefault()
          tdEngine.selectBuildType(null)
          tdEngine.selectTower(null)
          return
        }
        if (inGame) {
          e.preventDefault()
          tdEngine.togglePause()
        }
        return
      }

      if (e.code === 'KeyP' && inGame) {
        e.preventDefault()
        tdEngine.togglePause()
        return
      }

      if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey && inGame) {
        e.preventDefault()
        ensureTdAudio()
        tdEngine.restart()
        return
      }

      if (e.code === 'KeyQ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        requestTdCameraRotate(-1)
        return
      }
      if (e.code === 'KeyE' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        requestTdCameraRotate(1)
        return
      }

      if (snap.phase === 'playing') {
        const buildType = BUILD_HOTKEYS[e.code]
        if (buildType) {
          e.preventDefault()
          tdEngine.selectBuildType(snap.selectedBuildType === buildType ? null : buildType)
          return
        }
        if (e.code === 'KeyU') {
          e.preventDefault()
          tdEngine.upgradeSelectedTower()
          return
        }
        if (e.code === 'KeyS') {
          e.preventDefault()
          tdEngine.sellSelectedTower()
          return
        }
      }

      if ((e.code === 'Space' || e.code === 'Enter') && !onInteractiveControl) {
        e.preventDefault()
        ensureTdAudio()
        if (snap.phase === 'title') {
          tdEngine.start()
        } else if ((snap.phase === 'victory' || snap.phase === 'gameover') && cooldownMs <= 0) {
          tdEngine.restart()
        } else if (snap.phase === 'playing' && !snap.waveActive) {
          tdEngine.sendNextWave()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cooldownMs])

  return { cooldownMs }
}