import { describe, expect, it } from 'vitest'
import { longestStreakAllTime, buildReport, calculateLongestStreak, calculateStats } from './stats'

const days = (...counts) => counts.map((count) => ({ count }))
const streak = (...counts) => calculateStats([], days(...counts)).currentStreak

describe('streaks', () => {
  it('keeps the streak when today is still empty', () => {
    expect(streak(1, 1, 1, 0)).toBe(3)
  })

  it('counts today', () => {
    expect(streak(1, 1, 1, 1)).toBe(4)
  })

  it('resets after a missed day', () => {
    expect(streak(1, 1, 0, 0)).toBe(0)
  })

  it('finds the longest run', () => {
    expect(calculateLongestStreak(days(1, 1, 0, 1, 1, 1))).toBe(3)
  })
})

describe('reports', () => {
  it('groups a Sunday with the Monday before it', () => {
    const solved = ['2026-12-21', '2026-12-27'].map((date) => ({ date, difficulty: 'Easy' }))
    expect(buildReport(solved, 'week')).toMatchObject([
      { key: '2026-12-21', solved: 2, activeDays: 2 },
    ])
  })
})

describe('all-time streak', () => {
  it('spans month ends and ignores repeats', () => {
    const solved = ['2025-01-31', '2025-02-01', '2025-02-01', '2025-02-05'].map((date) => ({ date }))
    expect(longestStreakAllTime(solved)).toBe(2)
  })
})
