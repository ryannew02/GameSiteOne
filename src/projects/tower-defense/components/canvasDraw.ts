// src/projects/tower-defense/components/canvasDraw.ts
// Procedural Canvas2D drawing helpers — all coords in grid units.

import type { TdSnapshot, GridCoord } from '../game/types'
import { TOWERS } from '../game/towers'
import { getPathTileSet } from '../game/maps'

function cellR(c: number, r: number, cs: number) { return [c * cs, r * cs, cs, cs] as const }
function cellC(c: number, r: number, cs: number) { return [(c + 0.5) * cs, (r + 0.5) * cs] as const }
function isPath(c: number, r: number, s: TdSnapshot) { return getPathTileSet(s.map).has(`${c},${r}`) }
function canPlace(c: number, r: number, s: TdSnapshot) { return !isPath(c, r, s) && !s.towers.some(t => t.col === c && t.row === r) }

function getDirAt(waypoints: readonly GridCoord[], c: number, r: number): [number, number] {
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i], b = waypoints[i + 1]
    if (a && b && a[0] === c && a[1] === r) return [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])]
  }
  return [0, 0]
}

export function drawMap(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  const { cols, rows, waypoints } = s.map
  const pathSet = getPathTileSet(s.map)
  ctx.save()
  ctx.beginPath()
  ctx.rect(-cs, -cs, (cols + 2) * cs, (rows + 2) * cs)
  ctx.clip()
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const [x, y, w, h] = cellR(c, r, cs)
      if (isPath(c, r, s)) {
        ctx.fillStyle = '#c4b69c'; ctx.fillRect(x, y, w, h)
        ctx.fillStyle = '#b8a88e'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2)
      } else {
        ctx.fillStyle = (c + r) % 2 === 0 ? '#7cb342' : '#8bc34a'
        ctx.fillRect(x, y, w, h)
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 0.5; ctx.strokeRect(x, y, w, h)
    }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.1)'
  for (const key of pathSet) {
    const parts = key.split(',')
    const c = Number(parts[0]), r = Number(parts[1])
    const [cx, cy] = cellC(c, r, cs)
    const [dx, dy] = getDirAt(waypoints, c, r)
    if (!dx && !dy) continue
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.atan2(dy, dx))
    ctx.beginPath(); ctx.moveTo(cs * 0.18, 0)
    ctx.lineTo(-cs * 0.1, -cs * 0.1); ctx.lineTo(-cs * 0.1, cs * 0.1)
    ctx.closePath(); ctx.fill(); ctx.restore()
  }
  const wp0 = waypoints[0]
  if (wp0) { const [sx, sy] = cellC(wp0[0], wp0[1], cs); ctx.fillStyle = '#43a047'; ctx.fillRect(wp0[0] * cs, wp0[1] * cs, cs, cs); ctx.fillStyle = '#fff'; ctx.font = `${cs * 0.45}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('▶', sx, sy) }
  const wpLast = waypoints[waypoints.length - 1]
  if (wpLast) { const [ex, ey] = cellC(wpLast[0], wpLast[1], cs); ctx.fillStyle = '#e53935'; ctx.fillRect(wpLast[0] * cs, wpLast[1] * cs, cs, cs); ctx.fillStyle = '#fff'; ctx.font = `${cs * 0.4}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⚑', ex, ey) }
  ctx.restore()
}

export function drawHover(ctx: CanvasRenderingContext2D, col: number, row: number, s: TdSnapshot, cs: number): void {
  const valid = canPlace(col, row, s)
  const [x, y, w, h] = cellR(col, row, cs)
  ctx.fillStyle = valid ? 'rgba(76,175,80,0.3)' : 'rgba(229,57,53,0.3)'
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = valid ? 'rgba(76,175,80,0.7)' : 'rgba(229,57,53,0.7)'
  ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2)
  if (s.selectedBuildType && valid) {
    const def = TOWERS[s.selectedBuildType], [cx, cy] = cellC(col, row, cs)
    ctx.beginPath(); ctx.arc(cx, cy, def.range * cs, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(120,200,255,0.5)'; ctx.lineWidth = 1.5
    ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = 'rgba(120,200,255,0.08)'; ctx.fill()
  }
}

