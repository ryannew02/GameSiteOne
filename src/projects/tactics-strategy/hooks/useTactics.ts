// src/projects/tactics-strategy/hooks/useTactics.ts

import { useEffect, useState, useSyncExternalStore } from 'react'
import { ensureTsAudio, handleTsAudioEvent } from '../game/audio.ts'
import { RESTART_COOLDOWN_MS } from '../game/constants.ts'
import { tacticsEngine } from '../game/engine.ts'
import type { TsPhase } from '../game/types.ts'
import { requestCameraRotate } from '../render/cameraControl.ts'

const CURSOR_DELTAS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
}

export function useTacticsSnapshot() {
  return useSyncExternalStore(
    (cb) => tacticsEngine.subscribe(cb),
    () => tacticsEngine.getSnapshot(),
  )
}

export function useTacticsLoop(phase: TsPhase) {
  const [remainingMs, setRemainingMs] = useState(0)
  const cooldownMs = phase === 'victory' || phase === 'defeat' ? remainingMs : 0

  // Audio subscription + unlock on first interaction
  useEffect(() => {
    const unlock = () => ensureTsAudio()
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true, passive: true })
    const unsubscribe = tacticsEngine.onEvent((evt) => {
      handleTsAudioEvent(evt, tacticsEngine.getSnapshot().muted)
    })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      unsubscribe()
    }
  }, [])

  // Simulation RAF loop (AI steps, floating notices, turn banners)
  useEffect(() => {
    if (phase === 'title' || phase === 'paused') return undefined
    let lastTime = performance.now()
    let rafId = 0
    const step = (now: number) => {
      const dt = Math.min(Math.max(0, (now - lastTime) / 1000), 0.05)
      lastTime = now
      tacticsEngine.tick(dt)
      rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [phase])

  // End-screen restart cooldown bar animation
  useEffect(() => {
    if (phase !== 'victory' && phase !== 'defeat') return undefined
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

  // Auto-pause when tab is hidden
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden) tacticsEngine.pause()
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [])

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return
      const target = e.target as HTMLElement | null
      const onInteractiveControl = Boolean(target?.closest('button, select, input'))
      const snap = tacticsEngine.getSnapshot()
      const inBattle =
        snap.phase === 'playerTurn' || snap.phase === 'enemyTurn' || snap.phase === 'paused'

      if (e.code === 'Escape') {
        if (snap.phase === 'playerTurn' && snap.selectedUnitId !== null) {
          e.preventDefault()
          tacticsEngine.clearSelection()
          return
        }
        if (inBattle) {
          e.preventDefault()
          tacticsEngine.togglePause()
        }
        return
      }

      if (e.code === 'KeyP' && inBattle) {
        e.preventDefault()
        tacticsEngine.togglePause()
        return
      }

      if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey && inBattle) {
        e.preventDefault()
        ensureTsAudio()
        tacticsEngine.restart()
        return
      }

      if (e.code === 'KeyQ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        requestCameraRotate(-1)
        return
      }
      if (e.code === 'KeyE' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        requestCameraRotate(1)
        return
      }

      if (snap.phase === 'playerTurn') {
        const delta = CURSOR_DELTAS[e.code]
        if (delta) {
          e.preventDefault()
          tacticsEngine.setCursor(snap.cursor.col + delta[0], snap.cursor.row + delta[1])
          return
        }
        if (e.code === 'KeyZ') {
          e.preventDefault()
          tacticsEngine.undoLastMove()
          return
        }
        if (e.code === 'KeyT') {
          e.preventDefault()
          ensureTsAudio()
          tacticsEngine.endPlayerTurn()
          return
        }
      }

      if ((e.code === 'Space' || e.code === 'Enter') && !onInteractiveControl) {
        e.preventDefault()
        ensureTsAudio()
        if (snap.phase === 'title') {
          tacticsEngine.start()
        } else if ((snap.phase === 'victory' || snap.phase === 'defeat') && cooldownMs <= 0) {
          tacticsEngine.restart()
        } else if (snap.phase === 'playerTurn') {
          tacticsEngine.selectTile(snap.cursor.col, snap.cursor.row)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [cooldownMs])

  return { cooldownMs }
}
