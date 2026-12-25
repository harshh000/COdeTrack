const STORAGE_KEY = 'codetrack_problems'

// Read all saved problems from localStorage.
// Returns an empty array if nothing is saved yet or if stored JSON is invalid.
export function loadProblems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (error) {
    console.error('Failed to load problems from localStorage:', error)
    return []
  }
}

// Save the full problems array to localStorage as a JSON string.
export function saveProblems(problems) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(problems))
  } catch (error) {
    console.error('Failed to save problems to localStorage:', error)
  }
}

// Generate a simple unique ID for a new problem record.
export function createProblemId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `prob_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}
