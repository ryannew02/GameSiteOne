import type { ProjectManifest } from '../../platform/types.ts'

export const towerBuilderManifest: ProjectManifest = {
  id: 'tower-builder',
  title: '3D Tower Builder',
  tagline: 'Fast-paced 3D block stacking with combos, modes, and themes.',
  category: 'games',
  icon: '🏗️',
  fullscreen: true,
  tags: ['Three.js', '3D', 'Arcade'],
  load: () => import('./TowerBuilderApp.tsx'),
}
