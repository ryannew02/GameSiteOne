import type { ProjectManifest } from '../../platform/types.ts'

export const towerDefenseManifest: ProjectManifest = {
  id: 'tower-defense',
  title: 'Tower Defense',
  tagline: 'Build, upgrade, and defend against escalating enemy waves across 3 tactical maps.',
  category: 'games',
  icon: '🛡️',
  fullscreen: true,
  tags: ['Strategy', '2D Canvas', 'Waves'],
  load: () => import('./index.tsx'),
}
