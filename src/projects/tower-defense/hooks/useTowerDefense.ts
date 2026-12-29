// src/projects/tower-defense/hooks/useTowerDefense.ts

import { useRef, useEffect, useSyncExternalStore } from 'react'
import { RESTART_COOLDOWN_MS } from '../game/constants.ts'
import { handleTdAudioEvent, ensureTdAudio } from '../game/audio.ts'
import { tdEngine } from '../game/engine.ts'

export function useTdSnapshot() {
  return useSyncExternalStore(
    (cb) => tdEngine.subscribe(cb),
    () => tdEngine.getSnapshot(),
  )
}

/**
 * Connects browser inputs, audio events, RAF loop, cooldown, and keyboard
 * shortcuts to the headless TowerDefenseEngine in one place.
 */
export function useTdLoop() {
  const rafRef = useRef<number | null>(null)
  const lastTime = useRef<number>(0)
  const cooldownEnd = useRef<number>(0)
  const audioSub = useRef<(() => void) | null>(null)

  // Subscribe to engine events for audio playback
  useEffect(() => {
    audioSub.current = tdEngine.onEvent((evt) => {
      handleTdAudioEvent(evt, tdEngine.getSnapshot().muted)
    })
    return () => { audioSub.current?.() }
  }, [])

  // RAF loop: tick engine while playing
  useEffect(() => {
    const tick = (now: number) => {
      if (lastTime.current === 0) lastTime.current = now
      const dt = Math.min((now - lastTime.current) / 1000, 0.05)
      lastTime.current = now
      tdEngine.tick(dt)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      lastTime.current = 0
    }
  }, [])

  // Cooldown timer for victory / gameover screens
  useEffect(() => {
    const snap = tdEngine.getSnapshot()
    if (snap.phase !== 'victory' && snap.phase !== 'gameover') {
      cooldownEnd.current = 0
      return
    }
    if (cooldownEnd.current === 0) {
      cooldownEnd.current = performance.now() + RESTART_COOLDOWN_MS
    }
  }, [])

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
      // Prevent default for game keys
      const gameKeys = ['Digit1','Digit2','Digit3','Digit4','KeyU','KeyS',
                        'Escape','KeyP','KeyR','Space','Enter']
      if (gameKeys.includes(e.code)) e.preventDefault()

      const snap = tdEngine.getSnapshot()
      const inGame = snap.phase === 'playing' || snap.phase === 'paused'
      const cooldownOk = performance.now() >= cooldownEnd.current

      // Tower build keys 1-4
      if (e.code === 'Digit1') { tdEngine.selectBuildType('arrow'); return }
      if (e.code === 'Digit2') { tdEngine.selectBuildType('cannon'); return }
      if (e.code === 'Digit3') { tdEngine.selectBuildType('frost'); return }
      if (e.code === 'Digit4') { tdEngine.selectBuildType('laser'); return }

      // Escape: clear selection or toggle pause
      if (e.code === 'Escape') {
        if (snap.selectedBuildType !== null || snap.selectedTowerId !== null) {
          tdEngine.selectBuildType(null)
          tdEngine.selectTower(null)
          return
        }
        if (inGame) { tdEngine.togglePause(); return }
        return
      }

      // P: toggle pause
      if (e.code === 'KeyP' && inGame) { tdEngine.togglePause(); return }

      // R: restart (no modifier keys)
      if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (inGame) { ensureTdAudio(); tdEngine.restart(); return }
      }

      // U: upgrade selected tower
      if (e.code === 'KeyU' && inGame) { tdEngine.upgradeSelectedTower(); return }

      // S: sell selected tower
      if (e.code === 'KeyS' && inGame) { tdEngine.sellSelectedTower(); return }

      // Space / Enter: primary action
      if (e.code === 'Space' || e.code === 'Enter') {
        ensureTdAudio()
        if (snap.phase === 'title') { tdEngine.start(); return }
        if ((snap.phase === 'victory' || snap.phase === 'gameover') && cooldownOk) {
          tdEngine.restart(); return
        }
        if (snap.phase === 'playing' && !snap.waveActive) { tdEngine.sendNextWave(); return }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const restartCooldownRemaining = Math.max(0, cooldownEnd.current - performance.now())
  const restartCooldownReady = restartCooldownRemaining === 0

  return { restartCooldownRemaining, restartCooldownReady }
}