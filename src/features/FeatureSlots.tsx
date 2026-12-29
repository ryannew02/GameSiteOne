import { ENABLED_FEATURES } from './registry.ts'
import type { FeatureSlotName } from './types.ts'

/**
 * Auto-mounts the matching UI or 3D slot from every enabled feature plugin.
 */
export function FeatureSlots({ slot }: { slot: FeatureSlotName }) {
  return (
    <>
      {ENABLED_FEATURES.map((feature) => {
        const SlotComponent = feature[slot]
        return SlotComponent ? <SlotComponent key={feature.id} /> : null
      })}
    </>
  )
}
