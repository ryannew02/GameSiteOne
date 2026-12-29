import { describe, it, expect } from 'vitest'
import { PROJECTS, findProject, getProjectsByCategory } from './registry.ts'
import { buildCategoryPath, buildProjectPath, parseHash } from './router.ts'

describe('platform hash router', () => {
  it('parses home, categories, projects, and nested project subpaths', () => {
    expect(parseHash('')).toEqual({ kind: 'home' })
    expect(parseHash('#/')).toEqual({ kind: 'home' })
    expect(parseHash('#/games')).toEqual({ kind: 'category', category: 'games' })
    expect(parseHash('#/apps')).toEqual({ kind: 'category', category: 'apps' })
    expect(parseHash('#/community')).toEqual({ kind: 'category', category: 'community' })

    expect(parseHash('#/games/tower-builder')).toEqual({
      kind: 'project',
      category: 'games',
      projectId: 'tower-builder',
      subpath: '',
    })

    expect(parseHash('#/apps/rv-rentals/listings/42')).toEqual({
      kind: 'project',
      category: 'apps',
      projectId: 'rv-rentals',
      subpath: '/listings/42',
    })

    expect(parseHash('#/unknown/page')).toEqual({
      kind: 'not-found',
      rawPath: '/unknown/page',
    })
  })

  it('builds canonical category and project paths', () => {
    expect(buildCategoryPath('games')).toBe('/games')
    expect(buildProjectPath({ category: 'apps', id: 'rv-rentals' })).toBe('/apps/rv-rentals')
  })
})

describe('platform project registry', () => {
  it('registers tower-builder under games with unique IDs', () => {
    const ids = PROJECTS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(findProject('games', 'tower-builder')?.title).toBe('3D Tower Builder')
    expect(getProjectsByCategory('games').length).toBeGreaterThanOrEqual(1)
  })
})
