// src/projects/tower-defense/render/TdHpOverlay.tsx
// Zero-re-render projected HTML/CSS health bars strictly for TD enemy UI (never character models).

import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import * as THREE from 'three'
import type { TdSnapshot } from '../game/types.ts'
import { getTdEnemyBarNode, getTdEnemyHeadAnchors, setTdEnemyBarNode } from './tdHeadAnchorStore.ts'

export function TdHpProjector() {
  const { camera, size } = useThree()
  const worldVec = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    for (const [id, obj] of getTdEnemyHeadAnchors()) {
      const node = getTdEnemyBarNode(id)
      if (!node) continue
      obj.getWorldPosition(worldVec)
      worldVec.project(camera)
      if (worldVec.z < -1 || worldVec.z > 1) {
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

export function TdHpOverlayLayer({ snap }: { snap: TdSnapshot }) {
  if (snap.phase === 'title') return null
  const shown = snap.enemies.filter((e) => e.hp < e.maxHp || e.typeId === 'boss' || e.typeId === 'tank')

  return (
    <div className="td-hp-layer" aria-hidden="true">
      {shown.map((e) => {
        const pct = Math.max(0, Math.min(100, (e.hp / e.maxHp) * 100))
        const fill = pct > 55 ? '#10b981' : pct > 28 ? '#f59e0b' : '#f43f5e'
        const isBoss = e.typeId === 'boss'
        return (
          <div
            key={e.id}
            ref={(el) => setTdEnemyBarNode(e.id, el)}
            className={`td-hp-bar${isBoss ? ' is-boss' : ''}${e.slowTimer > 0 ? ' is-slowed' : ''}`}
          >
            <div className="td-hp-track">
              <div className="td-hp-fill" style={{ width: `${pct}%`, backgroundColor: fill }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
