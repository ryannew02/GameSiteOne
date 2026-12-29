import { useRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { C } from '../game/constants.ts'
import { getSkyColorForBlocks } from '../game/themes.ts'
import type { ThemeDefinition } from '../game/types.ts'
import type { ShakeTrigger } from '../hooks/useGameControls.ts'

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function DynamicBackground({
  theme,
  blockCount,
}: {
  theme: ThemeDefinition
  blockCount: number
}) {
  const skyColor = useMemo(
    () => getSkyColorForBlocks(theme, blockCount),
    [theme, blockCount],
  )
  return <color attach="background" args={[skyColor]} />
}

export function CameraRig({
  towerHeight,
  active,
  shake,
}: {
  towerHeight: number
  active: boolean
  shake: ShakeTrigger | null
}) {
  const { camera } = useThree()
  const basePosRef = useRef(new THREE.Vector3(...C.CAMERA_POS))
  const lookTargetRef = useRef(new THREE.Vector3(0, 1, 0))
  const shakeStartRef = useRef<number | null>(null)
  const shakeHeavyRef = useRef(false)

  useEffect(() => {
    camera.position.set(...C.CAMERA_POS)
    camera.lookAt(0, 0.5, 0)
  }, [camera])

  useEffect(() => {
    if (!shake || prefersReducedMotion) return
    shakeStartRef.current = performance.now()
    shakeHeavyRef.current = shake.heavy
  }, [shake])

  useFrame((_, rawDelta) => {
    if (!active) return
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

export function SceneLights({
  theme,
  towerHeight,
}: {
  theme: ThemeDefinition
  towerHeight: number
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null)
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
      <ambientLight intensity={0.45} />
      <hemisphereLight args={[theme.hemiSkyColor, theme.hemiGroundColor, 0.6]} />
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
      <pointLight
        position={[-10, 10 + towerHeight, -10]}
        intensity={0.5}
        color={theme.rimLightColor}
      />
    </>
  )
}
