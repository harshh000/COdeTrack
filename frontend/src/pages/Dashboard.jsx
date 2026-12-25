import { useMemo } from 'react'
import StatCard from '../components/StatCard'
import DifficultyBreakdown from '../components/DifficultyBreakdown'
import ActivityHeatmap from '../components/ActivityHeatmap'
import RecentProblemsTable from '../components/RecentProblemsTable'
import { PROBLEMS, buildHeatmapData, calculateStats } from '../utils/mockData'

function Dashboard() {
  // Derive the 365-day heatmap, stats, and recent table from the SAME dataset.
  const heatmapDays = useMemo(() => buildHeatmapData(PROBLEMS), [])
  const stats = useMemo(() => calculateStats(PROBLEMS, heatmapDays), [heatmapDays])
  const recentProblems = useMemo(() => PROBLEMS.slice(0, 10), [])

  return (
    <div className="dashboard-content">
      {/* Row 1: Summary KPI Cards */}
      <section className="stats-grid" aria-label="Solving statistics">
        <StatCard
          title="Total Solved"
          value={stats.totalSolved}
          subtitle={`${stats.activeDays} active days this year`}
          accent="primary"
        />
        <StatCard
          title="Current Streak"
          value={`${stats.currentStreak} days`}
          subtitle="Consecutive days with solved problems"
          accent="streak"
        />
        <StatCard
          title="Easy Solved"
          value={stats.easy}
          subtitle={`${Math.round((stats.easy / stats.totalSolved) * 100)}% of total`}
          accent="easy"
        />
        <StatCard
          title="Medium / Hard"
          value={`${stats.medium} / ${stats.hard}`}
          subtitle="Core interview practice"
          accent="medium"
        />
      </section>

      {/* Row 2: 365-Day Activity Heatmap */}
      <ActivityHeatmap
        days={heatmapDays}
        activeDays={stats.activeDays}
        totalSolved={stats.totalSolved}
      />

      {/* Row 3: Difficulty Breakdown + Recent Problems */}
      <div className="lower-grid">
        <DifficultyBreakdown
          easy={stats.easy}
          medium={stats.medium}
          hard={stats.hard}
          total={stats.totalSolved}
        />
        <RecentProblemsTable problems={recentProblems} />
      </div>
    </div>
  )
}

export default Dashboard
