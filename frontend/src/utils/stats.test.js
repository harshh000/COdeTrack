import { describe, expect, it } from 'vitest'
import { calculateLongestStreak, calculateStats } from './stats'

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
