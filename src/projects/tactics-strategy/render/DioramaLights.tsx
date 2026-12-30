// src/projects/tactics-strategy/render/DioramaLights.tsx
// Cool ambient fill, shadow-casting directional key light, and warm flickering braziers + optional glow halos.

import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { getTileAt } from '../game/maps.ts'
import { getBrazierCoords, getSurfaceY, tileToWorldXZ } from './dioramaMath.ts'
import { createRadialGlowTexture } from './glowTextures.ts'
import { useDioramaState } from './useDioramaState.ts'

export interface DioramaLightsProps {
  glowEnabled?: boolean
}

export function DioramaLights({ glowEnabled = true }: DioramaLightsProps) {
  const { map } = useDioramaState()
  const braziers = useMemo(() => getBrazierCoords(map), [map])
  const lightRefs = useRef<Array<THREE.PointLight | null>>([])
  const flameRefs = useRef<Array<THREE.Mesh | null>>([])
  const haloRefs = useRef<Array<THREE.Sprite | null>>([])

  const shadowMapSize = useMemo(() => {
    if (typeof window === 'undefined') return 1024
    return window.innerWidth <= 720 ? 1024 : 2048
  }, [])

  const res = useMemo(() => {
    const glowTex = createRadialGlowTexture(
      'rgba(255, 245, 200, 1)',
      'rgba(255, 178, 70, 0.65)',
      'rgba(255, 105, 20, 0.16)',
    )
    const poolGeo = new THREE.PlaneGeometry(1.15, 1.15)
    poolGeo.rotateX(-Math.PI / 2)
    return {
      glowTex,
      poolGeo,
      bowlGeo: new THREE.CylinderGeometry(0.1, 0.065, 0.14, 6),
      standGeo: new THREE.CylinderGeometry(0.035, 0.055, 0.18, 6),
      flameGeo: new THREE.OctahedronGeometry(0.085, 0),
      ironMat: new THREE.MeshStandardMaterial({
        color: '#2d3340',
        roughness: 0.55,
        metalness: 0.65,
      }),
      flameMat: new THREE.MeshBasicMaterial({ color: '#ffb347' }),
      haloMat: new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      poolMat: new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      res.glowTex.dispose()
      res.poolGeo.dispose()
      res.bowlGeo.dispose()
      res.standGeo.dispose()
      res.flameGeo.dispose()
      res.ironMat.dispose()
      res.flameMat.dispose()
      res.haloMat.dispose()
      res.poolMat.dispose()
    }
  }, [res])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < braziers.length; i++) {
      const pulse =
        Math.sin(t * 7.3 + i * 2.1) * 0.18 +
        Math.sin(t * 13.7 + i * 4.3) * 0.08
      const light = lightRefs.current[i]
      if (light) light.intensity = 2.6 + pulse * 1.4
      const flame = flameRefs.current[i]
      if (flame) {
        const s = 1 + pulse * 0.32
        flame.scale.set(s * 0.88, s * 1.25, s * 0.88)
      }
      const halo = haloRefs.current[i]
      if (halo) {
        const hs = 0.92 + pulse * 0.26
        halo.scale.set(hs, hs, 1)
      }
    }
  })

  return (
    <group name="diorama-lights">
      <hemisphereLight args={['#a5c8f2', '#172033', 0.68]} />
      <directionalLight
        position={[9, 16, 7]}
        intensity={1.7}
        color="#fff1d6"
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={2}
        shadow-camera-far={40}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />

      {braziers.map((coord, i) => {
        const tile = getTileAt(map, coord.col, coord.row) ?? 'plains'
        const { x, z } = tileToWorldXZ(coord.col, coord.row, map)
        const baseY = getSurfaceY(tile)
        const ox = tile === 'hqPlayer' || tile === 'hqEnemy' ? 0.34 : -0.34
        const oz = 0.34

        return (
          <group
            key={`${map.id}-brazier-${coord.col}-${coord.row}`}
            position={[x + ox, baseY, z + oz]}
          >
            <mesh geometry={res.standGeo} material={res.ironMat} position={[0, 0.09, 0]} castShadow />
            <mesh geometry={res.bowlGeo} material={res.ironMat} position={[0, 0.22, 0]} castShadow />
            <mesh
              ref={(el) => { flameRefs.current[i] = el }}
              geometry={res.flameGeo}
              material={res.flameMat}
              position={[0, 0.33, 0]}
            />
            {glowEnabled && (
              <>
                <sprite
                  ref={(el) => { haloRefs.current[i] = el }}
                  material={res.haloMat}
                  position={[0, 0.35, 0]}
                  scale={[0.92, 0.92, 1]}
                />
                <mesh
                  geometry={res.poolGeo}
                  material={res.poolMat}
                  position={[0, 0.015, 0]}
                />
              </>
            )}
            <pointLight
              ref={(el) => { lightRefs.current[i] = el }}
              position={[0, 0.45, 0]}
              color="#ff9d3b"
              intensity={2.6}
              distance={4.5}
              decay={2}
            />
          </group>
        )
      })}
    </group>
  )
}
