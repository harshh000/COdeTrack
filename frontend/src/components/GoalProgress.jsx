import { useState } from 'react'
import { loadGoals } from '../services/storage'
import { buildReport, formatDate } from '../utils/stats'

function GoalProgress({ problems }) {
  const goals = loadGoals()
  const [now] = useState(() => new Date())
  const today = formatDate(now)
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))

  const doneToday = problems.filter((problem) => problem.date === today).length
  const thisWeek = buildReport(problems, 'week').find(
    (row) => row.key === formatDate(monday),
  )

  const rows = [
    { label: 'Today', done: doneToday, goal: goals.daily },
    { label: 'This week', done: thisWeek?.solved ?? 0, goal: goals.weekly },
  ]

  return (
    <section className="panel" aria-label="Goal progress">
      <div className="panel-header">
        <h2 className="panel-title">Goals</h2>
        <span className="panel-meta">Change them in Settings</span>
      </div>
      {doneToday === 0 && (
        <p className="warning-text" role="status">
          Reminder: you have not logged a problem today.
        </p>
      )}
      <div className="difficulty-list">
        {rows.map((row) => (
          <div className="difficulty-row" key={row.label}>
            <div className="difficulty-label-row">
              <span>{row.label}</span>
              <span className="difficulty-count">
                {row.done} / {row.goal}
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill fill-easy"
                style={{ width: `${Math.min(100, (row.done / row.goal) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default GoalProgress
