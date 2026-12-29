import type { FeatureContext, GameFeatureLogic } from './featureTypes.ts'
import type { DropResolution, GameEvent } from './types.ts'

export type ContextFactory = (featureId: string) => FeatureContext

export function buildInitialFeatureState(
  features: readonly GameFeatureLogic[],
): Record<string, unknown> {
  const initial: Record<string, unknown> = {}
  for (const feature of features) {
    if (feature.enabled !== false && feature.initialState !== undefined) {
      initial[feature.id] = feature.initialState
    }
  }
  return initial
}

export function runOnRunStart(
  features: readonly GameFeatureLogic[],
  makeCtx: ContextFactory,
): void {
  for (const feature of features) {
    if (feature.enabled === false) continue
    feature.onRunStart?.(makeCtx(feature.id))
  }
}

export function runOnEvent(
  features: readonly GameFeatureLogic[],
  event: GameEvent,
  makeCtx: ContextFactory,
): void {
  for (const feature of features) {
    if (feature.enabled === false) continue
    feature.onEvent?.(event, makeCtx(feature.id))
  }
}

export function computeFeatureSpeedMultiplier(
  features: readonly GameFeatureLogic[],
  makeCtx: ContextFactory,
): number {
  let mult = 1
  for (const feature of features) {
    if (feature.enabled === false || !feature.getSwingSpeedMultiplier) continue
    const next = feature.getSwingSpeedMultiplier(makeCtx(feature.id))
    if (Number.isFinite(next) && next > 0) mult *= next
  }
  return mult
}

export function computeFeatureScoreBonus(
  features: readonly GameFeatureLogic[],
  resolution: DropResolution,
  makeCtx: ContextFactory,
): number {
  let bonus = 0
  for (const feature of features) {
    if (feature.enabled === false || !feature.getScoreBonus) continue
    const next = feature.getScoreBonus(makeCtx(feature.id), resolution)
    if (Number.isFinite(next)) bonus += next
  }
  return bonus
}
