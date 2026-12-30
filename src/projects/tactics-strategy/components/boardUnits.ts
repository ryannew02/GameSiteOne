// src/projects/tactics-strategy/components/boardUnits.ts
// Procedural unit emblem, HP bar, forecast badge, and floating notice renderers.

import type { TsSnapshot, UnitInstance } from '../game/types.ts'

function drawUnitEmblem(
  ctx: CanvasRenderingContext2D,
  typeId: UnitInstance['typeId'],
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.strokeStyle = '#ffffff'
  ctx.fillStyle = '#ffffff'
  ctx.lineWidth = Math.max(1.8, r * 0.16)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (typeId === 'infantry') {
    // Sword silhouette
    ctx.beginPath()
    ctx.moveTo(cx - r * 0.38, cy + r * 0.38)
    ctx.lineTo(cx + r * 0.38, cy - r * 0.38)
    ctx.moveTo(cx - r * 0.32, cy - r * 0.05)
    ctx.lineTo(cx + r * 0.05, cy + r * 0.32)
    ctx.stroke()
  } else if (typeId === 'archer') {
    // Bow + arrow
    ctx.beginPath()
    ctx.arc(cx - r * 0.08, cy, r * 0.42, -Math.PI * 0.42, Math.PI * 0.42)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - r * 0.38, cy)
    ctx.lineTo(cx + r * 0.44, cy)
    ctx.stroke()
  } else if (typeId === 'cavalry') {
    // Double chevron
    for (const dy of [-0.14, 0.22]) {
      ctx.beginPath()
      ctx.moveTo(cx - r * 0.36, cy + r * (dy + 0.12))
      ctx.lineTo(cx, cy + r * (dy - 0.22))
      ctx.lineTo(cx + r * 0.36, cy + r * (dy + 0.12))
      ctx.stroke()
    }
  } else if (typeId === 'heavy') {
    // Shield crest
    ctx.beginPath()
    ctx.moveTo(cx, cy - r * 0.44)
    ctx.lineTo(cx + r * 0.38, cy - r * 0.22)
    ctx.lineTo(cx + r * 0.32, cy + r * 0.22)
    ctx.lineTo(cx, cy + r * 0.46)
    ctx.lineTo(cx - r * 0.32, cy + r * 0.22)
    ctx.lineTo(cx - r * 0.38, cy - r * 0.22)
    ctx.closePath()
    ctx.stroke()
  } else {
    // Healer cross
    const arm = r * 0.4
    const thick = r * 0.24
    ctx.fillRect(cx - thick / 2, cy - arm, thick, arm * 2)
    ctx.fillRect(cx - arm, cy - thick / 2, arm * 2, thick)
  }
}

export function drawUnitsAndNotices(
  ctx: CanvasRenderingContext2D,
  snap: TsSnapshot,
  cs: number,
): void {
  const { units, selectedUnitId, attackableIds, healableIds, notices, forecast, hoveredEnemyId } = snap

  for (const u of units) {
    if (u.hp <= 0) continue
    const cx = (u.col + 0.5) * cs
    const cy = (u.row + 0.5) * cs
    const r = cs * 0.33
    const isSelected = u.id === selectedUnitId
    const isAttackable = attackableIds.includes(u.id)
    const isHealable = healableIds.includes(u.id)

    if (isAttackable) {
      ctx.beginPath()
      ctx.arc(cx, cy, r + 5, 0, Math.PI * 2)
      ctx.strokeStyle = '#dc2626'
      ctx.lineWidth = 3
      ctx.stroke()
    } else if (isHealable) {
      ctx.beginPath()
      ctx.arc(cx, cy, r + 5, 0, Math.PI * 2)
      ctx.strokeStyle = '#16a34a'
      ctx.lineWidth = 3
      ctx.stroke()
    }

    ctx.save()
    if (u.acted) ctx.globalAlpha = 0.58

    // Subtle ground shadow
    ctx.beginPath()
    ctx.ellipse(cx, cy + r * 0.85, r * 0.82, r * 0.26, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)'
    ctx.fill()

    // Faction badge medallion
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = u.faction === 'player' ? '#2563eb' : '#dc2626'
    ctx.fill()
    ctx.strokeStyle = isSelected ? '#facc15' : '#ffffff'
    ctx.lineWidth = isSelected ? 3.2 : 2
    ctx.stroke()

    drawUnitEmblem(ctx, u.typeId, cx, cy, r)
    ctx.restore()

    // Crisp HP bar below unit
    const ratio = Math.max(0, Math.min(1, u.hp / u.maxHp))
    const bw = cs * 0.72
    const bh = Math.max(4, cs * 0.09)
    const bx = cx - bw / 2
    const by = cy + r * 0.96
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
    ctx.fillRect(bx, by, bw, bh)
    ctx.fillStyle = ratio > 0.55 ? '#22c55e' : ratio > 0.28 ? '#f59e0b' : '#ef4444'
    ctx.fillRect(bx + 1, by + 1, (bw - 2) * ratio, Math.max(2, bh - 2))

    // Inline projected damage badge when hovering an attackable enemy
    if (forecast && hoveredEnemyId === u.id) {
      const label = !forecast.defenderSurvives
        ? `-${forecast.damage} KO!`
        : forecast.willCounter
          ? `-${forecast.damage} / ↩${forecast.counterDamage}`
          : `-${forecast.damage}`
      ctx.font = `800 ${Math.max(11, Math.round(cs * 0.22))}px sans-serif`
      const tw = ctx.measureText(label).width + 12
      const tx = cx - tw / 2
      const ty = cy - r - 20
      ctx.fillStyle = forecast.defenderSurvives ? '#991b1b' : '#b45309'
      ctx.beginPath()
      ctx.roundRect(tx, ty, tw, 19, 9)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'
      ctx.lineWidth = 1.2
      ctx.stroke()
      ctx.fillStyle = '#fef2f2'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, cx, ty + 9.5)
    }
  }

  // Floating combat / heal / capture notices
  for (const n of notices) {
    const t = 1 - Math.max(0, n.life / n.maxLife)
    const nx = (n.col + 0.5) * cs
    const ny = (n.row + 0.32 - t * 0.55) * cs
    ctx.save()
    ctx.globalAlpha = Math.max(0, Math.min(1, n.life / (n.maxLife * 0.55)))
    ctx.font = `800 ${Math.max(13, Math.round(cs * 0.3))}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 3.5
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)'
    ctx.strokeText(n.text, nx, ny)
    ctx.fillStyle = n.color
    ctx.fillText(n.text, nx, ny)
    ctx.restore()
  }
}
