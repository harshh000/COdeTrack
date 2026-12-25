import { formatDisplayDate } from '../utils/mockData'

function RecentProblemsTable({ problems, onAddFirstProblem }) {
  return (
    <section className="panel table-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Recent Problems</h2>
          <p className="panel-subtitle">Latest saved problems</p>
        </div>
        <span className="panel-meta">Showing {problems.length} recent</span>
      </div>

      {problems.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-state-title">No problems logged yet</h3>
          <p className="empty-state-text">
            Add your first solved problem to populate your stats, activity
            heatmap, and recent history.
          </p>
          {onAddFirstProblem && (
            <button
              type="button"
              className="primary-btn"
              onClick={onAddFirstProblem}
            >
              + Go to Problems
            </button>
          )}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="problems-table">
            <thead>
              <tr>
                <th>Problem</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Platform</th>
                <th>Date Solved</th>
              </tr>
            </thead>
            <tbody>
              {problems.map((problem) => (
                <tr key={problem.id}>
                  <td className="problem-title-cell">
                    {problem.url ? (
                      <a
                        href={problem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="problem-link"
                      >
                        {problem.title} ↗
                      </a>
                    ) : (
                      problem.title
                    )}
                  </td>
                  <td>
                    <span className="topic-tag">{problem.topic}</span>
                  </td>
                  <td>
                    <span
                      className={`difficulty-badge badge-${problem.difficulty.toLowerCase()}`}
                    >
                      {problem.difficulty}
                    </span>
                  </td>
                  <td className="muted">{problem.platform}</td>
                  <td className="muted">{formatDisplayDate(problem.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default RecentProblemsTable
