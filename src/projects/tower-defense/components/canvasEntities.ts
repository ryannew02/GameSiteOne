// src/projects/tower-defense/components/canvasEntities.ts
// Tower, enemy, projectile, particle, and floating-text Canvas2D renderers.

import { TOWERS, getTowerStatsForLevel } from '../game/towers.ts'
import type { TdSnapshot } from '../game/types.ts'

export function cellCenter(c: number, r: number, cs: number): readonly [number, number] {
  return [(c + 0.5) * cs, (r + 0.5) * cs]
}

function drawPolygonPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sides: number,
  outerR: number,
  innerR: number | null,
  startAngle: number,
): void {
  const count = innerR === null ? sides : sides * 2
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const angle = startAngle + (Math.PI * 2 * i) / count
    const radius = innerR !== null && i % 2 === 1 ? innerR : outerR
    const px = cx + Math.cos(angle) * radius
    const py = cy + Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

export function drawTowers(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const t of s.towers) {
    const def = TOWERS[t.typeId]
    const stats = getTowerStatsForLevel(def, t.level)
    const [cx, cy] = cellCenter(t.col, t.row, cs)
    if (t.id === s.selectedTowerId) {
      ctx.beginPath()
      ctx.arc(cx, cy, stats.range * cs, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(29, 78, 216, 0.08)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(29, 78, 216, 0.65)'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 3])
      ctx.stroke()
      ctx.setLineDash([])
    }

    // Subtle stone base pedestal
    ctx.beginPath()
    ctx.arc(cx, cy, cs * 0.38, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.strokeStyle = t.id === s.selectedTowerId ? '#1d4ed8' : 'rgba(15, 23, 42, 0.22)'
    ctx.lineWidth = t.id === s.selectedTowerId ? 2.5 : 1.5
    ctx.stroke()

    const sz = cs * 0.26
    ctx.fillStyle = def.color
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)'
    ctx.lineWidth = 1.4
    if (t.typeId === 'arrow') {
      drawPolygonPath(ctx, cx, cy, 3, sz * 1.05, null, -Math.PI / 2)
    } else if (t.typeId === 'cannon') {
      ctx.beginPath()
      ctx.roundRect(cx - sz * 0.85, cy - sz * 0.85, sz * 1.7, sz * 1.7, 4)
    } else if (t.typeId === 'frost') {
      drawPolygonPath(ctx, cx, cy, 4, sz * 1.15, sz * 0.45, -Math.PI / 2)
    } else {
      drawPolygonPath(ctx, cx, cy, 6, sz * 1.05, null, -Math.PI / 6)
    }
    ctx.fill()
    ctx.stroke()

    // Centered upgrade level pips
    const pipR = Math.max(2, cs * 0.055)
    const gap = pipR * 2.8
    const startX = cx - ((t.level - 1) * gap) / 2
    const py = cy + cs * 0.34
    for (let i = 0; i < t.level; i++) {
      ctx.beginPath()
      ctx.arc(startX + i * gap, py, pipR, 0, Math.PI * 2)
      ctx.fillStyle = '#f59e0b'
      ctx.fill()
      ctx.strokeStyle = '#78350f'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }
}

export function drawEnemies(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const e of s.enemies) {
    const [ex, ey] = cellCenter(e.x, e.y, cs)
    const r = Math.max(4.5, e.size * cs * 0.72)
    if (e.slowTimer > 0) {
      ctx.beginPath()
      ctx.arc(ex, ey, r + 4, 0, Math.PI * 2)
      ctx.strokeStyle = '#0ea5e9'
      ctx.lineWidth = 2
      ctx.stroke()
    }

    ctx.fillStyle = e.color
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)'
    ctx.lineWidth = 1.5
    if (e.typeId === 'scout') {
      ctx.beginPath()
      ctx.arc(ex, ey, r, 0, Math.PI * 2)
    } else if (e.typeId === 'soldier') {
      ctx.beginPath()
      ctx.roundRect(ex - r, ey - r, r * 2, r * 2, 4)
    } else if (e.typeId === 'tank') {
      ctx.beginPath()
      ctx.roundRect(ex - r * 1.05, ey - r * 0.9, r * 2.1, r * 1.8, 6)
    } else {
      drawPolygonPath(ctx, ex, ey, 5, r * 1.12, r * 0.65, -Math.PI / 2)
    }
    ctx.fill()
    ctx.stroke()

    const hp = Math.max(0, Math.min(1, e.hp / e.maxHp))
    if (hp < 1) {
      const bw = Math.max(18, r * 2.1)
      const bh = 4
      const bx = ex - bw / 2
      const by = ey - r - 8
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
      ctx.fillRect(bx, by, bw, bh)
      ctx.fillStyle = hp > 0.5 ? '#22c55e' : hp > 0.25 ? '#f59e0b' : '#ef4444'
      ctx.fillRect(bx, by, bw * hp, bh)
    }
  }
}

export function drawFx(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const p of s.projectiles) {
    const [px, py] = cellCenter(p.col, p.row, cs)
    if (p.speed >= TOWERS.laser.projectileSpeed) {
      const [tx, ty] = cellCenter(p.targetCol, p.targetRow, cs)
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(tx, ty)
      ctx.strokeStyle = 'rgba(192, 64, 255, 0.85)'
      ctx.lineWidth = 3
      ctx.stroke()
    } else {
      ctx.beginPath()
      ctx.arc(px, py, Math.max(3, cs * 0.09), 0, Math.PI * 2)
      ctx.fillStyle = p.color
      ctx.fill()
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.4)'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  for (const pt of s.particles) {
    const [px, py] = cellCenter(pt.x, pt.y, cs)
    const ratio = Math.max(0, Math.min(1, pt.life / pt.maxLife))
    ctx.globalAlpha = ratio
    ctx.beginPath()
    if (pt.kind === 'ring') {
      const maxR = (pt.radius ?? 1) * cs
      const currR = maxR * (0.25 + 0.75 * (1 - ratio))
      ctx.arc(px, py, Math.max(4, currR), 0, Math.PI * 2)
      ctx.strokeStyle = pt.color
      ctx.lineWidth = Math.max(1.5, 4 * ratio)
      ctx.stroke()
    } else {
      ctx.arc(px, py, Math.max(2, cs * 0.055), 0, Math.PI * 2)
      ctx.fillStyle = pt.color
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1

  for (const ft of s.floatingTexts) {
    const [fx, fy] = cellCenter(ft.x, ft.y, cs)
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.life))
    ctx.font = `800 ${Math.round(cs * 0.26)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'
    ctx.strokeText(ft.text, fx, fy)
    ctx.fillStyle = ft.color
    ctx.fillText(ft.text, fx, fy)
  }
  ctx.globalAlpha = 1
}
