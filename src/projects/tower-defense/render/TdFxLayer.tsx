// src/projects/tower-defense/render/TdFxLayer.tsx
// 3D projectiles, splash shockwave rings, modern cube burst particles, and build hover ghost.

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { TOWERS, getTowerStatsForLevel } from '../game/towers.ts'
import type { TdSnapshot } from '../game/types.ts'
import { BUILDABLE_Y, PATH_Y, gridToWorldXZ } from './tdDioramaMath.ts'

export interface TdFxLayerProps {
  snap: TdSnapshot
  pathSet: ReadonlySet<string>
  hoverTile: { col: number; row: number } | null
}

export function TdFxLayer({ snap, pathSet, hoverTile }: TdFxLayerProps) {
  const { map, projectiles, particles, selectedBuildType, gold, towers } = snap

  const geo = useMemo(() => ({
    proj: new THREE.SphereGeometry(0.1, 8, 6),
    dot: new THREE.BoxGeometry(0.12, 0.12, 0.12),
    ring: new THREE.RingGeometry(0.76, 1.0, 28),
    tileHover: new THREE.PlaneGeometry(0.94, 0.94),
    ghostBase: new THREE.CylinderGeometry(0.32, 0.38, 0.56, 8),
  }), [])

  useEffect(() => () => {
    geo.proj.dispose(); geo.dot.dispose(); geo.ring.dispose()
    geo.tileHover.dispose(); geo.ghostBase.dispose()
  }, [geo])

  let hoverValid = false
  if (hoverTile && selectedBuildType) {
    const def = TOWERS[selectedBuildType]
    const occupied = towers.some((t) => t.col === hoverTile.col && t.row === hoverTile.row)
    const onPath = pathSet.has(`${hoverTile.col},${hoverTile.row}`)
    hoverValid = !occupied && !onPath && gold >= def.cost
  }
  const buildDef = selectedBuildType ? TOWERS[selectedBuildType] : null
  const buildRange = buildDef ? getTowerStatsForLevel(buildDef, 1).range : 0
  const hoverXZ = hoverTile ? gridToWorldXZ(hoverTile.col, hoverTile.row, map) : null
  const hoverOnPath = hoverTile ? pathSet.has(`${hoverTile.col},${hoverTile.row}`) : false

  return (
    <group name="td-fx-layer">
      {/* Ground-flat build placement hover preview & range ring */}
      {hoverTile && hoverXZ && snap.phase === 'playing' && (
        <group position={[hoverXZ.x, (hoverOnPath ? PATH_Y : BUILDABLE_Y) + 0.025, hoverXZ.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} geometry={geo.tileHover} raycast={() => null}>
            <meshBasicMaterial
              color={selectedBuildType ? (hoverValid ? '#10b981' : '#f43f5e') : '#0284c7'}
              transparent
              opacity={selectedBuildType ? 0.34 : 0.16}
              depthWrite={false}
            />
          </mesh>
          {selectedBuildType && buildDef && !hoverOnPath && (
            <>
              <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
                <circleGeometry args={[buildRange, 40]} />
                <meshBasicMaterial color={hoverValid ? '#0284c7' : '#f43f5e'} transparent opacity={0.1} depthWrite={false} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
                <ringGeometry args={[buildRange - 0.045, buildRange, 40]} />
                <meshBasicMaterial color={hoverValid ? '#0284c7' : '#f43f5e'} transparent opacity={0.62} depthWrite={false} />
              </mesh>
              <mesh position={[0, 0.28, 0]} geometry={geo.ghostBase} raycast={() => null}>
                <meshStandardMaterial color={buildDef.color} transparent opacity={hoverValid ? 0.55 : 0.28} roughness={0.4} />
              </mesh>
            </>
          )}
        </group>
      )}

      {/* 3D projectiles soaring slightly above the road */}
      {projectiles.map((p) => {
        const { x, z } = gridToWorldXZ(p.col, p.row, map)
        return (
          <mesh key={p.id} position={[x, PATH_Y + 0.52, z]} geometry={geo.proj} castShadow raycast={() => null}>
            <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.7} roughness={0.25} />
          </mesh>
        )
      })}

      {/* 3D splash shockwaves & burst cubes */}
      {particles.map((pt) => {
        const { x, z } = gridToWorldXZ(pt.x, pt.y, map)
        const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife))
        if (pt.kind === 'ring') {
          const r = (pt.radius ?? 1) * (0.35 + (1 - alpha) * 0.72)
          return (
            <mesh key={pt.id} position={[x, PATH_Y + 0.04, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r, 1]} geometry={geo.ring} raycast={() => null}>
              <meshBasicMaterial color={pt.color} transparent opacity={alpha * 0.65} depthWrite={false} />
            </mesh>
          )
        }
        const s = 0.45 + alpha * 0.75
        return (
          <mesh key={pt.id} position={[x, PATH_Y + 0.35 + (1 - alpha) * 0.42, z]} scale={[s, s, s]} geometry={geo.dot} raycast={() => null}>
            <meshStandardMaterial color={pt.color} transparent opacity={alpha} roughness={0.4} />
          </mesh>
        )
      })}
    </group>
  )
}
