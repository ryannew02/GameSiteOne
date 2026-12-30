// src/projects/tactics-strategy/game/audio.ts

import type { TsEvent } from './types.ts'

let audioCtx: AudioContext | null = null
const sfxCooldowns = new Map<string, number>()

export function ensureTsAudio(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!audioCtx) audioCtx = new AudioCtx()
    if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => undefined)
    return audioCtx
  } catch {
    return null
  }
}

function playTone(
  freq: number,
  duration = 0.12,
  type: OscillatorType = 'sine',
  volume = 0.12,
  endFreq?: number,
): void {
  const ctx = ensureTsAudio()
  if (!ctx) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration)
  }
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
}

function allowSfx(key: string, cooldownMs: number): boolean {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const last = sfxCooldowns.get(key) ?? -cooldownMs
  if (now - last < cooldownMs) return false
  sfxCooldowns.set(key, now)
  return true
}

export function handleTsAudioEvent(event: TsEvent, muted: boolean): void {
  if (muted) return
  if (!ensureTsAudio()) return

  switch (event.type) {
    case 'SELECT':
      if (allowSfx('select', 40)) playTone(520, 0.05, 'triangle', 0.07, 640)
      break
    case 'MOVE':
      if (allowSfx('move', 80)) playTone(260, 0.07, 'triangle', 0.08, 340)
      break
    case 'ATTACK':
      if (allowSfx('attack', 90)) {
        playTone(180, 0.11, 'sawtooth', 0.12, 75)
        if (event.counter > 0) setTimeout(() => playTone(150, 0.09, 'sawtooth', 0.09, 65), 90)
      }
      break
    case 'HEAL':
      if (allowSfx('heal', 90)) {
        playTone(523, 0.1, 'sine', 0.1, 659)
        setTimeout(() => playTone(659, 0.14, 'sine', 0.1, 784), 85)
      }
      break
    case 'UNIT_DEFEATED':
      if (allowSfx('defeat_unit', 80)) playTone(220, 0.18, 'square', 0.09, 80)
      break
    case 'HQ_CAPTURED':
      playTone(440, 0.14, 'triangle', 0.14, 660)
      setTimeout(() => playTone(660, 0.22, 'triangle', 0.15, 880), 120)
      break
    case 'TURN_START':
      if (allowSfx('turn', 120)) {
        playTone(event.faction === 'player' ? 440 : 280, 0.1, 'sine', 0.1, event.faction === 'player' ? 560 : 220)
      }
      break
    case 'VICTORY':
      playTone(523, 0.14, 'sine', 0.15, 659)
      setTimeout(() => playTone(659, 0.14, 'sine', 0.15, 784), 140)
      setTimeout(() => playTone(784, 0.28, 'sine', 0.16, 1047), 280)
      break
    case 'DEFEAT':
      playTone(320, 0.25, 'sawtooth', 0.14, 180)
      setTimeout(() => playTone(200, 0.35, 'sawtooth', 0.15, 90), 220)
      break
  }
}
