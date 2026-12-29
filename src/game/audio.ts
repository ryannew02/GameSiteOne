import type { GameEvent, ToneOptions } from './types.ts'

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

/**
 * Reusable tone synth primitive so any feature plugin can play custom SFX
 * without editing `src/game/audio.ts`.
 */
export function playTone(opts: ToneOptions, muted = false): void {
  if (muted) return
  const ctx = ensureAudio()
  if (!ctx) return

  const t = ctx.currentTime
  const duration = opts.duration ?? 0.18
  const volume = opts.volume ?? 0.18

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = opts.type ?? 'sine'
  osc.frequency.setValueAtTime(opts.freq, t)
  if (opts.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), t + duration)
  }

  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duration + 0.02)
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

export function handleAudioEvent(event: GameEvent, muted: boolean): void {
  if (muted) return
  const ctx = ensureAudio()
  if (!ctx) return

  switch (event.type) {
    case 'BLOCK_PLACED': {
      const baseFreq = 440 + Math.min(event.streak, 12) * 35
      const freq = event.isPerfect ? baseFreq * 1.5 : baseFreq
      playTone({
        freq,
        endFreq: event.isPerfect ? freq * 1.25 : undefined,
        duration: 0.18,
        type: event.isPerfect ? 'sine' : 'triangle',
        volume: 0.18,
      })
      break
    }
    case 'SLICE':
      playSliceNoise(ctx)
      break
    case 'GAME_OVER':
      playTone({ freq: 350, endFreq: 80, duration: 0.7, type: 'sine', volume: 0.2 })
      break
    case 'UI_CLICK':
    case 'FEATURE_EVENT':
      break
  }
}
