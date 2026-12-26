import { useMemo } from 'react'
import GoalProgress from '../components/GoalProgress'
import StatCard from '../components/StatCard'
import DifficultyBreakdown from '../components/DifficultyBreakdown'
import ActivityHeatmap from '../components/ActivityHeatmap'
import RecentProblemsTable from '../components/RecentProblemsTable'
import {
  buildHeatmapData,
  calculateStats,
  longestStreakAllTime,
} from '../utils/stats'

function Dashboard({ problems, onAddFirstProblem }) {
  // Derive the 365-day heatmap, stats, and latest 10 problems from live saved data.
  const heatmapDays = useMemo(() => buildHeatmapData(problems), [problems])
  const stats = useMemo(
    () => calculateStats(problems, heatmapDays),
    [problems, heatmapDays],
  )
  const recentProblems = useMemo(
    () => [...problems].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10),
    [problems],
  )

  const easyPercent =
    stats.totalSolved > 0
      ? Math.round((stats.easy / stats.totalSolved) * 100)
      : 0

  return (
    <div className="dashboard-content">
      {/* Row 1: Summary KPI Cards */}
      <section className="stats-grid" aria-label="Solving statistics">
        <StatCard
          title="Total Solved"
          value={stats.totalSolved}
          subtitle={`${stats.activeDays} active ${stats.activeDays === 1 ? 'day' : 'days'} this year`}
          accent="primary"
        />
        <StatCard
          title="Current Streak"
          value={`${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}`}
          subtitle={`Longest: ${longestStreakAllTime(problems)} days`}
          accent="streak"
        />
        <StatCard
          title="Easy Solved"
          value={stats.easy}
          subtitle={`${easyPercent}% of total`}
          accent="easy"
        />
        <StatCard
          title="Medium / Hard"
          value={`${stats.medium} / ${stats.hard}`}
          subtitle="Core interview practice"
          accent="medium"
        />
      </section>

      <GoalProgress problems={problems} />

      {/* Row 2: 365-Day Activity Heatmap */}
      <ActivityHeatmap
        days={heatmapDays}
        activeDays={stats.activeDays}
        problems={problems}
      />

      {/* Row 3: Difficulty Breakdown + Recent Problems */}
      <div className="lower-grid">
        <DifficultyBreakdown
          easy={stats.easy}
          medium={stats.medium}
          hard={stats.hard}
          total={stats.totalSolved}
        />
        <RecentProblemsTable
          problems={recentProblems}
          onAddFirstProblem={onAddFirstProblem}
        />
      </div>
    </div>
  )
}

export default Dashboard
