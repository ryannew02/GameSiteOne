import type { GameEvent } from './types.ts'

// Self-contained Web Audio SFX synthesizer (zero external audio files)
let audioCtx: AudioContext | null = null

export function ensureAudio(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!audioCtx) audioCtx = new AudioCtx()
    if (audioCtx.state === 'suspended') void audioCtx.resume()
    return audioCtx
  } catch {
    return null
  }
}

function playPlaceTone(ctx: AudioContext, isPerfect: boolean, streak: number): void {
  const t = ctx.currentTime
  const baseFreq = 440 + Math.min(streak, 12) * 35
  const freq = isPerfect ? baseFreq * 1.5 : baseFreq

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = isPerfect ? 'sine' : 'triangle'
  osc.frequency.setValueAtTime(freq, t)
  if (isPerfect) {
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.08)
  }

  gain.gain.setValueAtTime(0.18, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.2)
}

function playSliceNoise(ctx: AudioContext): void {
  const t = ctx.currentTime
  const bufSize = Math.floor(ctx.sampleRate * 0.12)
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.6

  const src = ctx.createBufferSource()
  src.buffer = buf

  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(800, t)
  filter.frequency.exponentialRampToValueAtTime(200, t + 0.1)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.25, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)

  src.connect(filter).connect(gain).connect(ctx.destination)
  src.start(t)
  src.stop(t + 0.13)
}

function playGameOverTone(ctx: AudioContext): void {
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(350, t)
  osc.frequency.exponentialRampToValueAtTime(80, t + 0.7)

  gain.gain.setValueAtTime(0.2, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.75)
}

/**
 * Single event-driven SFX dispatcher — add new sound effects by adding a case here.
 */
export function handleAudioEvent(event: GameEvent, muted: boolean): void {
  if (muted) return
  const ctx = ensureAudio()
  if (!ctx) return

  switch (event.type) {
    case 'BLOCK_PLACED':
      playPlaceTone(ctx, event.isPerfect, event.streak)
      break
    case 'SLICE':
      playSliceNoise(ctx)
      break
    case 'GAME_OVER':
      playGameOverTone(ctx)
      break
    case 'UI_CLICK':
      break
  }
}
