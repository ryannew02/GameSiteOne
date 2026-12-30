// src/projects/tactics-strategy/render/FloatingPopups.tsx
// In-scene floating damage/heal/capture popup sprites strictly inside WebGL (< z-index 80).

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import type { FloatingNotice, MapDef } from '../game/types.ts'
import { getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { useDioramaState } from './useDioramaState.ts'

function makePopupTexture(text: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 160
  canvas.height = 48
  const ctx = canvas.getContext('2d')!
  ctx.font = '900 28px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 6
  ctx.strokeStyle = '#0f172a'
  ctx.strokeText(text, 80, 24)
  ctx.fillStyle = color
  ctx.fillText(text, 80, 24)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function PopupSprite({ notice, map }: { notice: FloatingNotice; map: MapDef }) {
  const tex = useMemo(() => makePopupTexture(notice.text, notice.color), [notice.text, notice.color])
  const mat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 1,
        depthTest: false,
        depthWrite: false,
      }),
    [tex],
  )

  useEffect(() => {
    return () => {
      tex.dispose()
      mat.dispose()
    }
  }, [tex, mat])

  const progress = 1 - Math.max(0, notice.life / notice.maxLife)
  const { x, z } = tileToWorldXZ(notice.col, notice.row, map)
  const terrain = getTileAt(map, notice.col, notice.row) ?? 'plains'
  const y = getSurfaceY(terrain) + 1.18 + progress * 0.65
  const opacity = Math.max(0, Math.min(1, notice.life / (notice.maxLife * 0.45)))

  return (
    <sprite
      position={[x, y, z]}
      scale={[1.45, 0.44, 1]}
      material={mat}
      material-opacity={opacity}
      renderOrder={10}
    />
  )
}

export function FloatingPopups() {
  const { map, notices } = useDioramaState()
  if (notices.length === 0) return null
  return (
    <group name="floating-popups">
      {notices.map((n) => (
        <PopupSprite key={n.id} notice={n} map={map} />
      ))}
    </group>
  )
}
