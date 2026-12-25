import { formatDisplayDate } from '../utils/mockData'

function RecentProblemsTable({ problems }) {
  return (
    <section className="panel table-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Recent Problems</h2>
          <p className="panel-subtitle">Latest solved LeetCode problems</p>
        </div>
        <span className="panel-meta">Showing {problems.length} recent</span>
      </div>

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
                <td className="problem-title-cell">{problem.title}</td>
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
    </section>
  )
}

export default RecentProblemsTable
