// src/projects/tactics-strategy/components/SettingsPickers.tsx

import { DIFFICULTIES, DIFFICULTY_LIST } from '../game/constants.ts'
import { ensureTsAudio } from '../game/audio.ts'
import { tacticsEngine } from '../game/engine.ts'
import { MAP_LIST } from '../game/maps.ts'
import type { DifficultyId } from '../game/types.ts'

interface SettingsPickersProps {
  mapId: string
  difficulty: DifficultyId
  inBattle?: boolean
}

export function SettingsPickers({ mapId, difficulty, inBattle = false }: SettingsPickersProps) {
  const activeDiff = DIFFICULTIES[difficulty]

  return (
    <div className="ts-pickers">
      <div className="ts-picker-group">
        <span className="ts-picker-label">Map</span>
        <div className="ts-picker-row" role="group" aria-label="Select battle map">
          {MAP_LIST.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`ts-choice-btn${m.id === mapId ? ' active' : ''}`}
              aria-pressed={m.id === mapId}
              onClick={() => {
                ensureTsAudio()
                tacticsEngine.selectMap(m.id)
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
      </div>

      <div className="ts-picker-group">
        <span className="ts-picker-label">Difficulty</span>
        <div className="ts-picker-row" role="group" aria-label="Select difficulty">
          {DIFFICULTY_LIST.map((d) => (
            <button
              key={d.id}
              type="button"
              className={`ts-choice-btn${d.id === difficulty ? ' active' : ''}`}
              aria-pressed={d.id === difficulty}
              onClick={() => {
                ensureTsAudio()
                tacticsEngine.selectDifficulty(d.id)
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
        <p className="ts-picker-desc">{activeDiff.description}</p>
        {inBattle && (
          <p className="ts-picker-note">
            Switching map or difficulty resets to Title for a fresh deployment.
          </p>
        )}
      </div>
    </div>
  )
}
