// src/projects/tactics-strategy/render/UnitHpOverlay.tsx
// Zero-re-render 3D-to-2D projected HTML/CSS health bars strictly for unit UI (never character models).

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import { getUnitBarNode, getUnitHeadAnchors, setUnitBarNode } from './headAnchorStore.ts'
import { useDioramaState } from './useDioramaState.ts'

/** Lives inside R3F <Canvas>; projects each unit's 3D head anchor to CSS transform coordinates. */
export function UnitHpProjector() {
  const { camera, size } = useThree()
  const worldVec = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const anchors = getUnitHeadAnchors()
    for (const [unitId, obj] of anchors) {
      const node = getUnitBarNode(unitId)
      if (!node) continue
      obj.getWorldPosition(worldVec)
      worldVec.project(camera)
      const visible = worldVec.z >= -1 && worldVec.z <= 1
      if (!visible) {
        node.style.visibility = 'hidden'
        continue
      }
      const sx = (worldVec.x * 0.5 + 0.5) * size.width
      const sy = (-worldVec.y * 0.5 + 0.5) * size.height
      node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`
      node.style.visibility = 'visible'
    }
  })

  return null
}

/** Lives outside <Canvas> inside .ts-stage; strictly pointer-events:none and z-index:15 (< 80). */
export function UnitHpOverlayLayer() {
  const { snap, units, selectedUnitId } = useDioramaState()
  if (snap.phase === 'title') return null
  const alive = units.filter((u) => u.hp > 0)

  return (
    <div className="ts-unit-bars-layer" aria-hidden="true">
      {alive.map((u) => {
        const pct = Math.max(0, Math.min(100, (u.hp / u.maxHp) * 100))
        const fill = pct > 55 ? '#22c55e' : pct > 28 ? '#f59e0b' : '#ef4444'
        const isSel = u.id === selectedUnitId
        return (
          <div
            key={u.id}
            ref={(el) => setUnitBarNode(u.id, el)}
            className={`ts-unit-bar is-${u.faction}${isSel ? ' is-selected' : ''}${u.acted ? ' is-acted' : ''}`}
          >
            <div className="ts-unit-bar-track">
              <div className="ts-unit-bar-fill" style={{ width: `${pct}%`, backgroundColor: fill }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
