import React from 'react'

interface Props {
  projectTitle: string
  onBackToHub: () => void
  children: React.ReactNode
}

interface State {
  error: Error | null
}

/**
 * Isolates runtime crashes inside any single project so the rest of the platform stays live.
 */
export class ProjectErrorBoundary extends React.Component<Props, State> {
  override state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  override componentDidCatch(error: Error): void {
    console.error(`[Platform:${this.props.projectTitle}]`, error)
  }

  override render(): React.ReactNode {
    if (!this.state.error) return this.props.children

    return (
      <div className="pf-state-card">
        <h2>⚠ {this.props.projectTitle} encountered an error</h2>
        <p className="pf-muted">{this.state.error.message || 'Unexpected runtime error.'}</p>
        <div className="pf-btn-row">
          <button type="button" className="pf-btn pf-btn-primary" onClick={this.props.onBackToHub}>
            ← Back to Hub
          </button>
          <button
            type="button"
            className="pf-btn"
            onClick={() => this.setState({ error: null })}
          >
            ↻ Retry
          </button>
        </div>
      </div>
    )
  }
}
