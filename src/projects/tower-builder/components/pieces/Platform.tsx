import { C } from '../../game/constants.ts'
import { UNIT_BOX } from './shared.ts'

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
