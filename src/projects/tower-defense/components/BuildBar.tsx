// src/projects/tower-defense/components/BuildBar.tsx
// Tower shop pills + selected tower inspector (Upgrade/Sell/Target).

import { type FC } from 'react'
import { tdEngine } from '../game/engine.ts'
import { TOWERS, getUpgradeCost } from '../game/towers.ts'
import { MAX_TOWER_LEVEL } from '../game/constants.ts'
import type { TdSnapshot, TowerTypeId } from '../game/types.ts'

interface BuildBarProps {
  snap: TdSnapshot
}

const BTN = {
  padding: '6px 14px',
  borderRadius: '999px',
  border: '1px solid var(--pf-border-strong)',
  background: 'var(--pf-surface)',
  color: 'var(--pf-ink)',
  fontSize: '0.82rem',
  fontWeight: 600,
  cursor: 'pointer',
}

export const BuildBar: FC<BuildBarProps> = ({ snap }) => {
  const { phase, gold, selectedBuildType, selectedTowerId } = snap

  const selectedTower = snap.towers.find((t) => t.id === selectedTowerId)
  const towerDef = selectedTower ? TOWERS[selectedTower.typeId] : null

  return (
    <div className="proj-td-buildbar">
      {/* Tower shop pills */}
      {phase === 'playing' && (
        <div className="proj-td-shop">
          {(['arrow', 'cannon', 'frost', 'laser'] as TowerTypeId[]).map((typeId) => {
            const def = TOWERS[typeId]
            const canAfford = gold >= def.cost
            const isSelected = selectedBuildType === typeId
            return (
              <button
                key={typeId}
                className={isSelected ? 'proj-td-build-btn proj-td-build-btn-active' : 'proj-td-build-btn'}
                style={{
                  ...BTN,
                  opacity: canAfford ? 1 : 0.5,
                  borderColor: isSelected ? 'var(--pf-accent)' : undefined,
                  background: isSelected ? 'var(--pf-accent)' : undefined,
                  color: isSelected ? '#fff' : undefined,
                }}
                onClick={() => tdEngine.selectBuildType(typeId)}
                title={`${def.name} (${def.cost}g)`}
              >
                {def.name} ({def.cost})
              </button>
            )
          })}
        </div>
      )}

      {/* Selected Tower Inspector */}
      {selectedTower && towerDef && (
        <div className="proj-td-inspector">
          <span className="proj-td-inspector-title">
            {towerDef.name} Lv.{selectedTower.level}
          </span>
          <div className="proj-td-inspector-stats">
            <span>DMG: {towerDef.damage}</span>
            <span>RNG: {towerDef.range}</span>
            <span>Rate: {towerDef.fireRate}s</span>
          </div>
          <div className="proj-td-inspector-actions">
            <button style={BTN} onClick={() => tdEngine.cycleSelectedTargetPriority()}>
              {selectedTower.targetPriority}
            </button>
            {selectedTower.level < MAX_TOWER_LEVEL ? (
              (() => {
                const cost = getUpgradeCost(towerDef, selectedTower.level)
                const canAfford = gold >= cost
                return (
                  <button
                    style={{ ...BTN, opacity: canAfford ? 1 : 0.5 }}
                    onClick={() => tdEngine.upgradeSelectedTower()}
                  >
                    Upgrade ({cost}g)
                  </button>
                )
              })()
            ) : (
              <span style={{ ...BTN, opacity: 0.6, cursor: 'default' }}>Max</span>
            )}
            <button style={BTN} onClick={() => tdEngine.sellSelectedTower()}>
              Sell
            </button>
          </div>
        </div>
      )}
    </div>
  )
}