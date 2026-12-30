// src/projects/tower-defense/game/audio.ts

import type { TdEvent } from './types.ts'

// Self-contained Web Audio SFX synthesizer (zero external audio files)
let audioCtx: AudioContext | null = null

export function ensureTdAudio(): AudioContext | null {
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
  duration = 0.15,
  type: OscillatorType = 'sine',
  volume = 0.15,
  endFreq?: number,
): void {
  const ctx = ensureTdAudio()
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

function playNoise(ctx: AudioContext, duration = 0.1): void {
  const t = ctx.currentTime
  const bufSize = Math.floor(ctx.sampleRate * duration)
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buf
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(600, t)
  filter.frequency.exponentialRampToValueAtTime(150, t + duration)
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.2, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start(t)
  src.stop(t + duration + 0.02)
}

// Per-event cooldowns to prevent audio clipping at 2x speed
const sfxCooldowns = new Map<string, number>()
const SHOT_COOLDOWN_MS = 45
const KILL_COOLDOWN_MS = 50

function allowSfx(key: string, cooldownMs: number): boolean {
  const now = performance.now()
  const last = sfxCooldowns.get(key) ?? -cooldownMs
  if (now - last < cooldownMs) return false
  sfxCooldowns.set(key, now)
  return true
}

export function handleTdAudioEvent(event: TdEvent, muted: boolean): void {
  if (muted) return
  const ctx = ensureTdAudio()
  if (!ctx) return

  switch (event.type) {
    case 'TOWER_BUILT':
      playTone(520, 0.18, 'sine', 0.15, 780)
      break
    case 'TOWER_UPGRADED':
      playTone(600, 0.12, 'sine', 0.15, 900)
      setTimeout(() => playTone(900, 0.15, 'sine', 0.15, 1200), 100)
      break
    case 'TOWER_SOLD':
      playTone(400, 0.15, 'triangle', 0.12, 200)
      break
    case 'TOWER_SHOT':
      if (allowSfx('shot', SHOT_COOLDOWN_MS)) playTone(800, 0.06, 'square', 0.08)
      break
    case 'ENEMY_KILLED':
      if (allowSfx('kill', KILL_COOLDOWN_MS)) {
        playNoise(ctx, 0.08)
        playTone(200, 0.1, 'sawtooth', 0.1, 80)
      }
      break
    case 'LIFE_LOST':
      playTone(250, 0.3, 'sawtooth', 0.18, 60)
      break
    case 'WAVE_STARTED':
      playTone(350, 0.1, 'square', 0.1, 500)
      setTimeout(() => playTone(500, 0.12, 'square', 0.1, 700), 80)
      break
    case 'WAVE_CLEARED':
      playTone(440, 0.12, 'sine', 0.15, 550)
      setTimeout(() => playTone(550, 0.12, 'sine', 0.15, 660), 100)
      setTimeout(() => playTone(660, 0.2, 'sine', 0.15, 880), 200)
      break
    case 'VICTORY':
      playTone(523, 0.15, 'sine', 0.18, 659)
      setTimeout(() => playTone(659, 0.15, 'sine', 0.18, 784), 150)
      setTimeout(() => playTone(784, 0.3, 'sine', 0.2, 1047), 300)
      break
    case 'GAME_OVER':
      playTone(350, 0.5, 'sawtooth', 0.2, 60)
      break
    case 'EARLY_BONUS':
      playTone(880, 0.1, 'sine', 0.15, 1100)
      break
    case 'TOWER_PLACED':
      playTone(600, 0.08, 'sine', 0.12, 800)
      break
  }
}
