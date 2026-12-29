import { OrbitControls } from '@react-three/drei'
import { FeatureSlots } from '../features/FeatureSlots.tsx'
import { C, blockY } from '../game/constants.ts'
import { getAxisForLayer, getSpeedMultiplier, getSwingRange } from '../game/logic.ts'
import { getGameMode } from '../game/modes.ts'
import { getTheme } from '../game/themes.ts'
import type { ShakeTrigger } from '../hooks/useGameControls.ts'
import { useGameSnapshot } from '../hooks/useGameStore.ts'
import { DynamicBackground, CameraRig, SceneLights } from './SceneEnvironment.tsx'
import { FallingPiece } from './pieces/FallingPiece.tsx'
import { MovingBlock } from './pieces/MovingBlock.tsx'
import { PerfectPulse } from './pieces/PerfectPulse.tsx'
import { Platform } from './pieces/Platform.tsx'
import { Tower } from './pieces/Tower.tsx'

export default function TowerScene({ shake }: { shake: ShakeTrigger | null }) {
  const { phase, blocks, falling, perfectPulse, comboGlow, streak, dir, themeId, modeId } =
    useGameSnapshot()

  const theme = getTheme(themeId)
  const mode = getGameMode(modeId)
  const topBlock = blocks[blocks.length - 1]
  if (!topBlock) return null

  const nextLayerIndex = blocks.length
  const nextAxis = getAxisForLayer(nextLayerIndex)
  const nextY = blockY(nextLayerIndex)
  const swingRange = getSwingRange(topBlock, nextAxis)
  const speed = mode.baseSpeed * getSpeedMultiplier(blocks.length, mode)
  const towerHeight = blocks.length * C.BLOCK_HEIGHT
  const isPaused = phase === 'paused'

  return (
    <>
      <SceneLights theme={theme} towerHeight={towerHeight} />
      <DynamicBackground theme={theme} blockCount={blocks.length - 1} />
      <CameraRig towerHeight={towerHeight} active={phase !== 'title'} shake={shake} />

      {phase === 'title' && (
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
        comboLevel={comboGlow ? Math.min(streak - mode.comboThreshold + 1, 5) : 0}
      />

      {falling.map((piece) => (
        <FallingPiece key={piece.id} piece={piece} paused={isPaused} />
      ))}

      {perfectPulse && <PerfectPulse pulse={perfectPulse} paused={isPaused} />}

      {(phase === 'playing' || isPaused) && (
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
          speed={speed}
          paused={isPaused}
          done={phase !== 'playing'}
        />
      )}

      <FeatureSlots slot="SceneSlot" />
    </>
  )
}
