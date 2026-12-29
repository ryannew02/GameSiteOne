import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { C } from '../../game/constants.ts'
import type { PerfectPulseData } from '../../game/types.ts'
import { UNIT_BOX } from './shared.ts'

export function PerfectPulse({ pulse, paused }: { pulse: PerfectPulseData; paused: boolean }) {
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