export function drawTowers(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const t of s.towers) {
    const def = TOWERS[t.typeId], [cx, cy] = cellC(t.col, t.row, cs)
    const sel = t.id === s.selectedTowerId
    if (sel) {
      ctx.beginPath(); ctx.arc(cx, cy, def.range * cs, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(120,200,255,0.45)'; ctx.lineWidth = 2
      ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([])
      ctx.fillStyle = 'rgba(120,200,255,0.06)'; ctx.fill()
    }
    const sz = cs * 0.32
    ctx.fillStyle = def.color; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath()
    if (t.typeId === 'arrow') {
      ctx.moveTo(cx, cy - sz); ctx.lineTo(cx - sz, cy + sz * 0.7); ctx.lineTo(cx + sz, cy + sz * 0.7); ctx.closePath()
    } else if (t.typeId === 'cannon') {
      ctx.rect(cx - sz * 0.8, cy - sz * 0.8, sz * 1.6, sz * 1.6)
    } else if (t.typeId === 'frost') {
      ctx.moveTo(cx, cy - sz); ctx.lineTo(cx + sz, cy); ctx.lineTo(cx, cy + sz); ctx.lineTo(cx - sz, cy); ctx.closePath()
    } else {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6
        const px = cx + sz * Math.cos(a), py = cy + sz * Math.sin(a)
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      }
      ctx.closePath()
    }
    ctx.fill(); ctx.stroke()
    const pr = cs * 0.05, py = cy + sz * 0.9
    for (let i = 0; i < t.level; i++) {
      ctx.beginPath(); ctx.arc(cx + (i - 1) * pr * 3, py, pr, 0, Math.PI * 2)
      ctx.fillStyle = '#fff'; ctx.fill()
    }
  }
}

export function drawEnemies(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const e of s.enemies) {
    const [ex, ey] = cellC(e.x, e.y, cs)
    const r = e.size * cs * 0.25, hp = e.hp / e.maxHp
    if (e.slowTimer && e.slowTimer > 0) {
      ctx.beginPath(); ctx.arc(ex, ey, r * 1.6, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(80,200,255,0.6)'; ctx.lineWidth = 2; ctx.stroke()
    }
    ctx.fillStyle = e.color; ctx.beginPath()
    if (e.typeId === 'scout') ctx.arc(ex, ey, r, 0, Math.PI * 2)
    else if (e.typeId === 'soldier') ctx.rect(ex - r, ey - r, r * 2, r * 2)
    else if (e.typeId === 'tank') ctx.arc(ex, ey, r * 1.3, 0, Math.PI * 2)
    else {
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 5 * i - Math.PI / 2
        const rad = i % 2 === 0 ? r * 1.4 : r * 0.7
        const px = ex + rad * Math.cos(a), py = ey + rad * Math.sin(a)
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
      }
      ctx.closePath()
    }
    ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1; ctx.stroke()
    if (hp < 1) {
      const bw = r * 2.5, bh = 3
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(ex - bw / 2, ey - r - 7, bw, bh)
      ctx.fillStyle = hp > 0.5 ? '#66bb6a' : hp > 0.25 ? '#ffa726' : '#ef5350'
      ctx.fillRect(ex - bw / 2, ey - r - 7, bw * hp, bh)
    }
  }
}

export function drawProjectiles(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const p of s.projectiles) {
    const [px, py] = cellC(p.col, p.row, cs)
    if (p.color === '#c040ff') {
      const [tx, ty] = cellC(p.targetCol, p.targetRow, cs)
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py)
      ctx.strokeStyle = `rgba(192,64,255,0.8)`
      ctx.lineWidth = 3; ctx.stroke()
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1; ctx.stroke()
    } else {
      ctx.beginPath(); ctx.arc(px, py, cs * 0.08, 0, Math.PI * 2)
      ctx.fillStyle = p.color; ctx.fill()
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 0.5; ctx.stroke()
    }
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const p of s.particles) {
    const [px, py] = cellC(p.x, p.y, cs)
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife)
    ctx.beginPath(); ctx.arc(px, py, cs * 0.04, 0, Math.PI * 2)
    ctx.fillStyle = p.color; ctx.fill()
  }
  ctx.globalAlpha = 1
}

export function drawFloatingTexts(ctx: CanvasRenderingContext2D, s: TdSnapshot, cs: number): void {
  for (const ft of s.floatingTexts) {
    const [fx, fy] = cellC(ft.x, ft.y, cs)
    ctx.globalAlpha = Math.max(0, ft.life)
    ctx.fillStyle = ft.color
    ctx.font = `bold ${cs * 0.22}px sans-serif`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(ft.text, fx, fy)
  }
  ctx.globalAlpha = 1
}
