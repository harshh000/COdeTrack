export const STORAGE_KEY = 'codetrack_problems'

const BACKUP_KEY_PREFIX = 'codetrack_problems_backup_'

// A record must have these text fields, or pages that read them will crash.
export function isValidRecord(item) {
  return (
    Boolean(item) &&
    ['title', 'difficulty', 'topic', 'platform', 'date'].every(
      (field) => typeof item[field] === 'string',
    )
  )
}

// True when saved data is not a list, or contains a broken record.
export function isStoredDataCorrupt() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    try {
      const parsed = JSON.parse(raw)
      return !Array.isArray(parsed) || !parsed.every(isValidRecord)
    } catch {
      return true
    }
  } catch {
    return false
  }
}

// Read all saved problems from localStorage.
// Returns an empty array if nothing is saved yet or if stored JSON is invalid.
export function loadProblems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isValidRecord) : []
  } catch (error) {
    console.error('Failed to load problems from localStorage:', error)
    return []
  }
}

// Save the full problems array to localStorage as a JSON string.
export function saveProblems(problems) {
  try {
    // Never overwrite unreadable data without keeping a copy of it first.
    // If the copy fails, setItem throws and the original stays untouched.
    if (isStoredDataCorrupt()) {
      localStorage.setItem(
        `${BACKUP_KEY_PREFIX}${Date.now()}`,
        localStorage.getItem(STORAGE_KEY),
      )
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(problems))
    return true
  } catch (error) {
    console.error('Failed to save problems to localStorage:', error)
    return false
  }
}

// Generate a simple unique ID for a new problem record.
export function createProblemId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `prob_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

// Remove saved problems key from localStorage.
export function clearProblems() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear problems from localStorage:', error)
  }
}

// Estimate byte size of the saved problems entry in localStorage.
export function getStorageUsageBytes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || ''
    return new Blob([raw]).size
  } catch {
    return 0
  }
}

// Escape a single CSV cell value (handles commas, quotes, and newlines).
function escapeCsvCell(value) {
  let str = String(value ?? '')
  // Spreadsheet apps run cells that start with these characters as formulas.
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

// Convert problems array to a CSV string with standard headers.
export function problemsToCsv(problems) {
  const headers = ['title', 'difficulty', 'topic', 'platform', 'url', 'date', 'notes', 'revision']
  const rows = problems.map((problem) =>
    headers.map((header) => escapeCsvCell(problem[header])).join(','),
  )
  return [headers.join(','), ...rows].join('\n')
}

// Validate and normalize imported JSON backup data into clean problem records.
export function validateImportedProblems(data, validDifficulties) {
  if (!Array.isArray(data)) {
    return {
      ok: false,
      error: 'Invalid backup format: JSON root must be an array of problems.',
    }
  }

  const normalized = []
  const seenIds = new Set()

  for (let i = 0; i < data.length; i++) {
    const item = data[i]
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return {
        ok: false,
        error: `Invalid entry at index ${i}: expected a problem object.`,
      }
    }

    const title = typeof item.title === 'string' ? item.title.trim() : ''
    const difficulty =
      typeof item.difficulty === 'string' ? item.difficulty.trim() : ''
    const topic = typeof item.topic === 'string' ? item.topic.trim() : ''
    const platform =
      typeof item.platform === 'string' ? item.platform.trim() : ''
    const date = typeof item.date === 'string' ? item.date.trim() : ''
    const url = typeof item.url === 'string' ? item.url.trim() : ''

    if (!title) {
      return {
        ok: false,
        error: `Entry #${i + 1} is missing a valid problem title.`,
      }
    }

    if (!validDifficulties.includes(difficulty)) {
      return {
        ok: false,
        error: `Entry #${i + 1} ("${title}") has invalid difficulty "${difficulty}". Expected Easy, Medium, or Hard.`,
      }
    }

    if (!topic) {
      return {
        ok: false,
        error: `Entry #${i + 1} ("${title}") is missing a topic.`,
      }
    }

    if (!platform) {
      return {
        ok: false,
        error: `Entry #${i + 1} ("${title}") is missing a platform.`,
      }
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return {
        ok: false,
        error: `Entry #${i + 1} ("${title}") has invalid date "${date}". Expected YYYY-MM-DD.`,
      }
    }

    const [year, month, day] = date.split('-').map(Number)
    const parsedDate = new Date(year, month - 1, day)
    const isRealDate =
      parsedDate.getFullYear() === year &&
      parsedDate.getMonth() === month - 1 &&
      parsedDate.getDate() === day
    if (!isRealDate) {
      return {
        ok: false,
        error: `Entry #${i + 1} ("${title}") has non-existent calendar date "${date}".`,
      }
    }

    if (parsedDate > new Date()) {
      return {
        ok: false,
        error: `Entry #${i + 1} ("${title}") has a future date "${date}".`,
      }
    }

    if (url) {
      try {
        const parsed = new URL(url)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          return {
            ok: false,
            error: `Entry #${i + 1} ("${title}") has an invalid URL protocol.`,
          }
        }
      } catch {
        return {
          ok: false,
          error: `Entry #${i + 1} ("${title}") has an invalid URL.`,
        }
      }
    }

    // Preserve valid unique IDs or assign a fresh one to avoid duplicates.
    let id =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim()
        : createProblemId()
    if (seenIds.has(id)) {
      id = createProblemId()
    }
    seenIds.add(id)

    normalized.push({
      id,
      title,
      difficulty,
      topic,
      platform,
      date,
      url,
      notes: typeof item.notes === 'string' ? item.notes.trim() : '',
      revision: item.revision === true,
    })
  }

  return { ok: true, problems: normalized }
}

const GOALS_KEY = 'codetrack_goals'
export const DEFAULT_GOALS = { daily: 2, weekly: 10 }

export function loadGoals() {
  try {
    const saved = JSON.parse(localStorage.getItem(GOALS_KEY)) ?? {}
    const pick = (name) =>
      Number.isInteger(saved[name]) && saved[name] > 0
        ? saved[name]
        : DEFAULT_GOALS[name]
    return { daily: pick('daily'), weekly: pick('weekly') }
  } catch {
    return DEFAULT_GOALS
  }
}

export function saveGoals(goals) {
  try {
    localStorage.setItem(GOALS_KEY, JSON.stringify(goals))
    return true
  } catch {
    return false
  }
}
