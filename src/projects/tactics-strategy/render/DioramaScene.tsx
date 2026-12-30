// src/projects/tactics-strategy/render/DioramaScene.tsx
// Full-viewport R3F Canvas shell with orthographic isometric camera & OrbitControls.

import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { computeOrthoZoom } from './dioramaMath.ts'
import { useDioramaState } from './useDioramaState.ts'

const BOARD_TARGET: [number, number, number] = [0, 0.7, 0]
const CAMERA_POSITION: [number, number, number] = [13.8, 12.8, 10.0]
const DPR: [number, number] = [1, 2]
const TOUCH_CONFIG = {
  ONE: THREE.TOUCH.PAN,
  TWO: THREE.TOUCH.DOLLY_ROTATE,
}

function ResponsiveOrthoCamera() {
  const { map } = useDioramaState()
  const size = useThree((s) => s.size)
  const pendingZoomRef = useRef<number | null>(null)

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) return
    pendingZoomRef.current = computeOrthoZoom(map.cols, map.rows, size.width, size.height)
  }, [map.cols, map.rows, size.width, size.height])

  useFrame((state) => {
    const nextZoom = pendingZoomRef.current
    if (nextZoom === null || !(state.camera instanceof THREE.OrthographicCamera)) return
    state.camera.zoom = nextZoom
    state.camera.updateProjectionMatrix()
    pendingZoomRef.current = null
  })

  return null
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
        <ResponsiveOrthoCamera />
        <OrbitControls
          makeDefault
          target={BOARD_TARGET}
          enableDamping
          dampingFactor={0.08}
          enablePan
          enableZoom
          enableRotate
          minPolarAngle={Math.PI / 5.5}
          maxPolarAngle={Math.PI / 2.35}
          minZoom={18}
          maxZoom={110}
          touches={TOUCH_CONFIG}
        />
        {children}
      </Canvas>
      <div className="ts-diorama-vignette" aria-hidden="true" />
    </div>
  )
}
