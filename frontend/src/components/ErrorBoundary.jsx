import { Component } from 'react'

// Error boundaries must be class components: hooks cannot catch render errors.
class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="panel" role="alert">
        <h1>Something went wrong</h1>
        <p>Your saved problems are still in this browser.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Reload
        </button>
      </main>
    )
  }
}

export default ErrorBoundary
