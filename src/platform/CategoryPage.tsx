import { getProjectsByCategory } from './registry.ts'
import { buildProjectPath } from './router.ts'
import { CATEGORIES, type ProjectCategoryId } from './types.ts'

interface CategoryPageProps {
  category: ProjectCategoryId
  navigate: (path: string) => void
}

export function CategoryPage({ category, navigate }: CategoryPageProps) {
  const meta = CATEGORIES[category]
  const projects = getProjectsByCategory(category)

  return (
    <main className="pf-main">
      <div className="pf-section-header">
        <button
          id="category-back-home"
          type="button"
          className="pf-breadcrumb"
          onClick={() => navigate('/')}
        >
          ← All Sections
        </button>
        <h1>{meta.label}</h1>
        <p className="pf-muted">{meta.description}</p>
      </div>

      {projects.length === 0 ? (
        <div className="pf-empty">
          <h3>No projects in {meta.label} yet</h3>
          <p className="pf-muted">
            Create an isolated {meta.label.toLowerCase()} project in one command:
          </p>
          <code className="pf-code">npm run new:project my-project {category}</code>
        </div>
      ) : (
        <div className="pf-grid">
          {projects.map((project) => (
            <button
              id={`category-project-${project.id}`}
              key={project.id}
              type="button"
              className="pf-card"
              onClick={() => navigate(buildProjectPath(project))}
            >
              <div className="pf-card-top">
                <span className="pf-card-icon" aria-hidden="true">{project.icon}</span>
                {project.fullscreen && <span className="pf-badge">Fullscreen</span>}
              </div>
              <h3>{project.title}</h3>
              <p className="pf-muted">{project.tagline}</p>
              <div className="pf-card-footer">
                <div className="pf-tags">
                  {project.tags?.map((tag) => (
                    <span key={tag} className="pf-tag">{tag}</span>
                  ))}
                </div>
                <span className="pf-card-cta">Open →</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </main>
  )
}
