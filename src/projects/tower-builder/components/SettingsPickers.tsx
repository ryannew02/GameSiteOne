import { gameEngine } from '../game/engine.ts'
import { MODE_LIST, getGameMode } from '../game/modes.ts'
import { THEME_LIST } from '../game/themes.ts'

interface SettingsPickersProps {
  modeId: string
  themeId: string
  showDescription?: boolean
}

/**
 * Shared Mode & Theme selector pills reused across Title Screen and Pause Menu.
 */
export function SettingsPickers({
  modeId,
  themeId,
  showDescription = true,
}: SettingsPickersProps) {
  const activeMode = getGameMode(modeId)

  return (
    <div className="picker-stack">
      <div className="pill-picker" role="group" aria-label="Game Mode">
        {MODE_LIST.map((mode) => (
          <button
            key={mode.id}
            type="button"
            className={`pill-btn${mode.id === modeId ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              gameEngine.setMode(mode.id)
            }}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="pill-picker" role="group" aria-label="Visual Theme">
        {THEME_LIST.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className={`pill-btn${theme.id === themeId ? ' active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              gameEngine.setTheme(theme.id)
            }}
          >
            {theme.label}
          </button>
        ))}
      </div>

      {showDescription && <p className="mode-desc">{activeMode.description}</p>}
    </div>
  )
}
