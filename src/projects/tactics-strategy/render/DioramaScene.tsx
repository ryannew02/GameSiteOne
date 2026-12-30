// src/projects/tactics-strategy/render/DioramaScene.tsx
// Full-viewport R3F Canvas shell with orthographic isometric camera & OrbitControls.

import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { ReactNode } from 'react'
import * as THREE from 'three'

const BOARD_TARGET: [number, number, number] = [0, 0.7, 0]
const CAMERA_POSITION: [number, number, number] = [12, 11.5, 12]
const DPR: [number, number] = [1, 2]
const TOUCH_CONFIG = {
  ONE: THREE.TOUCH.PAN,
  TWO: THREE.TOUCH.DOLLY_ROTATE,
}

export interface DioramaSceneProps {
  children?: ReactNode
}

export function DioramaScene({ children }: DioramaSceneProps) {
  return (
    <div className="ts-diorama-wrap" aria-label="Tactics Strategy 3D diorama">
      <Canvas
        orthographic
        shadows
        dpr={DPR}
        camera={{
          position: CAMERA_POSITION,
          zoom: 48,
          near: -40,
          far: 120,
        }}
        gl={{ antialias: true, alpha: true }}
      >
        <fog attach="fog" args={['#0d1322', 20, 48]} />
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
          minZoom={24}
          maxZoom={110}
          touches={TOUCH_CONFIG}
        />
        {children}
      </Canvas>
      <div className="ts-diorama-vignette" aria-hidden="true" />
    </div>
  )
}
