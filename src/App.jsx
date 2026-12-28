import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'

// ─── Error Boundary for WebGL context-lost recovery ───
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  componentDidCatch(error, info) {
    if (error.message?.includes('WebGL') || error.code === 'WEBGL_CONTEXT_LOST') {
      console.warn('[ErrorBoundary] WebGL context lost — showing recovery UI')
    }
  }
  render() {
    if (this.state.hasError) {
      const isWebGL = this.state.error?.message?.includes('WebGL') || this.state.error?.message?.includes('context lost') || this.state.error?.code === 'WEBGL_CONTEXT_LOST'
      return (
        <div className="error-overlay">
          <div className="error-card">
            <h2>⚠ Graphics Error</h2>
            <p style={{ marginBottom: '0.75rem' }}>Your device's GPU may have reset. Please refresh the page.</p>
            {this.state.error && this.state.error.message && (
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', marginBottom: '1rem', wordBreak: 'break-all', fontFamily: 'monospace', lineHeight: 1.4 }}>
                {this.state.error.message}
              </p>
            )}
            {!isWebGL && !this.state.error?.message?.includes('WebGL') && (
              <p style={{ fontSize: '0.8rem', color: '#ff6b6b', marginBottom: '1rem' }}>
                ⚠ This is a JavaScript error, not a GPU issue.
              </p>
            )}
            <button className="play-btn" onClick={() => window.location.reload()}>
              ↻ Refresh
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Preferences ───
const prefersReducedMotion = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
  : false

// ─── Web Audio Sound Manager (zero external assets) ───
const AudioCtx = window.AudioContext || window.webkitAudioContext
let audioCtx = null
let muted = localStorage.getItem('tower_muted') === 'true'

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new AudioCtx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

function playPlace(isPerfect, streak) {
  if (muted) return
  const ctx = ensureAudio()
  const t = ctx.currentTime
  // Base pitch rises with perfect streak (up to 8 octaves worth)
  const baseFreq = 440 + Math.min(streak, 12) * 35
  const freq = isPerfect ? baseFreq * 1.5 : baseFreq
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = isPerfect ? 'sine' : 'triangle'
  osc.frequency.setValueAtTime(freq, t)
  if (isPerfect) {
    // Slight upward sweep for extra sparkle
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.08)
  }
  gain.gain.setValueAtTime(0.18, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.2)
}

function playSlice() {
  if (muted) return
  const ctx = ensureAudio()
  const t = ctx.currentTime
  // White noise burst filtered low for a crisp "shhh"
  const bufSize = ctx.sampleRate * 0.12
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

function playGameOver() {
  if (muted) return
  const ctx = ensureAudio()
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

function toggleMute() {
  muted = !muted
  localStorage.setItem('tower_muted', String(muted))
  return muted
}

function getMuteState() {
  return muted
}

const C = {
  pw: 4, ph: 0.5, pd: 4,
  bw: 4, bh: 0.5, bd: 4,
  cam: [0, 8, 12],
  PERFECT_THRESHOLD: 0.15,
  PERFECT_SCORE: 5,
  COMBO_THRESHOLD: 3,
  COMBO_EXPANSION: 0.18,
  BASE_SPEED: 3,
  MAX_SPEED_MULT: 2.8,
  SPEED_STEP: 0.018,
}

// Lightweight HSL gradient: hue sweeps 0→360 over ~30 blocks, keeping saturation/brightness high
function hslColor(idx) {
  const h = ((idx * 17) % 360)
  return `hsl(${h}, 75%, ${55 + Math.min(idx, 10) * 1.5}%)`
}

function Tower({ blocks, perfectIdx, comboGlow, comboLevel }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.1 }), [])
  const glowMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#FFD700',
    emissive: '#FFD700',
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0.35,
    roughness: 0.2,
    metalness: 0.3,
  }), [])
  const glowGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const glowRef = useRef()
  useFrame(({ clock }) => {
    if (!glowRef.current) return
    const t = clock.getElapsedTime()
    const pulse = comboGlow
      ? 0.3 + Math.sin(t * 12) * 0.15 * Math.max(0, 1 - (t % 1))
      : 0
    glowMat.emissiveIntensity = pulse * (1 + comboLevel * 0.3)
    glowMat.opacity = 0.2 + pulse * 0.3
  })

  const lastBlock = blocks[blocks.length - 1]
  return (
    <group>
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, b.z]} castShadow receiveShadow>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <primitive object={mat} attach="material" color={b.c} />
        </mesh>
      ))}
      {comboGlow && lastBlock && (
        <mesh ref={glowRef} position={[lastBlock.x, lastBlock.y, lastBlock.z]}>
          <primitive object={glowGeo} attach="geometry" args={[lastBlock.w + 0.3, lastBlock.h + 0.3, lastBlock.d + 0.3]} />
          <primitive object={glowMat} attach="material" />
        </mesh>
      )}
    </group>
  )
}

