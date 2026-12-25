function DifficultyBreakdown({ easy, medium, hard, total }) {
  const levels = [
    { label: 'Easy', count: easy, className: 'easy' },
    { label: 'Medium', count: medium, className: 'medium' },
    { label: 'Hard', count: hard, className: 'hard' },
  ]

  return (
    <section className="panel difficulty-panel">
      <div className="panel-header">
        <h2 className="panel-title">Difficulty Breakdown</h2>
        <span className="panel-meta">{total} total solved</span>
      </div>

      <div className="difficulty-list">
        {levels.map((level) => {
          const percent = total > 0 ? Math.round((level.count / total) * 100) : 0
          return (
            <div className="difficulty-row" key={level.label}>
              <div className="difficulty-label-row">
                <span className={`difficulty-name text-${level.className}`}>
                  {level.label}
                </span>
                <span className="difficulty-count">
                  {level.count} <span className="muted">({percent}%)</span>
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill fill-${level.className}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default DifficultyBreakdown
