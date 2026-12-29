// src/projects/tower-defense/components/GameCanvas.tsx
// HiDPI responsive 2D canvas with hover preview + click/tap handler.

import { useRef, useEffect, useCallback, useState, type FC } from 'react'
import { tdEngine } from '../game/engine.ts'
import { drawMap, drawHover, drawTowers, drawEnemies, drawProjectiles, drawParticles, drawFloatingTexts } from './canvasDraw.ts'


const DPR_CAP = 2

interface GameCanvasProps {
  subpath: string
  navigate: (path: string) => void
}

export const GameCanvas: FC<GameCanvasProps> = ({ subpath, navigate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const hoverRef = useRef({ col: -1, row: -1 })

  // ResizeObserver for responsive sizing
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) setSize({ w: width, h: height })
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Draw on canvas
  useEffect(() => {
    if (size.w === 0 || size.h === 0) return
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(window.devicePixelRatio ?? 1, DPR_CAP)
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = size.w * dpr
    canvas.height = size.h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const snap = tdEngine.getSnapshot()
    const cols = snap.map.cols
    const rows = snap.map.rows
    const csW = size.w / cols
    const csH = size.h / rows
    const cs = Math.min(csW, csH)
    const ox = (size.w - cols * cs) / 2
    const oy = (size.h - rows * cs) / 2

    ctx.save()
    ctx.translate(ox, oy)

    // Background
    ctx.fillStyle = '#2c3e50'
    ctx.fillRect(-cs, -cs, (cols + 2) * cs, (rows + 2) * cs)

    drawMap(ctx, snap, cs)
    drawTowers(ctx, snap, cs)
    drawEnemies(ctx, snap, cs)
    drawProjectiles(ctx, snap, cs)
    drawParticles(ctx, snap, cs)
    drawFloatingTexts(ctx, snap, cs)

    // Hover preview when playing and build type selected
    if (snap.phase === 'playing' && snap.selectedBuildType && hoverRef.current.col >= 0) {
      drawHover(ctx, hoverRef.current.col, hoverRef.current.row, snap, cs)
    }

    ctx.restore()
  }, [size, subpath])

  // Hover handler
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const snap = tdEngine.getSnapshot()
    const cols = snap.map.cols
    const rows = snap.map.rows
    const csW = rect.width / cols
    const csH = rect.height / rows
    const cs = Math.min(csW, csH)
    const ox = (rect.width - cols * cs) / 2
    const oy = (rect.height - rows * cs) / 2
    const mx = e.clientX - rect.left - ox
    const my = e.clientY - rect.top - oy
    const col = Math.floor(mx / cs)
    const row = Math.floor(my / cs)
    if (col >= 0 && col < cols && row >= 0 && row < rows) {
      hoverRef.current = { col, row }
    } else {
      hoverRef.current = { col: -1, row: -1 }
    }
  }, [subpath])

  // Click/tap handler
  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const snap = tdEngine.getSnapshot()

    // Title screen: navigate to game path and start
    if (snap.phase === 'title') {
      navigate('/games/tower-defense')
      tdEngine.start()
      return
    }

    // Gameover/Victory: navigate to appropriate subpage
    if (snap.phase === 'gameover' || snap.phase === 'victory') {
      navigate(`/games/tower-defense/${snap.phase}`)
      return
    }

    const cols = snap.map.cols
    const rows = snap.map.rows
    const csW = rect.width / cols
    const csH = rect.height / rows
    const cs = Math.min(csW, csH)
    const ox = (rect.width - cols * cs) / 2
    const oy = (rect.height - rows * cs) / 2
    const mx = e.clientX - rect.left - ox
    const my = e.clientY - rect.top - oy
    const col = Math.floor(mx / cs)
    const row = Math.floor(my / cs)
    if (col < 0 || col >= cols || row < 0 || row >= rows) return

    // Check if clicking on an existing tower
    const tower = snap.towers.find((t) => t.col === col && t.row === row)
    if (tower) {
      tdEngine.selectTower(tower.id)
      return
    }

    // If build type selected, try to place tower
    if (snap.selectedBuildType) {
      tdEngine.placeTower(col, row)
      return
    }

    // Otherwise clear selection
    tdEngine.selectTower(null)
    tdEngine.selectBuildType(null)
  }, [subpath, navigate])

  // Prevent pointer events leaking
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.stopPropagation()
  }, [])

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px', cursor: 'crosshair' }}
        onPointerMove={handlePointerMove}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
      />
    </div>
  )
}