// Animated overhang piece that falls off with gravity and fades
function FallingPiece({ pos, w, h, d, color, onComplete }) {
  const ref = useRef()
  const vel = useRef(0)
  const startTime = useRef(0)
  const active = useRef(false)
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  useEffect(() => {
    return () => {
      geo.dispose()
      ref.current?.material?.dispose()
    }
  }, [geo])
  useFrame(({ clock }) => {
    if (!ref.current) return
    if (!active.current) { active.current = true; startTime.current = clock.getElapsedTime(); ref.current.material.opacity = 1; ref.current.material.transparent = true }
    const t = clock.getElapsedTime() - startTime.current
    vel.current -= 18 * 0.016
    ref.current.position.y += vel.current
    // Fade out when falling below a threshold
    if (ref.current.position.y < pos[1] - 2) {
      ref.current.material.opacity = Math.max(0, 1 - (t - 0.5) / 1.5)
      if (ref.current.material.opacity <= 0.01) onComplete()
    }
  })
  return (
    <mesh ref={ref} position={[pos[0], pos[1], pos[2]]} castShadow>
      <primitive object={geo} attach="geometry" args={[w, h, d]} />
      <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} transparent />
    </mesh>
  )
}

// Floating "PERFECT!" indicator that rises and fades
function PerfectIndicator({ position }) {
  const ref = useRef()
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), [])
  useEffect(() => {
    return () => { geo.dispose(); ref.current?.material?.dispose() }
  }, [geo])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.getElapsedTime()
    ref.current.position.y = position[1] + 1 + t * 1.5
    ref.current.material.opacity = Math.max(0, 1 - t / 1.2)
    const s = 1 + Math.sin(t * 8) * 0.05 * Math.max(0, 1 - t)
    ref.current.scale.setScalar(s)
  })
  return (
    <mesh ref={ref} position={position}>
      <primitive object={geo} attach="geometry" args={[3, 0.8]} />
      <meshBasicMaterial color="#FFD700" transparent depthWrite={false} />
    </mesh>
  )
}

function Platform() {
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  return (
    <mesh position={[0, -C.ph/2, 0]} castShadow receiveShadow>
      <primitive object={geo} attach="geometry" args={[C.pw, C.ph, C.pd]} />
      <meshStandardMaterial color="#2C3E50" roughness={0.5} metalness={0.3} />
    </mesh>
  )
}

// Camera shake on heavy slice or game over (respects reduced-motion)
function CameraShaker({ shake, intensity = 0.15, duration = 400 }) {
  const { camera } = useThree()
  const shakeStart = useRef(null)
  const origPos = useRef(new THREE.Vector3())
  const isHeavy = typeof shake === 'object' && shake !== null && shake.heavy

  useEffect(() => {
    if (!shake || prefersReducedMotion) return
    origPos.current.copy(camera.position)
    shakeStart.current = performance.now()
    const h = setTimeout(() => {
      camera.position.copy(origPos.current)
      shakeStart.current = null
    }, duration)
    return () => clearTimeout(h)
  }, [shake, camera, duration])

  useFrame(() => {
    if (!shakeStart.current || prefersReducedMotion) return
    const elapsed = performance.now() - shakeStart.current
    if (elapsed > duration) return
    const t = elapsed / duration
    const decay = 1 - t
    const amp = isHeavy ? intensity * 2.5 : intensity
    camera.position.x = origPos.current.x + Math.sin(elapsed * 0.05) * amp * decay
    camera.position.y = origPos.current.y + Math.cos(elapsed * 0.07) * amp * decay * 0.6
  })

  return null
}

