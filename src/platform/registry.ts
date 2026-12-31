import { towerBuilderManifest } from '../projects/tower-builder/manifest.ts'
import { towerDefenseManifest } from '../projects/tower-defense/manifest.ts'
import { tacticsStrategyManifest } from '../projects/tactics-strategy/manifest.ts'
import { rvReservationsManifest } from '../projects/rv-reservations/manifest.ts'
// <registry:imports>
import type { ProjectCategoryId, ProjectManifest } from './types.ts'

/**
 * Central Project Catalog.
 * Adding a new project via `npm run new:project <slug> <category>` registers it here automatically.
 */
export const PROJECTS: readonly ProjectManifest[] = [
  towerBuilderManifest,
  towerDefenseManifest,
  tacticsStrategyManifest,
  rvReservationsManifest,
  // <registry:entries>
]

export function findProject(
  category: ProjectCategoryId,
  projectId: string,
): ProjectManifest | undefined {
  return PROJECTS.find((p) => p.category === category && p.id === projectId)
}

export function getProjectsByCategory(category: ProjectCategoryId): readonly ProjectManifest[] {
  return PROJECTS.filter((p) => p.category === category)
}
