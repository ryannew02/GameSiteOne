import React from 'react'

interface Props {
  children: React.ReactNode
}

interface State {
  hasError: boolean
  error: (Error & { code?: string }) | null
}

export default class ErrorBoundary extends React.Component<Props, State> {
  override state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  override componentDidCatch(error: Error): void {
    console.error('[ErrorBoundary]', error)
  }

  override render(): React.ReactNode {
    if (!this.state.hasError) return this.props.children

    const msg = this.state.error?.message || ''
    const isWebGL =
      msg.includes('WebGL') ||
      msg.includes('context lost') ||
      this.state.error?.code === 'WEBGL_CONTEXT_LOST'

    return (
      <div className="error-overlay">
        <div className="error-card">
          <h2>{isWebGL ? '⚠ Graphics Error' : '⚠ Something Went Wrong'}</h2>
          <p>
            {isWebGL
              ? "Your device's GPU may have reset. Please refresh the page."
              : 'An unexpected error occurred while running the game.'}
          </p>
          {msg && <p className="error-detail">{msg}</p>}
          <button className="play-btn" onClick={() => window.location.reload()}>
            ↻ Refresh
          </button>
        </div>
      </div>
    )
  }
}
