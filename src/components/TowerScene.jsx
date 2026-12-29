import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { C, blockY, hslColor } from '../game/constants.js'
import {
  createInitialBlocks,
  getAxisForLayer,
  getSpeedMultiplier,
  getSwingRange,
  resolveDrop,
} from '../game/logic.js'
import { Platform, Tower, MovingBlock, FallingPiece, PerfectPulse } from './ScenePieces.jsx'

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function DynamicBackground({ blockCount }) {
  const { scene } = useThree()
  const bgColor = useMemo(() => {
    const hue = (220 + Math.floor(blockCount / 10) * 25) % 360
    return new THREE.Color(`hsl(${hue}, 58%, 11%)`)
  }, [blockCount])

  useEffect(() => {
    scene.background = bgColor
  }, [scene, bgColor])

  return null
}

/**
 * Smoothly tracks tower height and applies non-drifting additive camera shake.
 */
function CameraRig({ towerHeight, started, shake }) {
  const { camera } = useThree()
  const basePosRef = useRef(new THREE.Vector3(...C.CAMERA_POS))
  const lookTargetRef = useRef(new THREE.Vector3(0, 1, 0))
  const shakeStartRef = useRef(null)
  const shakeHeavyRef = useRef(false)

  useEffect(() => {
    camera.position.set(...C.CAMERA_POS)
    camera.lookAt(0, 0.5, 0)
  }, [camera])

  useEffect(() => {
    if (!shake || prefersReducedMotion) return
    shakeStartRef.current = performance.now()
    shakeHeavyRef.current = Boolean(shake.heavy)
  }, [shake])

  useFrame((_, rawDelta) => {
    if (!started) return
    const delta = Math.min(rawDelta, 0.05)
    const desiredCamY = C.CAMERA_POS[1] + Math.max(0, towerHeight - 1.5)
    const desiredTargetY = Math.max(0.5, towerHeight - 0.5)

    const lerpFactor = 1 - Math.exp(-5 * delta)
    basePosRef.current.x = THREE.MathUtils.lerp(basePosRef.current.x, C.CAMERA_POS[0], lerpFactor)
    basePosRef.current.y = THREE.MathUtils.lerp(basePosRef.current.y, desiredCamY, lerpFactor)
    basePosRef.current.z = THREE.MathUtils.lerp(basePosRef.current.z, C.CAMERA_POS[2], lerpFactor)
    lookTargetRef.current.y = THREE.MathUtils.lerp(lookTargetRef.current.y, desiredTargetY, lerpFactor)

    let offsetX = 0
    let offsetY = 0
    if (shakeStartRef.current !== null && !prefersReducedMotion) {
      const elapsed = performance.now() - shakeStartRef.current
      const duration = 350
      if (elapsed >= duration) {
        shakeStartRef.current = null
      } else {
        const decay = 1 - elapsed / duration
        const amp = shakeHeavyRef.current ? 0.35 : 0.14
        offsetX = Math.sin(elapsed * 0.055) * amp * decay
        offsetY = Math.cos(elapsed * 0.075) * amp * decay * 0.6
      }
    }

    camera.position.set(
      basePosRef.current.x + offsetX,
      basePosRef.current.y + offsetY,
      basePosRef.current.z,
    )
    camera.lookAt(lookTargetRef.current)
  })

  return null
}

function KeyLight({ towerHeight }) {
  const lightRef = useRef()
  const targetObj = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    targetObj.position.set(0, towerHeight, 0)
    targetObj.updateMatrixWorld()
    if (lightRef.current) {
      lightRef.current.target = targetObj
    }
  }, [towerHeight, targetObj])

  return (
    <>
      <primitive object={targetObj} />
      <directionalLight
        ref={lightRef}
        position={[10, 18 + towerHeight, 10]}
        intensity={1.25}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
    </>
  )
}

export default function TowerScene({
  started,
  paused,
  over,
  shake,
  dropActionRef,
  onScoreChange,
  onPerfectDrop,
  onPlace,
  onSlice,
  onGameOver,
}) {
  const [blocks, setBlocks] = useState(createInitialBlocks)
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
    if (!started || paused || over) return

    const result = resolveDrop({
      blocks,
      movingPos: movingPosRef.current,
      axis: nextAxis,
      streak,
      score: scoreRef.current,
    })

    if (result.overhangPiece) {
      pieceSeqRef.current += 1
      const pieceWithId = { ...result.overhangPiece, id: pieceSeqRef.current }
      setFalling((prev) => [...prev, pieceWithId])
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

    onScoreChange(result.newScore, updatedBlocks.length - 1)
    onPlace(result.isPerfect, result.newStreak)

    if (result.isPerfect) {
      onPerfectDrop(result.newStreak)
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
    } else if (result.overhangPiece) {
      onSlice(result.isHeavySlice)
    }
  }, [
    started,
    paused,
    over,
    blocks,
    nextAxis,
    streak,
    onScoreChange,
    onPerfectDrop,
    onPlace,
    onSlice,
    onGameOver,
  ])

  useEffect(() => {
    dropActionRef.current = handleDrop
    return () => {
      dropActionRef.current = null
    }
  }, [dropActionRef, handleDrop])

  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#b8d8ff', '#1a1a2e', 0.6]} />
      <KeyLight towerHeight={towerHeight} />
      <pointLight position={[-10, 10 + towerHeight, -10]} intensity={0.5} color="#4ECDC4" />

      <DynamicBackground blockCount={blocks.length - 1} />
      <CameraRig towerHeight={towerHeight} started={started} shake={shake} />

      {!started && !over && (
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.9}
          maxPolarAngle={Math.PI / 2.2}
          minPolarAngle={Math.PI / 5}
        />
      )}

      <Platform />
      <Tower
        blocks={blocks}
        comboGlow={comboGlow}
        comboLevel={comboGlow ? Math.min(streak - C.COMBO_THRESHOLD + 1, 5) : 0}
      />

      {falling.map((piece) => (
        <FallingPiece key={piece.id} piece={piece} paused={paused} onComplete={removeFalling} />
      ))}

      {perfectPulse && <PerfectPulse pulse={perfectPulse} paused={paused} />}

      {started && !over && (
        <MovingBlock
          key={nextLayerIndex}
          baseX={topBlock.x}
          baseY={nextY}
          baseZ={topBlock.z}
          w={topBlock.w}
          d={topBlock.d}
          color={hslColor(nextLayerIndex)}
          axis={nextAxis}
          dir={dir}
          range={swingRange}
          speedMult={speedMult}
          paused={paused}
          done={over}
          movingPosRef={movingPosRef}
        />
      )}
    </>
  )
}
