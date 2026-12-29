// src/projects/tower-defense/components/TitleScreen.tsx
// Full-screen overlay: title, map selector, play button.

import { type FC } from 'react'
import { tdEngine } from '../game/engine.ts'
import { MAP_LIST } from '../game/maps.ts'
import type { TdSnapshot, TdMapId } from '../game/types.ts'

interface TitleScreenProps {
  snap: TdSnapshot
  onSubpathChange: (path: string) => void
}

export const TitleScreen: FC<TitleScreenProps> = ({ snap, onSubpathChange }) => {
  const handleStart = () => {
    tdEngine.start()
    onSubpathChange('/games/tower-defense')
  }

  const handleMapChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    tdEngine.selectMap(e.target.value as TdMapId)
  }

  const handleExit = () => {
    onSubpathChange('/games')
  }

  return (
    <div className="proj-td-title-overlay">
      <div className="proj-td-title-card">
        <h1 className="proj-td-title-main">Tower Defense</h1>
        <p className="proj-td-title-sub">
          Build towers. Defend the path. Survive the waves.
        </p>

        {/* Map selector */}
        <div className="proj-td-title-section">
          <label className="proj-td-title-label" htmlFor="map-select">Select Map</label>
          <select
            id="map-select"
            className="proj-td-title-select"
            value={snap.mapId}
            onChange={handleMapChange}
          >
            {MAP_LIST.map((m: { id: string; name: string }) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        {/* Play button */}
        <button className="proj-td-title-btn" onClick={handleStart}>
          Play
        </button>

        {/* Quick tips */}
        <div className="proj-td-title-tips">
          <p><strong>Quick start:</strong></p>
          <ul>
            <li>Select a tower type, then click the grid to place</li>
            <li>Click placed towers to select, upgrade, or sell</li>
            <li>Press <kbd>1-4</kbd> for tower types, <kbd>U</kbd> to upgrade</li>
            <li>Press <kbd>Space</kbd> to send next wave</li>
          </ul>
        </div>

        <button className="proj-td-title-exit" onClick={handleExit}>
          Back to Games
        </button>
      </div>
    </div>
  )
}