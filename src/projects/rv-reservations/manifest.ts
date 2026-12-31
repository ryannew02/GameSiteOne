import type { ProjectManifest } from '../../platform/types.ts'

export const rvReservationsManifest: ProjectManifest = {
  id: 'rv-reservations',
  title: 'RV Reservations',
  tagline: 'Browse, compare, and book premium RVs for your next adventure.',
  category: 'apps',
  icon: '🚐',
  fullscreen: false,
  tags: ['Web App', 'RV', 'Booking', 'Travel'],
  load: () => import('./index.tsx'),
}
