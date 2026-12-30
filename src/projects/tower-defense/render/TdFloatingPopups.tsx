// src/projects/tower-defense/render/TdFloatingPopups.tsx
// Crisp WebGL sprite popups (+bounty, early wave bonus, leak warnings) strictly inside the 3D scene.

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { FloatingText, MapDefinition } from '../game/types.ts'
import { PATH_Y, gridToWorldXZ } from './tdDioramaMath.ts'

function makePopupTex(text: string, color: string): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 160
  c.height = 48
  const ctx = c.getContext('2d')!
  ctx.font = '800 28px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 6
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'
  ctx.strokeText(text, 80, 24)
  ctx.fillStyle = color
  ctx.fillText(text, 80, 24)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function PopupItem({ item, map }: { item: FloatingText; map: MapDefinition }) {
  const tex = useMemo(() => makePopupTex(item.text, item.color), [item.text, item.color])
  const mat = useMemo(
    () => new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }),
    [tex],
  )
  useEffect(() => () => { tex.dispose(); mat.dispose() }, [tex, mat])
  const { x, z } = gridToWorldXZ(item.x, item.y, map)
  const rise = (1 - Math.max(0, Math.min(1, item.life))) * 0.65
  const opacity = Math.max(0, Math.min(1, item.life * 1.6))
  return (
    <sprite
      position={[x, PATH_Y + 0.9 + rise, z]}
      scale={[1.4, 0.42, 1]}
      material={mat}
      material-opacity={opacity}
      renderOrder={10}
    />
  )
}

export function TdFloatingPopups({ texts, map }: { texts: readonly FloatingText[]; map: MapDefinition }) {
  if (texts.length === 0) return null
  return (
    <group name="td-floating-popups">
      {texts.map((t) => (
        <PopupItem key={t.id} item={t} map={map} />
      ))}
    </group>
  )
}
