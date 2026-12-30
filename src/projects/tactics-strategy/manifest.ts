import type { ProjectManifest } from '../../platform/types.ts'

export const tacticsStrategyManifest: ProjectManifest = {
  id: 'tactics-strategy',
  title: 'Tactics Strategy',
  tagline: 'Command squads across terrain grids, outmaneuver AI, and capture the enemy HQ.',
  category: 'games',
  icon: '♟️',
  fullscreen: true,
  tags: ['Strategy', 'Turn-Based', '2D Canvas'],
  load: () => import('./index.tsx'),
}
