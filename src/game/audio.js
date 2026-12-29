// Self-contained Web Audio sound effects (zero external assets)

const STORAGE_KEY_MUTED = 'tower_muted'
let audioCtx = null
let muted = readMutedFlag()

function readMutedFlag() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY_MUTED) === 'true'
  } catch {
    return false
  }
}

export function ensureAudio() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!audioCtx) audioCtx = new AudioCtx()
    if (audioCtx.state === 'suspended') audioCtx.resume()
    return audioCtx
  } catch {
    return null
  }
}

export function playPlace(isPerfect, streak) {
  if (muted) return
  const ctx = ensureAudio()
  if (!ctx) return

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

export function playSlice() {
  if (muted) return
  const ctx = ensureAudio()
  if (!ctx) return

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

export function playGameOver() {
  if (muted) return
  const ctx = ensureAudio()
  if (!ctx) return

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

export function toggleMute() {
  muted = !muted
  try {
    localStorage.setItem(STORAGE_KEY_MUTED, String(muted))
  } catch {
    // Ignore storage failures in restricted contexts
  }
  return muted
}

export function getMuteState() {
  return muted
}
