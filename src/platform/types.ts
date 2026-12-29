import type { ComponentType } from 'react'

export type ProjectCategoryId = 'games' | 'apps' | 'community'

export interface PlatformProjectProps {
  /** Nested path inside the project (e.g. "/listings/42" or "/thread/7"). */
  subpath: string
  /** Navigate within the platform (e.g. navigate("/apps/rv-rentals/listings/42")). */
  navigate: (path: string) => void
}

export interface ProjectManifest {
  /** Unique kebab-case slug matching `src/projects/<id>/`. */
  id: string
  title: string
  tagline: string
  category: ProjectCategoryId
  icon: string
  /** Set true for fullscreen canvas games (hides top nav and shows a corner Back pill). */
  fullscreen?: boolean
  tags?: readonly string[]
  /** Lazy dynamic import so heavy libraries (e.g. Three.js) only load when opened. */
  load: () => Promise<{ default: ComponentType<PlatformProjectProps> }>
}

export interface CategoryMeta {
  id: ProjectCategoryId
  label: string
  icon: string
  description: string
}

export const CATEGORIES: Record<ProjectCategoryId, CategoryMeta> = {
  games: {
    id: 'games',
    label: 'Games',
    icon: '🎮',
    description: 'Playable React & 3D browser games.',
  },
  apps: {
    id: 'apps',
    label: 'Web Apps',
    icon: '🚀',
    description: 'Full-featured interactive web applications & tools.',
  },
  community: {
    id: 'community',
    label: 'Community',
    icon: '💬',
    description: 'Forums, discussion boards, and social pages.',
  },
}

export const CATEGORY_LIST: readonly CategoryMeta[] = Object.values(CATEGORIES)

export function isCategoryId(value: string): value is ProjectCategoryId {
  return value in CATEGORIES
}
