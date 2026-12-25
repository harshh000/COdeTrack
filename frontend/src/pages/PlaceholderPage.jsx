function PlaceholderPage({ title, description, onBackToDashboard }) {
  return (
    <section className="panel placeholder-panel">
      <span className="placeholder-badge">Coming Soon</span>
      <h2 className="placeholder-title">{title}</h2>
      <p className="placeholder-description">{description}</p>
      <button
        type="button"
        className="primary-btn"
        onClick={onBackToDashboard}
      >
        Back to Dashboard
      </button>
    </section>
  )
}

export default PlaceholderPage
