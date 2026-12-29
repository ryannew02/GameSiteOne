import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { gameEngine } from '../../game/engine.ts'
import type { FallingPieceData } from '../../game/types.ts'
import { UNIT_BOX } from './shared.ts'

export function FallingPiece({ piece, paused }: { piece: FallingPieceData; paused: boolean }) {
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
