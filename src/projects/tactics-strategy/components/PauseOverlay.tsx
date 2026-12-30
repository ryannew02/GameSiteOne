// src/projects/tactics-strategy/components/PauseOverlay.tsx

import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import type { TsSnapshot } from '../game/types.ts'
import { SettingsPickers } from './SettingsPickers.tsx'

interface PauseOverlayProps {
  snap: TsSnapshot
  glowEnabled?: boolean
  onToggleGlow?: () => void
}

export function PauseOverlay({ snap, glowEnabled = true, onToggleGlow }: PauseOverlayProps) {
  return (
    <div
      className="ts-overlay ts-overlay-pause"
      onClick={() => tacticsEngine.resume()}
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
    >
      <div className="ts-card" onClick={(e) => e.stopPropagation()}>
        <h2 className="ts-card-title">⏸ Paused</h2>

        <SettingsPickers mapId={snap.mapId} difficulty={snap.difficulty} inBattle />

        <div className="ts-settings-row">
          <button
            type="button"
            className={`ts-choice-btn${!snap.muted ? ' active' : ''}`}
            onClick={() => {
              ensureTsAudio()
              tacticsEngine.toggleMute()
            }}
          >
            {snap.muted ? '🔇 Audio Off' : '🔊 Audio On'}
          </button>
          {onToggleGlow && (
            <button
              type="button"
              className={`ts-choice-btn${glowEnabled ? ' active' : ''}`}
              aria-pressed={glowEnabled}
              onClick={onToggleGlow}
            >
              {glowEnabled ? '✨ Glow FX On' : '○ Glow FX Off'}
            </button>
          )}
        </div>

        <div className="ts-actions">
          <button
            type="button"
            className="ts-btn ts-btn-primary"
            onClick={() => {
              ensureTsAudio()
              tacticsEngine.resume()
            }}
          >
            ▶ Resume
          </button>
          <button
            type="button"
            className="ts-btn ts-btn-secondary"
            onClick={() => {
              ensureTsAudio()
              tacticsEngine.restart()
            }}
          >
            ↻ Restart Battle
          </button>
          <button
            type="button"
            className="ts-btn ts-btn-ghost"
            onClick={() => {
              ensureTsAudio()
              tacticsEngine.returnToTitle()
            }}
          >
            ⌂ Title Screen
          </button>
        </div>

        <p className="ts-hint">Tap outside or press P to resume · R to restart</p>
      </div>
    </div>
  )
}
