// src/projects/tower-defense/render/TdEnemyView3D.tsx
// World-space 3D enemy unit smoothly turning along path tangents with zero billboarding.

import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type * as THREE from 'three'
import type { EnemyInstance, MapDefinition } from '../game/types.ts'
import { PATH_Y, getEnemyPathYaw, gridToWorldXZ, lerpAngle } from './tdDioramaMath.ts'
import { applyTdEnemyPose, type TdEnemyRigHandles } from './tdEnemyRigBuilder.ts'
import { setTdEnemyHeadAnchor } from './tdHeadAnchorStore.ts'
import { useTdEnemyRig } from './tdModelAdapter.ts'
import { computeEnemyPose } from './tdRigMath.ts'

export interface TdEnemyView3DProps {
  enemy: EnemyInstance
  map: MapDefinition
  shadowGeo: THREE.PlaneGeometry
  shadowMat: THREE.MeshBasicMaterial
  dead?: boolean
  deadStartedAt?: number
}

export function TdEnemyView3D({
  enemy,
  map,
  shadowGeo,
  shadowMat,
  dead = false,
}: TdEnemyView3DProps) {
  const rig = useTdEnemyRig(enemy.typeId)
  const rigRef = useRef<TdEnemyRigHandles | null>(null)
  const headAnchorRef = useRef<THREE.Group | null>(null)
  const yawRef = useRef(getEnemyPathYaw(map.waypoints, enemy.pathProgress))
  const walkClockRef = useRef(enemy.id * 0.43)
  const deadClockRef = useRef(0)

  const { x, z } = gridToWorldXZ(enemy.x, enemy.y, map)

  useEffect(() => {
    rigRef.current = rig
    return () => { rigRef.current = null }
  }, [rig])

  useEffect(() => {
    setTdEnemyHeadAnchor(enemy.id, dead ? null : headAnchorRef.current)
    return () => setTdEnemyHeadAnchor(enemy.id, null)
  }, [enemy.id, dead])

  useFrame((_, rawDelta) => {
    const active = rigRef.current
    if (!active) return
    const dt = Math.min(rawDelta, 0.05)

    if (dead) {
      deadClockRef.current += dt
    } else {
      walkClockRef.current += dt
      const targetYaw = getEnemyPathYaw(map.waypoints, enemy.pathProgress)
      yawRef.current = lerpAngle(yawRef.current, targetYaw, 1 - Math.exp(-14 * dt))
    }

    active.root.rotation.y = yawRef.current
    const clipSlot = dead ? 'dead' : 'move'
    const drivenByGltf = active.updateClip
      ? active.updateClip(dt * (enemy.slowTimer > 0 && !dead ? 0.5 : 1), clipSlot)
      : false
    if (!drivenByGltf) {
      const pose = computeEnemyPose(enemy.typeId, walkClockRef.current, enemy.slowTimer > 0, dead ? deadClockRef.current : null)
      applyTdEnemyPose(active, pose)
    }
    active.applySlowTint(enemy.slowTimer > 0, dead)
  })

  const shadowScale = enemy.typeId === 'boss' ? 1.4 : enemy.typeId === 'tank' ? 1.15 : 0.78

  return (
    <group position={[x, PATH_Y, z]} name={`td-enemy-${enemy.id}${dead ? '-dead' : ''}`}>
      <mesh
        geometry={shadowGeo}
        material={shadowMat}
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[shadowScale, shadowScale, 1]}
        raycast={() => null}
      />
      <primitive object={rig.root} />
      <group ref={headAnchorRef} position={[0, rig.headBarY, 0]} />
    </group>
  )
}
