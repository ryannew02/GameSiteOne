// src/projects/tower-defense/render/TdLights.tsx
// Bright, modern daylight studio lighting: airy sky hemisphere, warm sunlit key, soft cool fill.

export function TdLights() {
  return (
    <group name="td-lights">
      <hemisphereLight args={['#dceeff', '#ebe3d5', 1.15]} />
      <directionalLight
        position={[12, 18, 10]}
        intensity={1.75}
        color="#fff6e3"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={2}
        shadow-camera-far={44}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={3.5}
      />
      <directionalLight position={[-10, 8, -8]} intensity={0.48} color="#bcd8f5" />
    </group>
  )
}