// Dynamic sky/background color shifts every 10 blocks
function DynamicBackground({ blockCount }) {
  const { scene } = useThree()
  const hue = useMemo(() => {
    const baseHue = 220 // starting blue-ish
    const shift = Math.floor(blockCount / 10) * 25
    return baseHue + shift
  }, [blockCount])
  const bgColor = useMemo(() => {
    const h = hue % 360
    return new THREE.Color(`hsl(${h}, 60%, 12%)`)
  }, [hue])

  useEffect(() => {
    scene.background = bgColor
  }, [scene, bgColor])

  return null
}

function MovingBlock({ pos, w, d, color, dir, onDrop, done, speedMult }) {
  const ref = useRef()
  const p = useRef(new THREE.Vector3(pos[0], pos[1], pos[2]))
  const dr = useRef(dir)
  const doneRef = useRef(done)
  const onDropRef = useRef(onDrop)
  useEffect(() => { p.current.set(pos[0], pos[1], pos[2]); dr.current = dir }, [pos, dir])
  useEffect(() => { doneRef.current = done }, [done])
  useEffect(() => { onDropRef.current = onDrop }, [onDrop])
  useFrame(({ clock }) => {
    if (doneRef.current || !ref.current) return
    const spd = C.BASE_SPEED * speedMult
    p.current.x = pos[0] + Math.sin(clock.getElapsedTime() * dr.current * spd) * w
    ref.current.position.copy(p.current)
  })
  const click = useCallback((e) => {
    e.stopPropagation()
    if (!doneRef.current) onDropRef.current(p.current.x)
  }, [])
  return (
    <mesh ref={ref} position={p.current} castShadow receiveShadow>
      <boxGeometry args={[w, C.bh, d]} />
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
    </mesh>
  )
}

