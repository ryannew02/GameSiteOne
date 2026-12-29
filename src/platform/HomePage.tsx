import { PROJECTS, getProjectsByCategory } from './registry.ts'
import { buildCategoryPath, buildProjectPath } from './router.ts'
import { CATEGORY_LIST, type ProjectManifest } from './types.ts'

interface HomePageProps {
  navigate: (path: string) => void
}

function ProjectCard({
  project,
  navigate,
}: {
  project: ProjectManifest
  navigate: (path: string) => void
}) {
  return (
    <button
      id={`project-card-${project.id}`}
      type="button"
      className="pf-card"
      onClick={() => navigate(buildProjectPath(project))}
    >
      <div className="pf-card-top">
        <span className="pf-card-icon" aria-hidden="true">{project.icon}</span>
        <span className="pf-badge">{project.category}</span>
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
  )
}

export function HomePage({ navigate }: HomePageProps) {
  return (
    <main className="pf-main">
      <section className="pf-hero">
        <h1>Project Hub</h1>
        <p className="pf-muted">
          A clean workspace hosting interactive games, web applications, and community pages—each isolated in its own module.
        </p>
      </section>

      <section className="pf-section">
        <h2 className="pf-section-title">Sections</h2>
        <div className="pf-grid">
          {CATEGORY_LIST.map((cat) => {
            const count = getProjectsByCategory(cat.id).length
            return (
              <button
                id={`section-card-${cat.id}`}
                key={cat.id}
                type="button"
                className="pf-card"
                onClick={() => navigate(buildCategoryPath(cat.id))}
              >
                <div className="pf-card-top">
                  <span className="pf-card-icon" aria-hidden="true">{cat.icon}</span>
                  <span className="pf-badge">{count} {count === 1 ? 'project' : 'projects'}</span>
                </div>
                <h3>{cat.label}</h3>
                <p className="pf-muted">{cat.description}</p>
                <div className="pf-card-footer">
                  <span />
                  <span className="pf-card-cta">Browse →</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="pf-section">
        <h2 className="pf-section-title">Projects</h2>
        <div className="pf-grid">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} navigate={navigate} />
          ))}
        </div>
      </section>
    </main>
  )
}
