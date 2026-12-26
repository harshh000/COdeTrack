import { describe, expect, it } from 'vitest'
import { problemsToCsv, validateImportedProblems } from './storage'

const levels = ['Easy', 'Medium', 'Hard']
const good = {
  title: 'Two Sum',
  difficulty: 'Easy',
  topic: 'Arrays',
  platform: 'LeetCode',
  date: '2026-01-10',
}

describe('backup validation', () => {
  it('accepts a valid record', () => {
    expect(validateImportedProblems([good], levels).ok).toBe(true)
  })

  it('rejects impossible and future dates', () => {
    for (const date of ['2026-02-30', '2999-01-01']) {
      expect(validateImportedProblems([{ ...good, date }], levels).ok).toBe(false)
    }
  })

  it('rejects unsafe links', () => {
    const bad = { ...good, url: 'javascript:alert(1)' }
    expect(validateImportedProblems([bad], levels).ok).toBe(false)
  })
})

describe('CSV export', () => {
  it('escapes formulas', () => {
    expect(problemsToCsv([{ ...good, title: '=1+1' }])).toContain("'=1+1")
  })
})
