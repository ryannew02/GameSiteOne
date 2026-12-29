// src/projects/tower-defense/components/canvasDraw.ts
// Map, road chevron, hover preview, and board composition Canvas2D helpers.

import { getPathTileSet } from '../game/maps.ts'
import { TOWERS } from '../game/towers.ts'
import type { GridCoord, TdSnapshot } from '../game/types.ts'
import { cellCenter, drawEnemies, drawFx, drawTowers } from './canvasEntities.ts'

function drawRoadChevrons(
  ctx: CanvasRenderingContext2D,
  waypoints: readonly GridCoord[],
  cs: number,
): void {
  ctx.fillStyle = 'rgba(100, 90, 74, 0.28)'
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i]
    const b = waypoints[i + 1]
    if (!a || !b) continue
    const dc = Math.sign(b[0] - a[0])
    const dr = Math.sign(b[1] - a[1])
    const steps = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])
    const angle = Math.atan2(dr, dc)
    for (let s = 1; s < steps; s += 2) {
      const [cx, cy] = cellCenter(a[0] + dc * s, a[1] + dr * s, cs)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      ctx.beginPath()
      ctx.moveTo(cs * 0.16, 0)
      ctx.lineTo(-cs * 0.1, -cs * 0.11)
      ctx.lineTo(-cs * 0.1, cs * 0.11)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  }
}

export function drawMap(
  ctx: CanvasRenderingContext2D,
  s: TdSnapshot,
  cs: number,
  pathSet: Set<string>,
): void {
  const { cols, rows, waypoints } = s.map
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cs
      const y = r * cs
      if (pathSet.has(`${c},${r}`)) {
        ctx.fillStyle = '#e7dfd0'
        ctx.fillRect(x, y, cs, cs)
        ctx.strokeStyle = 'rgba(120, 108, 88, 0.18)'
      } else {
        ctx.fillStyle = (c + r) % 2 === 0 ? '#dce7ce' : '#d2dfbf'
        ctx.fillRect(x, y, cs, cs)
        ctx.strokeStyle = 'rgba(30, 58, 30, 0.08)'
      }
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, y + 0.5, cs - 1, cs - 1)
    }
  }

  drawRoadChevrons(ctx, waypoints, cs)

  const wp0 = waypoints[0]
  if (wp0) {
    const [sx, sy] = cellCenter(wp0[0], wp0[1], cs)
    ctx.fillStyle = '#16a34a'
    ctx.fillRect(wp0[0] * cs + 2, wp0[1] * cs + 2, cs - 4, cs - 4)
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 ${Math.round(cs * 0.42)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('▶', sx + 1, sy + 1)
  }

  const wpLast = waypoints[waypoints.length - 1]
  if (wpLast) {
    const [ex, ey] = cellCenter(wpLast[0], wpLast[1], cs)
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(wpLast[0] * cs + 2, wpLast[1] * cs + 2, cs - 4, cs - 4)
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 ${Math.round(cs * 0.4)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('⚑', ex, ey + 1)
  }
}

export function drawHover(
  ctx: CanvasRenderingContext2D,
  col: number,
  row: number,
  s: TdSnapshot,
  cs: number,
  pathSet: Set<string>,
): void {
  if (s.towers.some((t) => t.col === col && t.row === row)) return
  const valid = !pathSet.has(`${col},${row}`)
  const x = col * cs
  const y = row * cs
  ctx.fillStyle = valid ? 'rgba(22, 163, 74, 0.24)' : 'rgba(220, 38, 38, 0.26)'
  ctx.fillRect(x, y, cs, cs)
  ctx.strokeStyle = valid ? 'rgba(22, 163, 74, 0.85)' : 'rgba(220, 38, 38, 0.85)'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, cs - 2, cs - 2)

  if (s.selectedBuildType && valid) {
    const def = TOWERS[s.selectedBuildType]
    const [cx, cy] = cellCenter(col, row, cs)
    ctx.beginPath()
    ctx.arc(cx, cy, def.range * cs, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(29, 78, 216, 0.08)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(29, 78, 216, 0.55)'
    ctx.lineWidth = 1.5
    ctx.setLineDash([6, 4])
    ctx.stroke()
    ctx.setLineDash([])
  }
}

export function drawBoard(
  ctx: CanvasRenderingContext2D,
  s: TdSnapshot,
  cs: number,
  hover: { col: number; row: number },
): void {
  const pathSet = getPathTileSet(s.map)
  drawMap(ctx, s, cs, pathSet)
  if (s.phase === 'playing' && s.selectedBuildType && hover.col >= 0 && hover.row >= 0) {
    drawHover(ctx, hover.col, hover.row, s, cs, pathSet)
  }
  drawTowers(ctx, s, cs)
  drawEnemies(ctx, s, cs)
  drawFx(ctx, s, cs)
}
