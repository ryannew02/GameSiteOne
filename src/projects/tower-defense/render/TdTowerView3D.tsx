// src/projects/tower-defense/render/TdTowerView3D.tsx
// World-space 3D tower instance with smooth target-tracking turret rotation, recoil, and flat range ring.

import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { TOWERS, getTowerStatsForLevel } from '../game/towers.ts'
import type { EnemyInstance, MapDefinition, TowerInstance } from '../game/types.ts'
import { BUILDABLE_Y, gridToWorldXZ, lerpAngle } from './tdDioramaMath.ts'
import { useTdTowerRig } from './tdModelAdapter.ts'
import { computeTowerRecoil } from './tdRigMath.ts'
import type { TdTowerRigHandles } from './tdTowerRigBuilder.ts'

export interface TdTowerView3DProps {
  tower: TowerInstance
  map: MapDefinition
  enemies: readonly EnemyInstance[]
  selected: boolean
  onSelect: (towerId: number) => void
}

export function TdTowerView3D({ tower, map, enemies, selected, onSelect }: TdTowerView3DProps) {
  const rig = useTdTowerRig(tower.typeId, tower.level)
  const rigRef = useRef<TdTowerRigHandles | null>(null)
  const yawRef = useRef(0)
  const prevCooldownRef = useRef(tower.cooldown)
  const shotAgeRef = useRef(99)

  const def = TOWERS[tower.typeId]
  const stats = getTowerStatsForLevel(def, tower.level)
  const { x, z } = gridToWorldXZ(tower.col, tower.row, map)

  const ringMats = useMemo(() => {
    const fill = new THREE.MeshBasicMaterial({ color: '#0284c7', transparent: true, opacity: 0.12, depthWrite: false })
    const rim = new THREE.MeshBasicMaterial({ color: '#0284c7', transparent: true, opacity: 0.65, depthWrite: false })
    return { fill, rim }
  }, [])
  useEffect(() => () => { ringMats.fill.dispose(); ringMats.rim.dispose() }, [ringMats])

  useEffect(() => {
    rigRef.current = rig
    return () => { rigRef.current = null }
  }, [rig])

  useEffect(() => {
    if (tower.cooldown > prevCooldownRef.current + 0.05) {
      shotAgeRef.current = 0
    }
    prevCooldownRef.current = tower.cooldown
  }, [tower.cooldown])

  // Find closest enemy within range to aim turret smoothly in world space
  const targetEnemy = useMemo(() => {
    let best: EnemyInstance | null = null
    let bestDist = stats.range + 0.3
    for (const e of enemies) {
      const d = Math.hypot(e.x - tower.col, e.y - tower.row)
      if (d <= bestDist) {
        bestDist = d
        best = e
      }
    }
    return best
  }, [enemies, tower.col, tower.row, stats.range])

  useFrame(({ clock }, rawDelta) => {
    const active = rigRef.current
    if (!active) return
    const dt = Math.min(rawDelta, 0.05)
    shotAgeRef.current += dt

    if (targetEnemy) {
      const targetYaw = Math.atan2(targetEnemy.x - tower.col, targetEnemy.y - tower.row)
      yawRef.current = lerpAngle(yawRef.current, targetYaw, 1 - Math.exp(-12 * dt))
      if (tower.typeId !== 'frost') active.turret.rotation.y = yawRef.current
    }

    if (active.updateClip) {
      active.updateClip(dt, shotAgeRef.current < 0.25 ? 'attack' : 'idle')
    }
    if (active.barrel) {
      const recoil = computeTowerRecoil(shotAgeRef.current)
      active.barrel.position.z = -recoil * (tower.typeId === 'cannon' ? 0.14 : 0.08)
    }
    if (active.crystal) {
      active.crystal.rotation.y = clock.elapsedTime * (tower.typeId === 'frost' ? 1.8 : 0.9)
      if (tower.typeId === 'frost') {
        active.crystal.position.y = Math.sin(clock.elapsedTime * 3.1 + tower.id) * 0.05
      }
    }
    if (active.ring) {
      active.ring.rotation.y = -clock.elapsedTime * 1.4
      active.ring.rotation.z = Math.sin(clock.elapsedTime * 1.8) * 0.18
    }
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8 || (e.button !== undefined && e.button !== 0)) return
    e.stopPropagation()
    onSelect(tower.id)
  }

  return (
    <group position={[x, BUILDABLE_Y, z]} name={`td-tower-${tower.id}`} onClick={handleClick}>
      {selected && (
        <group position={[0, 0.025, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={ringMats.fill} raycast={() => null}>
            <circleGeometry args={[stats.range, 48]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={ringMats.rim} raycast={() => null}>
            <ringGeometry args={[stats.range - 0.045, stats.range, 48]} />
          </mesh>
        </group>
      )}
      <primitive object={rig.root} />
    </group>
  )
}
