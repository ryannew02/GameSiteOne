import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import type { TowerBlock } from '../../game/types.ts'
import { UNIT_BOX } from './shared.ts'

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
