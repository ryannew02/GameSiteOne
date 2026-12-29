import React, { useState, useRef, useEffect, useCallback } from 'react'
import { OrbitControls } from '@react-three/drei'
import { C, blockY } from '../game/constants.js'
import { PHASES } from '../game/reducer.js'
import {
  createInitialBlocks,
  getAxisForLayer,
  getSpeedMultiplier,
  getSwingRange,
  resolveDrop,
} from '../game/logic.js'
import { DynamicBackground, CameraRig, SceneLights } from './SceneEnvironment.jsx'
import { Platform, Tower, MovingBlock, FallingPiece, PerfectPulse } from './ScenePieces.jsx'

export default function TowerScene({
  phase,
  theme,
  shake,
  dropActionRef,
  onBlockPlaced,
  onGameOver,
}) {
  const [blocks, setBlocks] = useState(() => createInitialBlocks(theme.blockColor))
  const [falling, setFalling] = useState([])
  const [perfectPulse, setPerfectPulse] = useState(null)
  const [streak, setStreak] = useState(0)
  const [comboGlow, setComboGlow] = useState(false)
  const [dir, setDir] = useState(1)

  const scoreRef = useRef(0)
  const movingPosRef = useRef(0)
  const comboTimerRef = useRef(null)
  const pulseTimerRef = useRef(null)
  const pieceSeqRef = useRef(0)

  useEffect(() => {
    return () => {
      clearTimeout(comboTimerRef.current)
      clearTimeout(pulseTimerRef.current)
    }
  }, [])

  const isTitle = phase === PHASES.TITLE
  const isPlaying = phase === PHASES.PLAYING
  const isPaused = phase === PHASES.PAUSED
  const isOver = phase === PHASES.GAME_OVER

  const topBlock = blocks[blocks.length - 1]
  const nextLayerIndex = blocks.length
  const nextAxis = getAxisForLayer(nextLayerIndex)
  const nextY = blockY(nextLayerIndex)
  const swingRange = getSwingRange(topBlock, nextAxis)
  const speedMult = getSpeedMultiplier(blocks.length)
  const towerHeight = blocks.length * C.BLOCK_HEIGHT

  const removeFalling = useCallback((id) => {
    setFalling((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const handleDrop = useCallback(() => {
    if (!isPlaying) return

    const result = resolveDrop({
      blocks,
      movingPos: movingPosRef.current,
      axis: nextAxis,
      streak,
      score: scoreRef.current,
      colorFn: theme.blockColor,
    })

    if (result.overhangPiece) {
      pieceSeqRef.current += 1
      setFalling((prev) => [...prev, { ...result.overhangPiece, id: pieceSeqRef.current }])
    }

    if (result.isGameOver) {
      onGameOver(scoreRef.current, blocks.length - 1)
      return
    }

    const updatedBlocks = [...blocks, result.placedBlock]
    scoreRef.current = result.newScore
    setBlocks(updatedBlocks)
    setStreak(result.newStreak)
    setDir((d) => -d)

    onBlockPlaced({
      score: result.newScore,
      blocksBuilt: updatedBlocks.length - 1,
      isPerfect: result.isPerfect,
      streak: result.newStreak,
      didSlice: Boolean(result.overhangPiece),
      isHeavySlice: result.isHeavySlice,
    })

    if (result.isPerfect) {
      setPerfectPulse({
        id: Date.now(),
        x: result.placedBlock.x,
        y: result.placedBlock.y,
        z: result.placedBlock.z,
        w: result.placedBlock.w,
        d: result.placedBlock.d,
      })
      clearTimeout(pulseTimerRef.current)
      pulseTimerRef.current = setTimeout(() => setPerfectPulse(null), 700)

      if (result.comboLevel > 0) {
        setComboGlow(true)
        clearTimeout(comboTimerRef.current)
        comboTimerRef.current = setTimeout(() => setComboGlow(false), 850)
      }
    }
  }, [isPlaying, blocks, nextAxis, streak, theme, onBlockPlaced, onGameOver])

  useEffect(() => {
    dropActionRef.current = handleDrop
    return () => {
      dropActionRef.current = null
    }
  }, [dropActionRef, handleDrop])

  return (
    <>
      <SceneLights theme={theme} towerHeight={towerHeight} />
      <DynamicBackground theme={theme} blockCount={blocks.length - 1} />
      <CameraRig towerHeight={towerHeight} active={!isTitle} shake={shake} />

      {isTitle && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.9}
          maxPolarAngle={Math.PI / 2.2}
          minPolarAngle={Math.PI / 5}
        />
      )}

      <Platform color={theme.platformColor} />
      <Tower
        blocks={blocks}
        colorFn={theme.blockColor}
        comboGlow={comboGlow}
        comboLevel={comboGlow ? Math.min(streak - C.COMBO_THRESHOLD + 1, 5) : 0}
      />

      {falling.map((piece) => (
        <FallingPiece key={piece.id} piece={piece} paused={isPaused} onComplete={removeFalling} />
      ))}

      {perfectPulse && <PerfectPulse pulse={perfectPulse} paused={isPaused} />}

      {(isPlaying || isPaused) && (
        <MovingBlock
          key={nextLayerIndex}
          baseX={topBlock.x}
          baseY={nextY}
          baseZ={topBlock.z}
          w={topBlock.w}
          d={topBlock.d}
          color={theme.blockColor(nextLayerIndex)}
          axis={nextAxis}
          dir={dir}
          range={swingRange}
          speedMult={speedMult}
          paused={isPaused}
          done={isOver}
          movingPosRef={movingPosRef}
        />
      )}
    </>
  )
}
