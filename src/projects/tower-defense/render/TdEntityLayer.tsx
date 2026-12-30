// src/projects/tower-defense/render/TdEntityLayer.tsx
// Renders 3D towers, alive enemies, and briefly collapsing fallen enemies driven by TdSnapshot.

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { tdEngine } from '../game/engine.ts'
import type { EnemyInstance, TdSnapshot } from '../game/types.ts'
import { TdEnemyView3D } from './TdEnemyView3D.tsx'
import { TdTowerView3D } from './TdTowerView3D.tsx'

interface FallenEntry {
  readonly enemy: EnemyInstance
  readonly removedAt: number
}

const CORPSE_LIFETIME_MS = 950

function makeShadowTex(): THREE.CanvasTexture {
  const s = 64
  const c = document.createElement('canvas')
  c.width = s
  c.height = s
  const ctx = c.getContext('2d')!
  const grad = ctx.createRadialGradient(s / 2, s / 2, 4, s / 2, s / 2, s / 2)
  grad.addColorStop(0, 'rgba(30, 41, 59, 0.42)')
  grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.18)')
  grad.addColorStop(1, 'rgba(30, 41, 59, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, s, s)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

export function TdEntityLayer({ snap }: { snap: TdSnapshot }) {
  const [fallen, setFallen] = useState<FallenEntry[]>([])
  const prevEnemiesRef = useRef<EnemyInstance[]>(snap.enemies as EnemyInstance[])
  const prevMapRef = useRef(snap.mapId)
  const prevPhaseRef = useRef(snap.phase)

  const shadowRes = useMemo(() => {
    const tex = makeShadowTex()
    const geo = new THREE.PlaneGeometry(0.72, 0.72)
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false })
    return { tex, geo, mat }
  }, [])

  useEffect(() => () => {
    shadowRes.tex.dispose(); shadowRes.geo.dispose(); shadowRes.mat.dispose()
  }, [shadowRes])

  // Track defeated enemies via external store subscription (zero synchronous setState in useEffect)
  useEffect(() => {
    return tdEngine.subscribe(() => {
      const next = tdEngine.getSnapshot()
      const now = performance.now()
      const shouldReset = next.phase === 'title' || next.mapId !== prevMapRef.current || (prevPhaseRef.current !== 'playing' && next.phase === 'playing')
      prevMapRef.current = next.mapId
      prevPhaseRef.current = next.phase
      if (shouldReset) {
        prevEnemiesRef.current = [...next.enemies]
        setFallen((cur) => (cur.length === 0 ? cur : []))
        return
      }
      const nextIds = new Set(next.enemies.map((e) => e.id))
      const lastCol = next.map.waypoints[next.map.waypoints.length - 1]
      const defeated = prevEnemiesRef.current.filter((e) => {
        if (nextIds.has(e.id)) return false
        if (!lastCol) return true
        // Skip enemies that leaked at the end gate
        return Math.hypot(e.x - lastCol[0], e.y - lastCol[1]) > 0.35
      })
      prevEnemiesRef.current = [...next.enemies]
      if (defeated.length > 0) {
        setFallen((cur) => [
          ...cur.filter((f) => now - f.removedAt < CORPSE_LIFETIME_MS),
          ...defeated.map((enemy) => ({ enemy, removedAt: now })),
        ])
      } else {
        setFallen((cur) => {
          const kept = cur.filter((f) => now - f.removedAt < CORPSE_LIFETIME_MS)
          return kept.length === cur.length ? cur : kept
        })
      }
    })
  }, [])

  return (
    <group name="td-entity-layer">
      {snap.towers.map((tower) => (
        <TdTowerView3D
          key={tower.id}
          tower={tower}
          map={snap.map}
          enemies={snap.enemies}
          selected={tower.id === snap.selectedTowerId}
          onSelect={(id) => {
            if (snap.phase !== 'playing') return
            tdEngine.selectTower(snap.selectedTowerId === id ? null : id)
          }}
        />
      ))}

      {fallen.map((entry) => (
        <TdEnemyView3D
          key={`dead-${entry.enemy.id}`}
          enemy={entry.enemy}
          map={snap.map}
          shadowGeo={shadowRes.geo}
          shadowMat={shadowRes.mat}
          dead
        />
      ))}

      {snap.enemies.map((enemy) => (
        <TdEnemyView3D
          key={enemy.id}
          enemy={enemy}
          map={snap.map}
          shadowGeo={shadowRes.geo}
          shadowMat={shadowRes.mat}
        />
      ))}
    </group>
  )
}
