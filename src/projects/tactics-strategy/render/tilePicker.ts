// src/projects/tactics-strategy/render/tilePicker.ts
// Pure intersection resolver for HD-2D diorama picking (zero Three.js imports).

export type PickKind = 'unit' | 'overlay' | 'terrain-top' | 'terrain-side'

export interface PickCandidate {
  readonly kind: PickKind
  readonly col: number
  readonly row: number
  readonly distance: number
  readonly opaque?: boolean
  readonly overlayKind?: 'move' | 'attack' | 'heal'
  readonly unitId?: number
}

export interface ResolvedPick {
  readonly kind: PickKind
  readonly col: number
  readonly row: number
}

/** True when a BoxGeometry face normal points upward (tile top surface, not a vertical cliff side). */
export function isTerrainTopFace(normalY: number | undefined): boolean {
  return (normalY ?? 0) > 0.5
}

/**
 * Picks the intended tile from all raycast intersections along the camera ray:
 * 1. Discards transparent billboard sprite hits (opaque === false) so empty margins never steal tiles.
 * 2. Ignores vertical cliff side faces (terrain-side) whenever any top face, overlay, or opaque unit
 *    sits along the ray behind them — falling back to the closest side face only on outer diorama walls.
 * 3. Returns the nearest remaining hit in true camera order (WYSIWYG).
 */
export function resolveBestPick(candidates: readonly PickCandidate[]): ResolvedPick | null {
  let bestNonSide: PickCandidate | null = null
  let bestSide: PickCandidate | null = null

  for (const c of candidates) {
    if (c.kind === 'unit' && c.opaque === false) continue
    if (c.kind === 'terrain-side') {
      if (!bestSide || c.distance < bestSide.distance) bestSide = c
      continue
    }
    if (!bestNonSide || c.distance < bestNonSide.distance) bestNonSide = c
  }

  const chosen = bestNonSide ?? bestSide
  return chosen ? { kind: chosen.kind, col: chosen.col, row: chosen.row } : null
}
