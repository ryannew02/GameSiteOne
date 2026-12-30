// src/projects/tactics-strategy/components/BoardCanvas.tsx

import { useEffect, useRef, type PointerEvent } from 'react'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import { drawBoard } from './boardDraw.ts'

export function BoardCanvas() {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const metricsRef = useRef<{ cellSize: number; cols: number; rows: number }>({
    cellSize: 48,
    cols: 8,
    rows: 8,
  })

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const resize = () => {
      const snap = tacticsEngine.getSnapshot()
      const { cols, rows } = snap.map
      const rect = wrap.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const cellSize = Math.floor(Math.min(rect.width / cols, rect.height / rows))
      if (cellSize <= 0) return
      const cssW = cellSize * cols
      const cssH = cellSize * rows
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.style.width = `${cssW}px`
      canvas.style.height = `${cssH}px`
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr)
        canvas.height = Math.round(cssH * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      metricsRef.current = { cellSize, cols, rows }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(wrap)
    resize()

    let rafId = 0
    const render = () => {
      const snap = tacticsEngine.getSnapshot()
      if (
        snap.map.cols !== metricsRef.current.cols ||
        snap.map.rows !== metricsRef.current.rows
      ) {
        resize()
      }
      drawBoard(ctx, snap, metricsRef.current.cellSize)
      rafId = requestAnimationFrame(render)
    }
    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
    }
  }, [])

  const toGrid = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const snap = tacticsEngine.getSnapshot()
    const cs = rect.width / snap.map.cols
    if (cs <= 0) return null
    const col = Math.floor((e.clientX - rect.left) / cs)
    const row = Math.floor((e.clientY - rect.top) / cs)
    if (col < 0 || col >= snap.map.cols || row < 0 || row >= snap.map.rows) return null
    return { col, row }
  }

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== 'mouse') return
    const pos = toGrid(e)
    if (!pos) return
    const curr = tacticsEngine.getSnapshot().cursor
    if (curr.col !== pos.col || curr.row !== pos.row) {
      tacticsEngine.setCursor(pos.col, pos.row)
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    ensureTsAudio()
    const pos = toGrid(e)
    if (!pos) return
    tacticsEngine.selectTile(pos.col, pos.row)
  }

  return (
    <div className="ts-canvas-wrap" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="ts-canvas"
        aria-label="Tactics Strategy battle grid"
        onPointerMove={onPointerMove}
        onPointerDown={onPointerDown}
      />
    </div>
  )
}
