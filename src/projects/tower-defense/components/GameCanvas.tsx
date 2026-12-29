// src/projects/tower-defense/components/GameCanvas.tsx
// HiDPI responsive 2D canvas with live RAF redraw, hover preview & click/tap input.

import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { ensureTdAudio } from '../game/audio.ts'
import { tdEngine } from '../game/engine.ts'
import { drawBoard } from './canvasDraw.ts'

const DPR_CAP = 2

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sizeRef = useRef({ w: 0, h: 0 })
  const hoverRef = useRef({ col: -1, row: -1 })

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const resize = (w: number, h: number) => {
      sizeRef.current = { w, h }
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP)
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
    }

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) resize(width, height)
      }
    })
    ro.observe(container)

    let rafId = 0
    const render = () => {
      const { w, h } = sizeRef.current
      if (w > 0 && h > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, w, h)

        const snap = tdEngine.getSnapshot()
        const { cols, rows } = snap.map
        const cs = Math.min(w / cols, h / rows)
        const ox = (w - cols * cs) / 2
        const oy = (h - rows * cs) / 2

        ctx.save()
        ctx.translate(ox, oy)
        drawBoard(ctx, snap, cs, hoverRef.current)
        ctx.restore()
      }
      rafId = requestAnimationFrame(render)
    }
    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [])

  const pointerToCell = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const { cols, rows } = tdEngine.getSnapshot().map
    const cs = Math.min(rect.width / cols, rect.height / rows)
    const ox = (rect.width - cols * cs) / 2
    const oy = (rect.height - rows * cs) / 2
    const col = Math.floor((clientX - rect.left - ox) / cs)
    const row = Math.floor((clientY - rect.top - oy) / cs)
    if (col < 0 || col >= cols || row < 0 || row >= rows) return null
    return { col, row }
  }, [])

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLCanvasElement>) => {
      hoverRef.current = pointerToCell(e.clientX, e.clientY) ?? { col: -1, row: -1 }
    },
    [pointerToCell],
  )

  const handlePointerLeave = useCallback(() => {
    hoverRef.current = { col: -1, row: -1 }
  }, [])

  const handleClick = useCallback(
    (e: MouseEvent<HTMLCanvasElement>) => {
      const snap = tdEngine.getSnapshot()
      if (snap.phase !== 'playing') return
      const cell = pointerToCell(e.clientX, e.clientY)
      if (!cell) {
        tdEngine.selectTower(null)
        return
      }
      const tower = snap.towers.find((t) => t.col === cell.col && t.row === cell.row)
      if (tower) {
        tdEngine.selectTower(tower.id)
        return
      }
      if (snap.selectedBuildType) {
        tdEngine.placeTower(cell.col, cell.row)
        return
      }
      tdEngine.selectTower(null)
    },
    [pointerToCell],
  )

  return (
    <div ref={containerRef} className="td-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="td-canvas"
        aria-label="Tower Defense game board"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={(e) => {
          ensureTdAudio()
          e.stopPropagation()
        }}
        onClick={handleClick}
      />
    </div>
  )
}
