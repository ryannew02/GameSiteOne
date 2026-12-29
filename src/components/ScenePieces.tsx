import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { C } from '../game/constants.ts'
import { gameEngine } from '../game/engine.ts'
import type { Axis, FallingPieceData, PerfectPulseData, TowerBlock } from '../game/types.ts'

// Shared unit cube geometry: every box mesh scales via mesh `scale={[w, h, d]}`
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1)

export function Platform({ color = '#2C3E50' }: { color?: string }) {
  return (
    <mesh
      geometry={UNIT_BOX}
      position={[0, -C.PLATFORM_HEIGHT / 2, 0]}
      scale={[C.INITIAL_WIDTH, C.PLATFORM_HEIGHT, C.INITIAL_DEPTH]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.25} />
    </mesh>
  )
}

export function Tower({
  blocks,
  colorFn,
  comboGlow,
  comboLevel,
}: {
  blocks: readonly TowerBlock[]
  colorFn: (idx: number) => string
  comboGlow: boolean
  comboLevel: number
}) {
  const glowMatRef = useRef<THREE.MeshStandardMaterial>(null)
  const elapsedRef = useRef(0)

  useEffect(() => {
    elapsedRef.current = 0
  }, [comboGlow, blocks.length])

  useFrame((_, rawDelta) => {
    if (!glowMatRef.current || !comboGlow) return
    elapsedRef.current += Math.min(rawDelta, 0.05)
    const t = elapsedRef.current
    const fade = Math.max(0, 1 - t / 0.8)
    const pulse = (0.35 + Math.sin(t * 14) * 0.15) * fade
    glowMatRef.current.emissiveIntensity = pulse * (1 + comboLevel * 0.25)
    glowMatRef.current.opacity = Math.max(0, 0.45 * fade)
  })

  const lastBlock = blocks[blocks.length - 1]

  return (
    <group>
      {blocks.map((b, i) => (
        <mesh
          key={i}
          geometry={UNIT_BOX}
          position={[b.x, b.y, b.z]}
          scale={[b.w, b.h, b.d]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={colorFn(i)} roughness={0.32} metalness={0.1} />
        </mesh>
      ))}
      {comboGlow && lastBlock && (
        <mesh
          geometry={UNIT_BOX}
          position={[lastBlock.x, lastBlock.y, lastBlock.z]}
          scale={[lastBlock.w + 0.22, lastBlock.h + 0.1, lastBlock.d + 0.22]}
        >
          <meshStandardMaterial
            ref={glowMatRef}
            color="#FFD700"
            emissive="#FFD700"
            emissiveIntensity={0.5}
            transparent
            opacity={0.45}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

export function MovingBlock({
  baseX,
  baseY,
  baseZ,
  w,
  d,
  color,
  axis,
  dir,
  range,
  speed,
  paused,
  done,
}: {
  baseX: number
  baseY: number
  baseZ: number
  w: number
  d: number
  color: string
  axis: Axis
  dir: 1 | -1
  range: number
  speed: number
  paused: boolean
  done: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const phaseRef = useRef(-Math.PI / 2)
  const basePos = axis === 'x' ? baseX : baseZ
  const initialPos = basePos - range * dir

  useEffect(() => {
    gameEngine.setLiveMovingPos(initialPos)
  }, [initialPos])

  useFrame((_, rawDelta) => {
    if (paused || done || !meshRef.current) return
    const delta = Math.min(rawDelta, 0.05)
    phaseRef.current += delta * speed
    const pos = basePos + Math.sin(phaseRef.current) * range * dir
    gameEngine.setLiveMovingPos(pos)
    meshRef.current.position[axis] = pos
  })

  return (
    <mesh
      ref={meshRef}
      geometry={UNIT_BOX}
      position={[axis === 'x' ? initialPos : baseX, baseY, axis === 'z' ? initialPos : baseZ]}
      scale={[w, C.BLOCK_HEIGHT, d]}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial color={color} roughness={0.32} metalness={0.1} />
    </mesh>
  )
}

export function FallingPiece({
  piece,
  paused,
}: {
  piece: FallingPieceData
  paused: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.MeshStandardMaterial>(null)
  const velYRef = useRef(0)
  const elapsedRef = useRef(0)
  const completedRef = useRef(false)

  useFrame((_, rawDelta) => {
    if (paused || completedRef.current || !meshRef.current || !matRef.current) return
    const delta = Math.min(rawDelta, 0.05)
    elapsedRef.current += delta

    velYRef.current -= 24 * delta
    meshRef.current.position.y += velYRef.current * delta
    meshRef.current.position[piece.axis] += piece.side * 1.4 * delta
    meshRef.current.rotation[piece.axis === 'x' ? 'z' : 'x'] -= piece.side * 2.5 * delta

    const opacity = Math.max(0, 1 - elapsedRef.current / 1.1)
    matRef.current.opacity = opacity
    if (opacity <= 0.01) {
      completedRef.current = true
      gameEngine.removeFalling(piece.id)
    }
  })

  return (
    <mesh
      ref={meshRef}
      geometry={UNIT_BOX}
      position={piece.pos}
      scale={[piece.w, piece.h, piece.d]}
      castShadow
    >
      <meshStandardMaterial
        ref={matRef}
        color={piece.color}
        roughness={0.4}
        metalness={0.1}
        transparent
        opacity={1}
      />
    </mesh>
  )
}

export function PerfectPulse({
  pulse,
  paused,
}: {
  pulse: PerfectPulseData
  paused: boolean
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const matRef = useRef<THREE.MeshBasicMaterial>(null)
  const elapsedRef = useRef(0)

  useEffect(() => {
    elapsedRef.current = 0
  }, [pulse.id])

  useFrame((_, rawDelta) => {
    if (paused || !meshRef.current || !matRef.current) return
    elapsedRef.current += Math.min(rawDelta, 0.05)
    const progress = Math.min(1, elapsedRef.current / 0.65)
    const expand = 1 + progress * 0.28
    meshRef.current.scale.set(pulse.w * expand, 0.08, pulse.d * expand)
    matRef.current.opacity = Math.max(0, 0.85 * (1 - progress))
  })

  return (
    <mesh
      ref={meshRef}
      geometry={UNIT_BOX}
      position={[pulse.x, pulse.y - C.BLOCK_HEIGHT / 2 + 0.04, pulse.z]}
      scale={[pulse.w, 0.08, pulse.d]}
    >
      <meshBasicMaterial ref={matRef} color="#FFD700" transparent opacity={0.85} depthWrite={false} />
    </mesh>
  )
}
