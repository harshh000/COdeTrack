import { useMemo } from 'react'
import ProgressReport from '../components/ProgressReport'
import StatCard from '../components/StatCard'
import DifficultyBreakdown from '../components/DifficultyBreakdown'
import {
  buildDistribution,
  buildHeatmapData,
  buildMonthlyActivity,
  calculateStats,
} from '../utils/stats'

function DistributionPanel({ title, subtitle, items, barClass }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">{title}</h2>
          <p className="panel-subtitle">{subtitle}</p>
        </div>
        <span className="panel-meta">{items.length} categories</span>
      </div>

      {items.length === 0 ? (
        <p className="muted analytics-empty-note">
          No data yet. Add solved problems to see this breakdown.
        </p>
      ) : (
        <div className="difficulty-list">
          {items.map((item) => (
            <div className="difficulty-row" key={item.name}>
              <div className="difficulty-label-row">
                <span className="distribution-name">{item.name}</span>
                <span className="difficulty-count">
                  {item.count} <span className="muted">({item.percent}%)</span>
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${barClass}`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function Analytics({ problems, onAddFirstProblem }) {
  const heatmapDays = useMemo(() => buildHeatmapData(problems), [problems])
  const stats = useMemo(
    () => calculateStats(problems, heatmapDays),
    [problems, heatmapDays],
  )
  const topicDistribution = useMemo(
    () => buildDistribution(problems, 'topic'),
    [problems],
  )
  const platformDistribution = useMemo(
    () => buildDistribution(problems, 'platform'),
    [problems],
  )
  const monthlyActivity = useMemo(
    () => buildMonthlyActivity(heatmapDays),
    [heatmapDays],
  )

  const maxMonthlySolved = useMemo(
    () => Math.max(...monthlyActivity.map((m) => m.solved), 0),
    [monthlyActivity],
  )

  const topTopic = topicDistribution[0]
  const topPlatform = platformDistribution[0]

  return (
    <div className="dashboard-content">
      {/* Row 1: Analytics Summary Cards */}
      <section className="stats-grid" aria-label="Analytics overview">
        <StatCard
          title="Total Solved"
          value={stats.totalSolved}
          subtitle={`${stats.activeDays} active ${stats.activeDays === 1 ? 'day' : 'days'} this year`}
          accent="primary"
        />
        <StatCard
          title="Top Topic"
          value={topTopic ? topTopic.name : '—'}
          subtitle={
            topTopic
              ? `${topTopic.count} solved (${topTopic.percent}%)`
              : 'No problems yet'
          }
          accent="easy"
        />
        <StatCard
          title="Top Platform"
          value={topPlatform ? topPlatform.name : '—'}
          subtitle={
            topPlatform
              ? `${topPlatform.count} solved (${topPlatform.percent}%)`
              : 'No problems yet'
          }
          accent="medium"
        />
        <StatCard
          title="Current Streak"
          value={`${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}`}
          subtitle="Consecutive solving days"
          accent="streak"
        />
      </section>

      {problems.length === 0 ? (
        <section className="panel">
          <div className="empty-state">
            <h3 className="empty-state-title">No analytics data yet</h3>
            <p className="empty-state-text">
              Log your solved DSA problems to generate topic, platform,
              difficulty, and monthly solving charts.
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
        </section>
      ) : (
        <>
          {/* Row 2: Monthly Solving Activity CSS Bar Chart */}
          <section className="panel" aria-label="Monthly solving activity chart">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Monthly Solving Activity</h2>
                <p className="panel-subtitle">
                  Problems solved each month across the last 365 days
                </p>
              </div>
              <span className="panel-meta">
                Peak: {maxMonthlySolved}{' '}
                {maxMonthlySolved === 1 ? 'problem' : 'problems'}
              </span>
            </div>

            <div className="bar-chart-scroll">
              <div className="monthly-bar-chart">
                {monthlyActivity.map((month) => {
                  const heightPercent =
                    maxMonthlySolved > 0
                      ? Math.round((month.solved / maxMonthlySolved) * 100)
                      : 0

                  return (
                    <div
                      key={month.key}
                      className="bar-column"
                      title={`${month.label}: ${month.solved} solved`}
                    >
                      <span className="bar-value">
                        {month.solved > 0 ? month.solved : ''}
                      </span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="bar-label">{month.shortLabel}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>

          <ProgressReport problems={problems} />

          {/* Row 3: Difficulty + Topic + Platform Distributions */}
          <div className="analytics-grid">
            <DifficultyBreakdown
              easy={stats.easy}
              medium={stats.medium}
              hard={stats.hard}
              total={stats.totalSolved}
            />

            <DistributionPanel
              title="Topic Distribution"
              subtitle="Solved problems grouped by DSA topic"
              items={topicDistribution}
              barClass="fill-primary"
            />

            <DistributionPanel
              title="Platform Distribution"
              subtitle="Solved problems grouped by coding platform"
              items={platformDistribution}
              barClass="fill-streak"
            />
          </div>
        </>
      )}
    </div>
  )
}

export default Analytics
