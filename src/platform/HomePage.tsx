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
      type="button"
      className="pf-card"
      onClick={() => navigate(buildProjectPath(project))}
    >
      <div className="pf-card-top">
        <span className="pf-card-icon">{project.icon}</span>
        <span className="pf-badge">{project.category}</span>
      </div>
      <h3>{project.title}</h3>
      <p className="pf-muted">{project.tagline}</p>
      {project.tags && project.tags.length > 0 && (
        <div className="pf-tags">
          {project.tags.map((tag) => (
            <span key={tag} className="pf-tag">{tag}</span>
          ))}
        </div>
      )}
    </button>
  )
}

export function HomePage({ navigate }: HomePageProps) {
  return (
    <main className="pf-main">
      <section className="pf-hero">
        <h1>Project Hub</h1>
        <p className="pf-muted">
          Modular web platform hosting isolated games, web apps, and community pages.
        </p>
      </section>

      <section className="pf-section">
        <h2>Sections</h2>
        <div className="pf-grid">
          {CATEGORY_LIST.map((cat) => {
            const count = getProjectsByCategory(cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                className="pf-card"
                onClick={() => navigate(buildCategoryPath(cat.id))}
              >
                <div className="pf-card-top">
                  <span className="pf-card-icon">{cat.icon}</span>
                  <span className="pf-badge">{count} {count === 1 ? 'project' : 'projects'}</span>
                </div>
                <h3>{cat.label}</h3>
                <p className="pf-muted">{cat.description}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="pf-section">
        <h2>Featured Projects</h2>
        <div className="pf-grid">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} navigate={navigate} />
          ))}
        </div>
      </section>
    </main>
  )
}
