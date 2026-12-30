// src/projects/tactics-strategy/components/boardDraw.ts
// Pure Canvas2D terrain, overlays, path preview arrow, and cursor renderer.

import { TERRAIN } from '../game/terrain.ts'
import type { TerrainId, TsSnapshot } from '../game/types.ts'
import { drawUnitsAndNotices } from './boardUnits.ts'

function drawTerrainDetail(
  ctx: CanvasRenderingContext2D,
  tile: TerrainId,
  x: number,
  y: number,
  cs: number,
): void {
  const cx = x + cs / 2
  const cy = y + cs / 2

  if (tile === 'forest') {
    ctx.fillStyle = '#4d7c43'
    for (const [ox, oy, sz] of [[-0.2, -0.08, 0.16], [0.18, 0.1, 0.18], [0, -0.22, 0.14]] as const) {
      ctx.beginPath()
      ctx.moveTo(cx + ox * cs, cy + (oy - sz) * cs)
      ctx.lineTo(cx + (ox + sz * 0.85) * cs, cy + (oy + sz) * cs)
      ctx.lineTo(cx + (ox - sz * 0.85) * cs, cy + (oy + sz) * cs)
      ctx.closePath()
      ctx.fill()
    }
  } else if (tile === 'hill') {
    ctx.strokeStyle = 'rgba(120, 96, 56, 0.5)'
    ctx.lineWidth = Math.max(1.5, cs * 0.04)
    ctx.beginPath()
    ctx.arc(cx, cy + cs * 0.16, cs * 0.32, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx, cy + cs * 0.28, cs * 0.2, Math.PI * 1.15, Math.PI * 1.85)
    ctx.stroke()
  } else if (tile === 'water') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)'
    ctx.lineWidth = Math.max(1.3, cs * 0.035)
    for (const dy of [-0.14, 0.14]) {
      ctx.beginPath()
      ctx.moveTo(x + cs * 0.2, cy + dy * cs)
      ctx.quadraticCurveTo(cx, cy + (dy - 0.1) * cs, x + cs * 0.8, cy + dy * cs)
      ctx.stroke()
    }
  } else if (tile === 'fortress') {
    const s = cs * 0.52
    ctx.fillStyle = '#94a3b8'
    ctx.strokeStyle = '#475569'
    ctx.lineWidth = 1.4
    ctx.fillRect(cx - s / 2, cy - s / 2, s, s)
    ctx.strokeRect(cx - s / 2, cy - s / 2, s, s)
    ctx.fillStyle = '#64748b'
    for (const bx of [-0.26, -0.06, 0.14]) {
      ctx.fillRect(cx + bx * cs, cy - s / 2 - cs * 0.08, cs * 0.12, cs * 0.12)
    }
  } else if (tile === 'hqPlayer' || tile === 'hqEnemy') {
    const flagColor = tile === 'hqPlayer' ? '#1d4ed8' : '#b91c1c'
    ctx.strokeStyle = '#334155'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(cx - cs * 0.18, cy + cs * 0.28)
    ctx.lineTo(cx - cs * 0.18, cy - cs * 0.28)
    ctx.stroke()
    ctx.fillStyle = flagColor
    ctx.beginPath()
    ctx.moveTo(cx - cs * 0.16, cy - cs * 0.26)
    ctx.lineTo(cx + cs * 0.28, cy - cs * 0.1)
    ctx.lineTo(cx - cs * 0.16, cy + cs * 0.06)
    ctx.closePath()
    ctx.fill()
  }
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  snap: TsSnapshot,
  cs: number,
): void {
  const { map, reachableTiles, movePath, cursor, phase, selectedUnitId } = snap
  ctx.clearRect(0, 0, map.cols * cs, map.rows * cs)

  // 1. Terrain tiles + subtle checkerboard grid
  for (let row = 0; row < map.rows; row++) {
    const line = map.tiles[row]
    if (!line) continue
    for (let col = 0; col < map.cols; col++) {
      const tile = line[col] ?? 'plains'
      const x = col * cs
      const y = row * cs
      ctx.fillStyle = TERRAIN[tile].color
      ctx.fillRect(x, y, cs, cs)
      if ((row + col) % 2 === 1 && tile === 'plains') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
        ctx.fillRect(x, y, cs, cs)
      }
      drawTerrainDetail(ctx, tile, x, y, cs)
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)'
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1)
    }
  }

  // 2. Reachable move overlay
  if (phase === 'playerTurn' && selectedUnitId !== null) {
    const sel = snap.units.find((u) => u.id === selectedUnitId)
    for (const tile of reachableTiles) {
      if (sel && sel.col === tile.col && sel.row === tile.row) continue
      const x = tile.col * cs
      const y = tile.row * cs
      ctx.fillStyle = 'rgba(37, 99, 235, 0.24)'
      ctx.fillRect(x + 2, y + 2, cs - 4, cs - 4)
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.62)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(x + 2, y + 2, cs - 4, cs - 4)
    }
  }

  // 3. Amber move-path preview arrow
  if (movePath.length >= 2) {
    ctx.save()
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = Math.max(3, cs * 0.11)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    movePath.forEach((p, idx) => {
      const px = (p.col + 0.5) * cs
      const py = (p.row + 0.5) * cs
      if (idx === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    })
    ctx.stroke()
    const end = movePath[movePath.length - 1]!
    ctx.fillStyle = '#d97706'
    ctx.beginPath()
    ctx.arc((end.col + 0.5) * cs, (end.row + 0.5) * cs, Math.max(4, cs * 0.12), 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 4. Units, target rings, HP bars, forecast badge & floating notices
  drawUnitsAndNotices(ctx, snap, cs)

  // 5. Cursor box
  if (phase === 'playerTurn' || phase === 'enemyTurn') {
    const cx = cursor.col * cs
    const cy = cursor.row * cs
    ctx.strokeStyle = phase === 'enemyTurn' ? '#dc2626' : '#0f172a'
    ctx.lineWidth = 2.6
    ctx.strokeRect(cx + 2.5, cy + 2.5, cs - 5, cs - 5)
  }
}
