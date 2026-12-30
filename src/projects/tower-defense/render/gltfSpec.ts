// src/projects/tower-defense/render/gltfSpec.ts
// Pure .glb/.gltf spec normalization, auto-fit grounding math, and clip-name matching (zero Three.js).

export type TdClipSlot = 'idle' | 'move' | 'attack' | 'dead'

export interface TdGltfModelSpec {
  readonly url: string
  readonly targetHeight?: number
  readonly yawOffsetDeg?: number
  readonly offsetY?: number
  readonly clips?: Partial<Readonly<Record<TdClipSlot, string>>>
}

export type TdGltfModelInput = string | TdGltfModelSpec

export interface FitTransform {
  readonly scale: number
  readonly posY: number
  readonly yawRad: number
}

const CLIP_PATTERNS: Readonly<Record<TdClipSlot, RegExp>> = {
  idle: /idle|stand|breath/i,
  move: /walk|run|move|march|jog|trot|sprint/i,
  attack: /attack|fire|shoot|slash|strike|cast/i,
  dead: /dead|death|die|collapse|ko|fall/i,
}

export function normalizeGltfInput(input: TdGltfModelInput): TdGltfModelSpec {
  return typeof input === 'string' ? { url: input } : input
}

/** Computes uniform scale & vertical shift so any .glb stands flush on y = 0 at targetHeight. */
export function computeFitTransform(
  minY: number,
  sizeY: number,
  targetHeight: number,
  offsetY = 0,
  yawOffsetDeg = 0,
): FitTransform {
  const safeSize = sizeY > 0.0001 && Number.isFinite(sizeY) ? sizeY : 1
  const scale = targetHeight > 0 ? targetHeight / safeSize : 1
  const posY = -minY * scale + offsetY
  return {
    scale,
    posY,
    yawRad: (yawOffsetDeg * Math.PI) / 180,
  }
}

/** Matches an explicit clip override or best case-insensitive clip name from gltf.animations. */
export function matchGltfClipName(
  availableNames: readonly string[],
  slot: TdClipSlot,
  explicitName?: string,
): string | null {
  if (explicitName) {
    const exact = availableNames.find((n) => n === explicitName)
    if (exact) return exact
    const ci = availableNames.find((n) => n.toLowerCase() === explicitName.toLowerCase())
    if (ci) return ci
  }
  const re = CLIP_PATTERNS[slot]
  return availableNames.find((n) => re.test(n)) ?? null
}
