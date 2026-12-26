// Base date set to today (YYYY-MM-DD) so the 365-day heatmap ends on a real date.
const TODAY = new Date('2026-12-25T00:00:00')

// Helper to format a Date object as 'YYYY-MM-DD' in local time.
export function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Helper to get a Date object shifted by `daysAgo` days before TODAY.
function getDateDaysAgo(daysAgo) {
  const date = new Date(TODAY)
  date.setDate(TODAY.getDate() - daysAgo)
  return date
}

// Realistic LeetCode problem bank grouped by topic for deterministic yearly data.
const PROBLEM_BANK = [
  // Arrays
  { title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy' },
  { title: 'Best Time to Buy and Sell Stock', topic: 'Arrays', difficulty: 'Easy' },
  { title: 'Contains Duplicate', topic: 'Arrays', difficulty: 'Easy' },
  { title: 'Product of Array Except Self', topic: 'Arrays', difficulty: 'Medium' },
  { title: 'Maximum Subarray', topic: 'Arrays', difficulty: 'Medium' },
  { title: '3Sum', topic: 'Arrays', difficulty: 'Medium' },
  { title: 'Trapping Rain Water', topic: 'Arrays', difficulty: 'Hard' },

  // Binary Search
  { title: 'Binary Search', topic: 'Binary Search', difficulty: 'Easy' },
  { title: 'Search Insert Position', topic: 'Binary Search', difficulty: 'Easy' },
  { title: 'Search in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium' },
  { title: 'Find Minimum in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium' },
  { title: 'Koko Eating Bananas', topic: 'Binary Search', difficulty: 'Medium' },
  { title: 'Median of Two Sorted Arrays', topic: 'Binary Search', difficulty: 'Hard' },

  // Strings
  { title: 'Valid Anagram', topic: 'Strings', difficulty: 'Easy' },
  { title: 'Valid Palindrome', topic: 'Strings', difficulty: 'Easy' },
  { title: 'Longest Substring Without Repeating Characters', topic: 'Strings', difficulty: 'Medium' },
  { title: 'Group Anagrams', topic: 'Strings', difficulty: 'Medium' },
  { title: 'Longest Palindromic Substring', topic: 'Strings', difficulty: 'Medium' },
  { title: 'Minimum Window Substring', topic: 'Strings', difficulty: 'Hard' },

  // Trees
  { title: 'Invert Binary Tree', topic: 'Trees', difficulty: 'Easy' },
  { title: 'Maximum Depth of Binary Tree', topic: 'Trees', difficulty: 'Easy' },
  { title: 'Same Tree', topic: 'Trees', difficulty: 'Easy' },
  { title: 'Binary Tree Level Order Traversal', topic: 'Trees', difficulty: 'Medium' },
  { title: 'Validate Binary Search Tree', topic: 'Trees', difficulty: 'Medium' },
  { title: 'Lowest Common Ancestor of a BST', topic: 'Trees', difficulty: 'Medium' },
  { title: 'Binary Tree Maximum Path Sum', topic: 'Trees', difficulty: 'Hard' },

  // Graphs
  { title: 'Flood Fill', topic: 'Graphs', difficulty: 'Easy' },
  { title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium' },
  { title: 'Clone Graph', topic: 'Graphs', difficulty: 'Medium' },
  { title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium' },
  { title: 'Rotting Oranges', topic: 'Graphs', difficulty: 'Medium' },
  { title: 'Word Ladder', topic: 'Graphs', difficulty: 'Hard' },

  // Dynamic Programming
  { title: 'Climbing Stairs', topic: 'Dynamic Programming', difficulty: 'Easy' },
  { title: 'House Robber', topic: 'Dynamic Programming', difficulty: 'Medium' },
  { title: 'Coin Change', topic: 'Dynamic Programming', difficulty: 'Medium' },
  { title: 'Longest Increasing Subsequence', topic: 'Dynamic Programming', difficulty: 'Medium' },
  { title: 'Unique Paths', topic: 'Dynamic Programming', difficulty: 'Medium' },
  { title: 'Edit Distance', topic: 'Dynamic Programming', difficulty: 'Medium' },
  { title: 'Regular Expression Matching', topic: 'Dynamic Programming', difficulty: 'Hard' },
]

// Manually curated recent problems (days 0..9) so there is a clear, active streak
// and realistic recent entries at the top of the Recent Problems table.
const RECENT_CURATED = [
  { daysAgo: 0, title: 'Coin Change', topic: 'Dynamic Programming', difficulty: 'Medium' },
  { daysAgo: 0, title: 'Two Sum', topic: 'Arrays', difficulty: 'Easy' },
  { daysAgo: 1, title: 'Number of Islands', topic: 'Graphs', difficulty: 'Medium' },
  { daysAgo: 2, title: 'Search in Rotated Sorted Array', topic: 'Binary Search', difficulty: 'Medium' },
  { daysAgo: 2, title: 'Valid Anagram', topic: 'Strings', difficulty: 'Easy' },
  { daysAgo: 3, title: 'Trapping Rain Water', topic: 'Arrays', difficulty: 'Hard' },
  { daysAgo: 4, title: 'Validate Binary Search Tree', topic: 'Trees', difficulty: 'Medium' },
  { daysAgo: 5, title: 'Longest Substring Without Repeating Characters', topic: 'Strings', difficulty: 'Medium' },
  { daysAgo: 6, title: 'Climbing Stairs', topic: 'Dynamic Programming', difficulty: 'Easy' },
  { daysAgo: 7, title: 'Course Schedule', topic: 'Graphs', difficulty: 'Medium' },
  { daysAgo: 8, title: 'Median of Two Sorted Arrays', topic: 'Binary Search', difficulty: 'Hard' },
  { daysAgo: 9, title: 'Binary Tree Level Order Traversal', topic: 'Trees', difficulty: 'Medium' },
]

// Deterministic helper: decides how many problems were solved on a past day (daysAgo >= 10)
// without Math.random(), so data stays consistent across page refreshes.
function getDeterministicCount(daysAgo) {
  const wave = (daysAgo * 17 + 13) % 10
  if (wave < 4) return 0
  if (wave < 7) return 1
  if (wave < 9) return 2
  return (daysAgo % 3 === 0) ? 4 : 3
}

// Build ONE single dataset of solved problems covering the last 365 days.
function buildProblemsDataset() {
  const problems = []
  let idCounter = 1

  // 1. Add the curated recent problems (days 0..9)
  for (const item of RECENT_CURATED) {
    problems.push({
      id: idCounter++,
      title: item.title,
      topic: item.topic,
      difficulty: item.difficulty,
      platform: 'LeetCode',
      status: 'Solved',
      date: formatDate(getDateDaysAgo(item.daysAgo)),
    })
  }

  // 2. Add deterministic historical solved problems for days 10..364
  for (let daysAgo = 10; daysAgo < 365; daysAgo++) {
    const count = getDeterministicCount(daysAgo)
    const dateStr = formatDate(getDateDaysAgo(daysAgo))

    for (let i = 0; i < count; i++) {
      const bankIndex = (daysAgo * 7 + i * 5) % PROBLEM_BANK.length
      const template = PROBLEM_BANK[bankIndex]

      problems.push({
        id: idCounter++,
        title: template.title,
        topic: template.topic,
        difficulty: template.difficulty,
        platform: 'LeetCode',
        status: 'Solved',
        date: dateStr,
      })
    }
  }

  return problems
}

// Single source of truth for all dashboard stats, heatmap, and recent table.
export const PROBLEMS = buildProblemsDataset()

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

// Calculate summary statistics directly from PROBLEMS and the 365-day heatmap.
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
