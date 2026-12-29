import React, { Suspense, useEffect, useState } from 'react'
import { CategoryPage } from './CategoryPage.tsx'
import { HomePage } from './HomePage.tsx'
import { ProjectErrorBoundary } from './ProjectErrorBoundary.tsx'
import { findProject } from './registry.ts'
import { buildCategoryPath, navigateTo, parseHash, type PlatformRoute } from './router.ts'
import {
  CATEGORIES,
  CATEGORY_LIST,
  type PlatformProjectProps,
  type ProjectManifest,
} from './types.ts'

const lazyCache = new Map<string, React.LazyExoticComponent<React.ComponentType<PlatformProjectProps>>>()

function getLazyProject(project: ProjectManifest) {
  let LazyComponent = lazyCache.get(project.id)
  if (!LazyComponent) {
    LazyComponent = React.lazy(project.load)
    lazyCache.set(project.id, LazyComponent)
  }
  return LazyComponent
}

export default function PlatformShell() {
  const [route, setRoute] = useState<PlatformRoute>(() => parseHash(window.location.hash))

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const activeProject =
    route.kind === 'project' ? findProject(route.category, route.projectId) : undefined

  useEffect(() => {
    if (activeProject) {
      document.title = `${activeProject.title} · Project Hub`
    } else if (route.kind === 'category') {
      document.title = `${CATEGORIES[route.category].label} · Project Hub`
    } else {
      document.title = 'Project Hub'
    }
  }, [activeProject, route])

  const isFullscreen = Boolean(activeProject?.fullscreen)

  return (
    <div className="pf-shell">
      {!isFullscreen && (
        <header className="pf-header">
          <button id="nav-brand" type="button" className="pf-brand" onClick={() => navigateTo('/')}>
            <span className="pf-brand-mark" aria-hidden="true" />
            Project Hub
          </button>
          <nav className="pf-nav" aria-label="Platform Sections">
            <button
              id="nav-home"
              type="button"
              className={`pf-nav-btn${route.kind === 'home' ? ' active' : ''}`}
              onClick={() => navigateTo('/')}
            >
              Overview
            </button>
            {CATEGORY_LIST.map((cat) => {
              const isActive =
                (route.kind === 'category' && route.category === cat.id) ||
                (route.kind === 'project' && route.category === cat.id)
              return (
                <button
                  id={`nav-${cat.id}`}
                  key={cat.id}
                  type="button"
                  className={`pf-nav-btn${isActive ? ' active' : ''}`}
                  onClick={() => navigateTo(buildCategoryPath(cat.id))}
                >
                  {cat.label}
                </button>
              )
            })}
          </nav>
        </header>
      )}

      {route.kind === 'home' && <HomePage navigate={navigateTo} />}
      {route.kind === 'category' && <CategoryPage category={route.category} navigate={navigateTo} />}

      {route.kind === 'project' && activeProject && (() => {
        const ProjectComponent = getLazyProject(activeProject)
        return (
          <ProjectErrorBoundary
            key={activeProject.id}
            projectTitle={activeProject.title}
            onBackToHub={() => navigateTo(buildCategoryPath(activeProject.category))}
          >
            <Suspense fallback={<div className="pf-loading">Loading {activeProject.title}…</div>}>
              <ProjectComponent subpath={route.subpath} navigate={navigateTo} />
            </Suspense>
            {isFullscreen && (
              <button
                id="floating-back-btn"
                type="button"
                className="pf-floating-back"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation()
                  navigateTo(buildCategoryPath(activeProject.category))
                }}
              >
                ← {CATEGORIES[activeProject.category].label}
              </button>
            )}
          </ProjectErrorBoundary>
        )
      })()}

      {(route.kind === 'not-found' || (route.kind === 'project' && !activeProject)) && (
        <main className="pf-main">
          <div className="pf-state-card">
            <h2>Page Not Found</h2>
            <p className="pf-muted">No project is registered at this route yet.</p>
            <button type="button" className="pf-btn pf-btn-primary" onClick={() => navigateTo('/')}>
              ← Back to Hub
            </button>
          </div>
        </main>
      )}
    </div>
  )
}
