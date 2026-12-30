// src/projects/tactics-strategy/render/DioramaScene.tsx
// Full-viewport R3F Canvas shell with orthographic diorama camera, discrete 90° Q/E rotation & clamped OrbitControls.

import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react'
import * as THREE from 'three'
import {
  clampTargetToBoard,
  nextQuarterTurnYaw,
  shortestYawDelta,
  subscribeCameraRotate,
} from './cameraControl.ts'
import { computeOrthoZoom } from './dioramaMath.ts'
import { useDioramaState } from './useDioramaState.ts'

// Classic tactics diorama framing: ~38° elevation pitch, 45° diagonal yaw around board center
const BOARD_TARGET: [number, number, number] = [0, 0.7, 0]
const CAMERA_POSITION: [number, number, number] = [11.14, 13.01, 11.14]
const DPR: [number, number] = [1, 2]
const TOUCH_CONFIG = {
  ONE: THREE.TOUCH.PAN,
  TWO: THREE.TOUCH.DOLLY_ROTATE,
}

type OrbitControlsRef = ComponentRef<typeof OrbitControls>

function DioramaCameraRig() {
  const { map } = useDioramaState()
  const size = useThree((s) => s.size)
  const controlsRef = useRef<OrbitControlsRef | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const pendingZoomRef = useRef<number | null>(null)
  const targetAzimuthRef = useRef<number | null>(null)
  const offsetVecRef = useRef(new THREE.Vector3())
  const sphericalRef = useRef(new THREE.Spherical())

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) return
    pendingZoomRef.current = computeOrthoZoom(map.cols, map.rows, size.width, size.height)
  }, [map.cols, map.rows, size.width, size.height])

  useEffect(() => {
    return subscribeCameraRotate((dir) => {
      const controls = controlsRef.current
      const cam = cameraRef.current
      if (!controls || !cam) return
      const offset = offsetVecRef.current.copy(cam.position).sub(controls.target)
      const currentYaw = Math.atan2(offset.x, offset.z)
      const base = targetAzimuthRef.current ?? currentYaw
      targetAzimuthRef.current = nextQuarterTurnYaw(base, dir)
    })
  }, [])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return undefined
    const cancelSnap = () => {
      targetAzimuthRef.current = null
    }
    controls.addEventListener('start', cancelSnap)
    return () => controls.removeEventListener('start', cancelSnap)
  }, [])

  useFrame((state, rawDelta) => {
    const cam = state.camera
    cameraRef.current = cam
    const dt = Math.min(rawDelta, 0.05)
    if (pendingZoomRef.current !== null && cam instanceof THREE.OrthographicCamera) {
      cam.zoom = pendingZoomRef.current
      cam.updateProjectionMatrix()
      pendingZoomRef.current = null
    }

    const controls = controlsRef.current
    if (!controls) return

    // Clamp pan target inside board bounds so dragging never loses the diorama
    const clamped = clampTargetToBoard(
      controls.target.x,
      controls.target.y,
      controls.target.z,
      map.cols,
      map.rows,
    )
    if (
      clamped.x !== controls.target.x ||
      clamped.y !== controls.target.y ||
      clamped.z !== controls.target.z
    ) {
      const dx = clamped.x - controls.target.x
      const dy = clamped.y - controls.target.y
      const dz = clamped.z - controls.target.z
      controls.target.set(clamped.x, clamped.y, clamped.z)
      cam.position.x += dx
      cam.position.y += dy
      cam.position.z += dz
    }

    // Smooth discrete 90° yaw rotation animation around the clamped board target
    if (targetAzimuthRef.current !== null) {
      const offset = offsetVecRef.current.copy(cam.position).sub(controls.target)
      const spherical = sphericalRef.current.setFromVector3(offset)
      const diff = shortestYawDelta(spherical.theta, targetAzimuthRef.current)
      if (Math.abs(diff) < 0.004) {
        spherical.theta = targetAzimuthRef.current
        targetAzimuthRef.current = null
      } else {
        spherical.theta += diff * (1 - Math.exp(-10 * dt))
      }
      offset.setFromSpherical(spherical)
      cam.position.copy(controls.target).add(offset)
      controls.update()
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={BOARD_TARGET}
      enableDamping
      dampingFactor={0.08}
      enablePan
      enableZoom
      enableRotate
      minPolarAngle={Math.PI / 5.5}
      maxPolarAngle={Math.PI / 2.35}
      minZoom={20}
      maxZoom={105}
      touches={TOUCH_CONFIG}
    />
  )
}

export interface DioramaSceneProps {
  children?: ReactNode
}

export function DioramaScene({ children }: DioramaSceneProps) {
  return (
    <div className="ts-diorama-wrap" aria-label="Tactics Strategy 3D diorama">
      <Canvas
        orthographic
        shadows="percentage"
        dpr={DPR}
        camera={{
          position: CAMERA_POSITION,
          zoom: 48,
          near: -40,
          far: 120,
        }}
        gl={{ antialias: true, alpha: true }}
      >
        <fogExp2 attach="fog" args={['#161b22', 0.014]} />
        <DioramaCameraRig />
        {children}
      </Canvas>
      <div className="ts-diorama-vignette" aria-hidden="true" />
    </div>
  )
}
