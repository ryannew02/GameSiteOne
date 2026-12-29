import type { PlatformProjectProps } from '../../platform/types.ts'
import './styles.css'

export default function TowerDefenseApp({ subpath, navigate }: PlatformProjectProps) {
  const basePath = '/games/tower-defense'

  return (
    <section className="proj-tower-defense">
      <header className="proj-tower-defense-header">
        <h1>Tower Defense</h1>
        <p className="proj-tower-defense-muted">
          Self-contained project sandbox. Edit only files inside <code>src/projects/tower-defense/</code>.
        </p>
      </header>

      <div className="proj-tower-defense-card">
        <p>Active sub-route: <code>{subpath || '/'}</code></p>
        <div className="proj-tower-defense-actions">
          <button type="button" className="proj-tower-defense-btn-primary" onClick={() => navigate(basePath)}>
            Overview
          </button>
          <button type="button" className="proj-tower-defense-btn" onClick={() => navigate(`${basePath}/details`)}>
            Details Subpage
          </button>
        </div>
      </div>
    </section>
  )
}
