// Helper to format a Date object as 'YYYY-MM-DD' in local time.
export function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Build the exact 365-day activity array (oldest -> newest) from any problems list.
export function buildHeatmapData(problems) {
  const countsByDate = {}

  for (const problem of problems) {
    if (problem.date) {
      countsByDate[problem.date] = (countsByDate[problem.date] || 0) + 1
    }
  }

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const days = []
  for (let daysAgo = 364; daysAgo >= 0; daysAgo--) {
    const dateObj = new Date(today)
    dateObj.setDate(today.getDate() - daysAgo)
    const dateStr = formatDate(dateObj)
    days.push({
      date: dateStr,
      count: countsByDate[dateStr] || 0,
      dayOfWeek: dateObj.getDay(), // 0 = Sun ... 6 = Sat
    })
  }

  return days
}

// Calculate summary statistics from the problem list and the 365-day heatmap.
export function calculateStats(problems, heatmapDays) {
  const totalSolved = problems.length
  const easy = problems.filter((p) => p.difficulty === 'Easy').length
  const medium = problems.filter((p) => p.difficulty === 'Medium').length
  const hard = problems.filter((p) => p.difficulty === 'Hard').length

  // Current streak: count consecutive active days walking backwards.
  // If nothing is solved yet today, start from yesterday: the day is not over.
  let currentStreak = 0
  let start = heatmapDays.length - 1
  if (heatmapDays[start]?.count === 0) {
    start -= 1
  }
  for (let i = start; i >= 0; i--) {
    if (heatmapDays[i].count > 0) {
      currentStreak++
    } else {
      break
    }
  }

  const activeDays = heatmapDays.filter((d) => d.count > 0).length

  return {
    totalSolved,
    easy,
    medium,
    hard,
    currentStreak,
    activeDays,
  }
}

// Format 'YYYY-MM-DD' into a readable date like 'Dec 25, 2026'.
export function formatDisplayDate(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

// Calculate the longest consecutive active-day streak across the 365-day heatmap.
export function calculateLongestStreak(heatmapDays) {
  let longest = 0
  let running = 0

  for (const day of heatmapDays) {
    if (day.count > 0) {
      running++
      if (running > longest) {
        longest = running
      }
    } else {
      running = 0
    }
  }

  return longest
}

// Group 365-day heatmap entries into ordered monthly summaries (oldest -> newest).
export function buildMonthlyActivity(heatmapDays) {
  const monthMap = new Map()

  for (const day of heatmapDays) {
    const key = day.date.slice(0, 7) // 'YYYY-MM'
    if (!monthMap.has(key)) {
      const year = key.slice(0, 4)
      const monthIndex = Number(key.slice(5, 7)) - 1
      monthMap.set(key, {
        key,
        shortLabel: SHORT_MONTHS[monthIndex],
        label: `${SHORT_MONTHS[monthIndex]} ${year}`,
        solved: 0,
        activeDays: 0,
      })
    }

    const entry = monthMap.get(key)
    entry.solved += day.count
    if (day.count > 0) {
      entry.activeDays += 1
    }
  }

  return Array.from(monthMap.values())
}

// Build sorted count + percentage distribution for any problem field (e.g. 'topic' or 'platform').
export function buildDistribution(problems, field) {
  const counts = {}

  for (const problem of problems) {
    const key = problem[field] || 'Other'
    counts[key] = (counts[key] || 0) + 1
  }

  const total = problems.length

  return Object.entries(counts)
    .map(([name, count]) => ({
      name,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

// Totals per week (starting Monday) or per month, newest first.
export function buildReport(problems, period) {
  const groups = new Map()

  for (const problem of problems) {
    let key = problem.date.slice(0, 7)
    if (period === 'week') {
      const date = new Date(`${problem.date}T00:00:00`)
      date.setDate(date.getDate() - ((date.getDay() + 6) % 7))
      key = formatDate(date)
    }

    if (!groups.has(key)) {
      groups.set(key, { key, solved: 0, days: new Set(), Easy: 0, Medium: 0, Hard: 0 })
    }
    const group = groups.get(key)
    group.solved += 1
    group.days.add(problem.date)
    group[problem.difficulty] += 1
  }

  return [...groups.values()]
    .map(({ days, ...group }) => ({ ...group, activeDays: days.size }))
    .sort((a, b) => b.key.localeCompare(a.key))
}

// Longest run of consecutive solving days across all saved problems.
export function longestStreakAllTime(problems) {
  const dates = [...new Set(problems.map((problem) => problem.date))].sort()
  let longest = 0
  let running = 0

  dates.forEach((date, index) => {
    const gap = index > 0 ? Date.parse(date) - Date.parse(dates[index - 1]) : 0
    running = gap === 86400000 ? running + 1 : 1
    longest = Math.max(longest, running)
  })

  return longest
}

export function getBadges(problems) {
  const total = problems.length
  const streak = longestStreakAllTime(problems)
  const hard = problems.filter((p) => p.difficulty === 'Hard').length
  const topics = new Set(problems.map((p) => p.topic)).size

  return [
    { name: 'First Solve', goal: 'Solve 1 problem', value: total, target: 1 },
    { name: 'Half Century', goal: 'Solve 50 problems', value: total, target: 50 },
    { name: 'Century', goal: 'Solve 100 problems', value: total, target: 100 },
    { name: 'Week Warrior', goal: '7 day streak', value: streak, target: 7 },
    { name: 'Monthly Master', goal: '30 day streak', value: streak, target: 30 },
    { name: 'Hard Hitter', goal: 'Solve 10 Hard problems', value: hard, target: 10 },
    { name: 'Explorer', goal: 'Cover 8 topics', value: topics, target: 8 },
  ].map((badge) => ({ ...badge, earned: badge.value >= badge.target }))
}
