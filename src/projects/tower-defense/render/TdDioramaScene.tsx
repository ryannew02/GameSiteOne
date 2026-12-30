// src/projects/tower-defense/render/TdDioramaScene.tsx
// Bright, modern full-viewport R3F Canvas with orthographic ~38°/45° diorama camera & Q/E 90° snap rotation.

import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react'
import * as THREE from 'three'
import type { MapDefinition } from '../game/types.ts'
import {
  clampTdTarget,
  nextQuarterTurnYaw,
  shortestYawDelta,
  subscribeTdCameraRotate,
} from './tdCameraControl.ts'
import { computeTdOrthoZoom } from './tdDioramaMath.ts'

const BOARD_TARGET: [number, number, number] = [0, 0.65, 0]
const CAMERA_POSITION: [number, number, number] = [13.2, 15.2, 13.2]
const DPR: [number, number] = [1, 2]
const TOUCH_CONFIG = {
  ONE: THREE.TOUCH.PAN,
  TWO: THREE.TOUCH.DOLLY_ROTATE,
}

type OrbitControlsRef = ComponentRef<typeof OrbitControls>

function TdCameraRig({ map }: { map: MapDefinition }) {
  const size = useThree((s) => s.size)
  const controlsRef = useRef<OrbitControlsRef | null>(null)
  const cameraRef = useRef<THREE.Camera | null>(null)
  const pendingZoomRef = useRef<number | null>(null)
  const targetAzimuthRef = useRef<number | null>(null)
  const offsetVecRef = useRef(new THREE.Vector3())
  const sphericalRef = useRef(new THREE.Spherical())

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) return
    pendingZoomRef.current = computeTdOrthoZoom(map.cols, map.rows, size.width, size.height)
  }, [map.cols, map.rows, size.width, size.height])

  useEffect(() => {
    return subscribeTdCameraRotate((dir) => {
      const controls = controlsRef.current
      const cam = cameraRef.current
      if (!controls || !cam) return
      const offset = offsetVecRef.current.copy(cam.position).sub(controls.target)
      const currentYaw = Math.atan2(offset.x, offset.z)
      targetAzimuthRef.current = nextQuarterTurnYaw(targetAzimuthRef.current ?? currentYaw, dir)
    })
  }, [])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return undefined
    const cancel = () => { targetAzimuthRef.current = null }
    controls.addEventListener('start', cancel)
    return () => controls.removeEventListener('start', cancel)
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

    const clamped = clampTdTarget(controls.target.x, controls.target.y, controls.target.z, map.cols, map.rows)
    if (clamped.x !== controls.target.x || clamped.y !== controls.target.y || clamped.z !== controls.target.z) {
      const dx = clamped.x - controls.target.x
      const dy = clamped.y - controls.target.y
      const dz = clamped.z - controls.target.z
      controls.target.set(clamped.x, clamped.y, clamped.z)
      cam.position.x += dx
      cam.position.y += dy
      cam.position.z += dz
    }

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
      minZoom={22}
      maxZoom={96}
      touches={TOUCH_CONFIG}
    />
  )
}

export interface TdDioramaSceneProps {
  map: MapDefinition
  children?: ReactNode
}

export function TdDioramaScene({ map, children }: TdDioramaSceneProps) {
  return (
    <div className="td-diorama-wrap" aria-label="Tower Defense 3D diorama">
      <Canvas
        orthographic
        shadows="percentage"
        dpr={DPR}
        camera={{ position: CAMERA_POSITION, zoom: 42, near: -50, far: 140 }}
        gl={{ antialias: true, alpha: true }}
      >
        <fogExp2 attach="fog" args={['#e2ecf5', 0.009]} />
        <TdCameraRig map={map} />
        {children}
      </Canvas>
    </div>
  )
}
