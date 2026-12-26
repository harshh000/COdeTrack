import { useMemo } from 'react'
import Badges from '../components/Badges'
import StatCard from '../components/StatCard'
import ActivityHeatmap from '../components/ActivityHeatmap'
import {
  buildHeatmapData,
  buildMonthlyActivity,
  calculateStats,
  longestStreakAllTime,
} from '../utils/stats'

function Activity({ problems, onAddFirstProblem }) {
  const heatmapDays = useMemo(() => buildHeatmapData(problems), [problems])
  const stats = useMemo(
    () => calculateStats(problems, heatmapDays),
    [problems, heatmapDays],
  )
  const longestStreak = useMemo(
    () => longestStreakAllTime(problems),
    [problems],
  )
  const monthlySummaries = useMemo(
    () => buildMonthlyActivity(heatmapDays).reverse(), // newest month first
    [heatmapDays],
  )

  const maxMonthlySolved = useMemo(
    () => Math.max(...monthlySummaries.map((m) => m.solved), 0),
    [monthlySummaries],
  )

  return (
    <div className="dashboard-content">
      {/* Row 1: Activity KPI Summary */}
      <section className="stats-grid" aria-label="Activity summary statistics">
        <StatCard
          title="Total Solved"
          value={stats.totalSolved}
          subtitle="All problems you have saved"
          accent="primary"
        />
        <StatCard
          title="Active Days"
          value={stats.activeDays}
          subtitle="Days with at least 1 problem"
          accent="easy"
        />
        <StatCard
          title="Current Streak"
          value={`${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}`}
          subtitle="Consecutive days up to today or yesterday"
          accent="streak"
        />
        <StatCard
          title="Longest Streak"
          value={`${longestStreak} ${longestStreak === 1 ? 'day' : 'days'}`}
          subtitle="Best streak ever"
          accent="medium"
        />
      </section>

      {/* Row 2: Full 365-Day Heatmap (hover shows exact date + count) */}
      <ActivityHeatmap
        days={heatmapDays}
        activeDays={stats.activeDays}
        problems={problems}
      />

      <Badges problems={problems} />

      {/* Row 3: Monthly Activity Summaries */}
      <section className="panel" aria-label="Monthly activity summaries">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Monthly Activity Summary</h2>
            <p className="panel-subtitle">
              Problems solved and active days per month
            </p>
          </div>
          <span className="panel-meta">
            {monthlySummaries.length} months tracked
          </span>
        </div>

        {problems.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-state-title">No activity recorded yet</h3>
            <p className="empty-state-text">
              Start logging solved problems to see your daily heatmap and
              monthly summaries fill up automatically.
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
          <div className="monthly-summary-grid">
            {monthlySummaries.map((month) => {
              const widthPercent =
                maxMonthlySolved > 0
                  ? Math.round((month.solved / maxMonthlySolved) * 100)
                  : 0

              return (
                <article
                  key={month.key}
                  className={`month-summary-card ${month.solved === 0 ? 'month-summary-empty' : ''}`}
                >
                  <div className="month-summary-header">
                    <h3 className="month-summary-title">{month.label}</h3>
                    <span className="month-summary-count">
                      {month.solved} {month.solved === 1 ? 'problem' : 'problems'}
                    </span>
                  </div>
                  <p className="month-summary-meta">
                    {month.activeDays} active{' '}
                    {month.activeDays === 1 ? 'day' : 'days'}
                  </p>
                  <div className="progress-track">
                    <div
                      className="progress-fill fill-primary"
                      style={{ width: `${widthPercent}%` }}
                    />
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default Activity