function Game({ onOver, onScore, onPerfect, done, onPlace, onSlice, onSliceHeavy, paused, started, onTap }) {
  const [blocks, setBlocks] = useState([])
  const [mv, setMv] = useState(null)
  const [dir, setDir] = useState(1)
  const [falling, setFalling] = useState([])
  const [perfect, setPerfect] = useState(null)
  const [streak, setStreak] = useState(0)
  const [comboGlow, setComboGlow] = useState(false)
  const dropping = useRef(false)

  const cw = blocks.length === 0 ? C.bw : blocks[blocks.length-1].w
  const cd = blocks.length === 0 ? C.bd : blocks[blocks.length-1].d
  const cy = blocks.length * C.bh + C.ph

  // Speed multiplier ramps with tower height, capped
  const speedMult = Math.min(C.MAX_SPEED_MULT, 1 + blocks.length * C.SPEED_STEP)

  const drop = useCallback(() => {
    if (dropping.current || !mv) return
    dropping.current = true
    const prev = blocks[blocks.length-1]
    const px = prev ? prev.x : 0
    const diff = mv.x - px
    const isPerfect = Math.abs(diff) < C.PERFECT_THRESHOLD

    // Combo expansion: 3+ perfect streaks slightly expand the block back
    const newStreak = isPerfect ? streak + 1 : 0
    const comboLevel = isPerfect && newStreak >= C.COMBO_THRESHOLD ? newStreak - C.COMBO_THRESHOLD + 1 : 0
    const comboExpand = comboLevel * C.COMBO_EXPANSION
    const nw = isPerfect
      ? Math.min(C.bw, cw + comboExpand)
      : Math.max(0.3, cw - Math.abs(diff))
    const nd = isPerfect
      ? Math.min(C.bd, cd + comboExpand)
      : Math.max(0.3, cd - Math.abs(diff * 0.5))

    const nb = { x: mv.x, y: cy, z: 0, w: nw, h: C.bh, d: nd, c: hslColor(blocks.length) }
    const nb2 = [...blocks, nb]
    setBlocks(nb2)
    onScore(nb2.length + (isPerfect ? C.PERFECT_SCORE : 0))

    // Track perfect streak
    if (isPerfect) {
      setStreak(newStreak)
      onPlace(true, newStreak)
      // Trigger combo glow effect
      if (comboLevel > 0) {
        setComboGlow(true)
        setTimeout(() => setComboGlow(false), 800)
      }
    } else {
      setStreak(0)
      onPlace(false, 0)
    }

    // Spawn falling overhang pieces if there's a cut
    let heavySlice = false
    if (!isPerfect && (Math.abs(diff) > 0.01)) {
      const overhangW = cw - nw
      const overhangD = cd - nd
      if (overhangW > 0.3 || overhangD > 0.3) {
        const side = diff > 0 ? 1 : -1
        const pieces = []
        // X overhang
        if (overhangW > 0.3) {
          pieces.push({
            id: Date.now() + '_x',
            pos: [mv.x + side * (nw / 2 + overhangW / 2), cy + C.bh / 2, 0],
            w: overhangW, h: C.bh, d: cd,
            color: hslColor(blocks.length),
          })
        }
        // Z overhang (partial)
        if (overhangD > 0.3) {
          pieces.push({
            id: Date.now() + '_z',
            pos: [mv.x + side * (nw / 2) + 0.1, cy + C.bh / 2, overhangD / 2],
            w: Math.min(overhangW, overhangW * 0.5), h: C.bh, d: overhangD,
            color: hslColor(blocks.length),
          })
        }
        if (pieces.length > 0) {
          setFalling(prev => [...prev, ...pieces])
          onSlice()
          // Heavy slice: overhang > 40% of block size
          const cutRatio = Math.max(overhangW / cw, overhangD / cd)
          if (cutRatio > 0.4) {
            heavySlice = true
            onSliceHeavy()
          }
        }
      }
    }

    if (nw <= 0.3) {
      onOver()
      dropping.current = false
      return
    }

    // Perfect drop visual feedback
    if (isPerfect) {
      onPerfect()
      setPerfect({ id: Date.now(), x: mv.x, y: cy + C.bh })
      setTimeout(() => setPerfect(null), 1500)
    }

    const nx = mv.x + (Math.random() > 0.5 ? 2 : -2)
    setMv({ x: nx, y: cy + C.bh, z: 0, w: nw, d: nd })
    setDir(d => -d)
    dropping.current = false
  }, [blocks, mv, cw, cd, cy, streak, onOver, onScore, onPlace, onSlice, onSliceHeavy])

  const removeFalling = useCallback((id) => {
    setFalling(prev => prev.filter(p => p.id !== id))
  }, [])

  useEffect(() => {
    if (!started || blocks.length > 0) return
    setBlocks([{ x:0, y:C.ph, z:0, w:C.bw, h:C.bh, d:C.bd, c: hslColor(0) }])
    onScore(1)
    setMv({ x:0, y:C.ph+C.bh, z:0, w:C.bw, d:C.bd })
  }, [started, blocks.length, onScore])

  useEffect(() => {
    const h = (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault()
        onTap?.()
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onTap])

  // Listen for canvas-level tap-to-drop signal (mobile: onPointerDown on wrapper)
  useEffect(() => {
    const onDrop = () => {
      if (!started || done || dropping.current || !mv) return
      drop()
    }
    window.addEventListener('tower-drop', onDrop)
    return () => window.removeEventListener('tower-drop', onDrop)
  }, [started, done, mv, drop])

  return (
    <>
      <Tower blocks={blocks} perfectIdx={perfect ? 0 : -1} comboGlow={comboGlow} comboLevel={comboGlow ? Math.min(streak - C.COMBO_THRESHOLD + 1, 5) : 0} />
      <Platform />
      {falling.map(p => (
        <FallingPiece
          key={p.id}
          pos={p.pos}
          w={p.w} h={p.h} d={p.d}
          color={p.color}
          onComplete={() => removeFalling(p.id)}
        />
      ))}
      {perfect && (
        <PerfectIndicator position={[perfect.x, perfect.y, 0]} />
      )}
      {started && mv && (
        <MovingBlock
          pos={[mv.x, mv.y, mv.z]}
          w={mv.w}
          d={mv.d}
          color={hslColor(blocks.length)}
          dir={dir}
          onDrop={() => drop()}
          done={done}
          speedMult={speedMult}
        />
      )}
      {!started && <mesh position={[0, 10, 0]}><planeGeometry args={[10,2]} /><meshBasicMaterial color="white" transparent opacity={0} /></mesh>}
    </>
  )
}

export default function App() {
  const [score, setScore] = useState(0)
  const [over, setOver] = useState(false)
  const [started, setStarted] = useState(false)
  const [isGameOver, setIsGameOver] = useState(false)
  const [perfect, setPerfect] = useState(false)
  const [isMuted, setIsMuted] = useState(getMuteState)
  const audioInitRef = useRef(false)
  const [shake, setShake] = useState(null)
  const [blockCount, setBlockCount] = useState(0)
  const [paused, setPaused] = useState(false)
  const [bestScore, setBestScore] = useState(() => {
    try { return parseInt(localStorage.getItem('tower_best') || '0', 10) } catch { return 0 }
  })
  const [maxCombo, setMaxCombo] = useState(0)
  const [cooldown, setCooldown] = useState(0)
  const [webglLost, setWebglLost] = useState(false)

  // Listen for WebGL context lost events (mobile GPU memory exhaustion)
  useEffect(() => {
    const handler = () => setWebglLost(true)
    document.addEventListener('webgl-context-lost', handler)
    return () => document.removeEventListener('webgl-context-lost', handler)
  }, [])

  // Initialize/resume AudioContext on first user interaction (mobile autoplay rule)
  const initAudio = useCallback(() => {
    if (!audioInitRef.current) {
      audioInitRef.current = true
      ensureAudio()
    }
  }, [])

  // Tap handler for the canvas — starts game or drops block (zero 300ms delay, no mesh dependency)
  const onTap = useCallback(() => {
    try { initAudio() } catch {}
    if (!started) {
      setStarted(true)
    } else if (started && !over) {
      // Game is running — drop the block (handled inside Game via its own drop logic)
      // We signal the Game component by dispatching a custom event it listens for
      window.dispatchEvent(new CustomEvent('tower-drop'))
    }
  }, [started, over, initAudio])

  const handleMuteToggle = useCallback(() => {
    try { initAudio() } catch {}
    setIsMuted(toggleMute())
  }, [initAudio])

  // Trigger camera shake on heavy slice or game over
  const triggerShake = useCallback((heavy) => {
    if (prefersReducedMotion) return
    setShake({ heavy, ts: Date.now() })
    setTimeout(() => setShake(null), 500)
  }, [])

  // Quick-restart with 400ms cooldown
  const handleRestart = useCallback(() => {
    if (cooldown > 0) return
    setScore(0)
    setOver(false)
    setIsGameOver(false)
    setStarted(false)
    setBlockCount(0)
    setMaxCombo(0)
    setPaused(false)
    setCooldown(400)
    audioInitRef.current = false
    setTimeout(() => setCooldown(0), 400)
  }, [cooldown])

  // Tap-to-restart on game over
  const handleGameOverTap = useCallback(() => {
    if (!isGameOver) {
      setIsGameOver(true)
      if (score > bestScore) {
        setBestScore(score)
        try { localStorage.setItem('tower_best', String(score)) } catch {}
      }
    } else {
      handleRestart()
    }
  }, [isGameOver, score, bestScore, handleRestart])

  const handlePlace = useCallback((isPerfect, streak) => {
    playPlace(isPerfect, streak)
    if (isPerfect) { try { initAudio() } catch {} }
    if (isPerfect) {
      setMaxCombo(prev => Math.max(prev, streak))
    }
  }, [initAudio])

  // Auto-pause on visibility change
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden && started && !over) {
        setPaused(true)
      }
    }
    document.addEventListener('visibilitychange', onVisChange)
    return () => document.removeEventListener('visibilitychange', onVisChange)
  }, [started, over])

  return (
    <ErrorBoundary>
    <div className="game-container">
      {/* WebGL context lost overlay */}
      {webglLost && (
        <div className="error-overlay">
          <div className="error-card">
            <h2>⚠ Graphics Error</h2>
            <p>Your device's GPU ran out of memory. The page will refresh.</p>
            <button className="play-btn" onClick={() => window.location.reload()}>
              ↻ Refresh
            </button>
          </div>
        </div>
      )}
      {/* ─── Title Screen Overlay ─── */}
      {!started && !over && (
        <div className="title-overlay" onClick={initAudio}>
          <div className="title-content">
            <h1 className="title-text">Tower Builder</h1>
            <p className="title-subtitle">Stack · Perfect · Combo</p>
            <button
              className="play-btn"
              onClick={(e) => {
                e.stopPropagation()
                initAudio()
                setStarted(true)
              }}
            >
              ▶ PLAY
            </button>
          </div>
        </div>
      )}

      {/* ─── Pause Overlay ─── */}
      {paused && (
        <div className="pause-overlay" onClick={() => setPaused(false)}>
          <div className="pause-content">
            <h2>⏸ Paused</h2>
            <p className="pause-hint">Tap anywhere to resume</p>
          </div>
        </div>
      )}

      {/* ─── Game Over Screen ─── */}
      {over && (
        <div className="game-over-overlay" onClick={handleGameOverTap}>
          <div className="game-over-card">
            <h2 className="game-over-title">Game Over!</h2>

            {isGameOver && (
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-label">Final Score</span>
                  <span className="stat-value">{score}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Best Score</span>
                  <span className="stat-value best">{bestScore}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Max Combo</span>
                  <span className="stat-value combo">{maxCombo > 0 ? `${maxCombo}×` : '—'}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Blocks Built</span>
                  <span className="stat-value">{Math.floor(score / (C.PERFECT_SCORE + 1))}</span>
                </div>
              </div>
            )}

            {cooldown > 0 && (
              <div className="cooldown-bar">
                <div className="cooldown-fill" style={{ width: `${((400 - cooldown) / 400) * 100}%` }} />
              </div>
            )}

            <button
              className="restart-btn"
              onClick={(e) => {
                e.stopPropagation()
                handleRestart()
              }}
              disabled={cooldown > 0}
            >
              {cooldown > 0 ? `↻ ${Math.ceil(cooldown / 100)}s` : 'Play Again'}
            </button>

            {isGameOver && cooldown <= 0 && (
              <p className="tap-hint">Tap anywhere or press Space to restart</p>
            )}
          </div>
        </div>
      )}

      {/* ─── HUD ─── */}
      <div className="game-ui">
        {/* Pause button */}
        {started && !over && (
          <button
            className="pause-btn"
            onClick={(e) => {
              e.stopPropagation()
              setPaused(p => !p)
            }}
            aria-label={paused ? 'Resume' : 'Pause'}
          >
            {paused ? '▶' : '⏸'}
          </button>
        )}

        {/* Mute toggle */}
        <button
          className="mute-btn"
          onClick={(e) => {
            e.stopPropagation()
            handleMuteToggle()
          }}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>

        {/* Combo streak indicator */}
        {started && !over && !paused && perfect && (
          <div className="combo-text">COMBO!</div>
        )}
        {perfect && !paused && <div className="perfect-text">PERFECT! +{C.PERFECT_SCORE}</div>}
        {started && !over && !paused && <div className="score-display">{score}</div>}
        <div className="instructions">{started && !over && !paused && 'Tap or press Space to place block'}</div>
      </div>

      {/* ─── 3D Canvas ─── */}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: C.cam, fov: 50 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'default' }}
        className="game-canvas"
        onPointerDown={onTap}
        onCreated={({ gl, eventPrefix }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            console.error('[Game] WebGL context lost — showing recovery UI')
            // Trigger a React state update to show the error overlay
            document.dispatchEvent(new CustomEvent('webgl-context-lost'))
          })
          gl.domElement.addEventListener('webglcontextrestored', () => {
            console.log('[Game] WebGL context restored — reloading page')
            window.location.reload()
          })
        }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={1}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={50}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} color="#4ECDC4" />
        <Environment preset="city" />
        <DynamicBackground blockCount={blockCount} />
        <CameraShaker shake={shake} />

        {/* Title screen slow rotation */}
        {!started && !over && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.8}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 6}
          />
        )}

        {/* Game controls — disabled during gameplay so canvas onPointerDown fires immediately */}
        {started && !over && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 6}
            enabled={false}
          />
        )}

        <Game
          onOver={() => { setOver(true); playGameOver(); triggerShake(true) }}
          onScore={(s) => { setScore(s); setBlockCount(Math.floor(s / (C.PERFECT_SCORE + 1))) }}
          onPerfect={() => { setPerfect(true); setTimeout(() => setPerfect(false), 1800) }}
          onPlace={handlePlace}
          onSlice={() => playSlice()}
          onSliceHeavy={() => triggerShake(false)}
          done={over}
          paused={paused}
          started={started}
          onTap={onTap}
        />
      </Canvas>
    </div>
    </ErrorBoundary>
  )
}
