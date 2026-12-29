import { isCategoryId, type ProjectCategoryId, type ProjectManifest } from './types.ts'

export type PlatformRoute =
  | { kind: 'home' }
  | { kind: 'category'; category: ProjectCategoryId }
  | { kind: 'project'; category: ProjectCategoryId; projectId: string; subpath: string }
  | { kind: 'not-found'; rawPath: string }

/**
 * Pure hash router supporting home (`#/`), category hubs (`#/games`),
 * and multi-page project subroutes (`#/apps/rv-rentals/listings/42`).
 */
export function parseHash(hash: string): PlatformRoute {
  const cleaned = hash.replace(/^#/, '').replace(/^\/+/, '').replace(/\/+$/, '')
  if (!cleaned) return { kind: 'home' }

  const segments = cleaned.split('/')
  const [first, second, ...rest] = segments

  if (first && isCategoryId(first)) {
    if (!second) return { kind: 'category', category: first }
    return {
      kind: 'project',
      category: first,
      projectId: second,
      subpath: rest.length > 0 ? `/${rest.join('/')}` : '',
    }
  }

  return { kind: 'not-found', rawPath: `/${cleaned}` }
}

export function buildCategoryPath(category: ProjectCategoryId): string {
  return `/${category}`
}

export function buildProjectPath(project: Pick<ProjectManifest, 'category' | 'id'>): string {
  return `/${project.category}/${project.id}`
}

export function navigateTo(path: string): void {
  const normalized = path.startsWith('/') ? path : `/${path}`
  window.location.hash = `#${normalized}`
}
