import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { C } from '../../game/constants.ts'
import { gameEngine } from '../../game/engine.ts'
import type { Axis } from '../../game/types.ts'
import { UNIT_BOX } from './shared.ts'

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
    phaseRef.current += delta * speed * gameEngine.getSwingSpeedMultiplier()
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
