import { useState } from 'react'
import { buildReport, formatDisplayDate } from '../utils/stats'

function formatPeriod(key, period) {
  if (period === 'week') return `Week of ${formatDisplayDate(key)}`
  return new Date(`${key}-01T00:00:00`).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

function ProgressReport({ problems }) {
  const [period, setPeriod] = useState('week')
  const rows = buildReport(problems, period).slice(0, 12)

  function handleDownload() {
    const lines = rows.map((row) =>
      [row.key, row.solved, row.activeDays, row.Easy, row.Medium, row.Hard].join(','),
    )
    const csv = ['period,solved,activeDays,easy,medium,hard', ...lines].join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    link.download = `codetrack-${period}-report.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <section className="panel" aria-label="Progress report">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Progress Report</h2>
          <p className="panel-subtitle">Latest 12 periods with solved problems</p>
        </div>
        <button type="button" className="ghost-btn" onClick={handleDownload}>
          Download CSV
        </button>
        <select
          className="form-input"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          aria-label="Report period"
        >
          <option value="week">Weekly</option>
          <option value="month">Monthly</option>
        </select>
      </div>

      <div className="table-scroll">
        <table className="problems-table">
          <thead>
            <tr>
              <th>Period</th>
              <th>Solved</th>
              <th>Active days</th>
              <th>Easy</th>
              <th>Medium</th>
              <th>Hard</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td>{formatPeriod(row.key, period)}</td>
                <td>{row.solved}</td>
                <td>{row.activeDays}</td>
                <td>{row.Easy}</td>
                <td>{row.Medium}</td>
                <td>{row.Hard}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ProgressReport
