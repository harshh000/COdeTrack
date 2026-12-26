import { useState } from 'react'
import {
  DIFFICULTY_OPTIONS,
  PLATFORM_OPTIONS,
  TOPIC_OPTIONS,
} from '../utils/problemOptions'

function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getInitialFormState(initialProblem) {
  if (initialProblem) {
    return {
      title: initialProblem.title || '',
      difficulty: initialProblem.difficulty || 'Easy',
      topic: initialProblem.topic || 'Arrays',
      platform: initialProblem.platform || 'LeetCode',
      date: initialProblem.date || getTodayDateString(),
      url: initialProblem.url || '',
      notes: initialProblem.notes || '',
    }
  }

  return {
    title: '',
    difficulty: 'Easy',
    topic: 'Arrays',
    platform: 'LeetCode',
    date: getTodayDateString(),
    url: '',
    notes: '',
  }
}

function validateForm(values) {
  const errors = {}

  if (!values.title.trim()) {
    errors.title = 'Problem title is required.'
  }

  if (!DIFFICULTY_OPTIONS.includes(values.difficulty)) {
    errors.difficulty = 'Please select a valid difficulty.'
  }

  if (!values.topic.trim()) {
    errors.topic = 'Please select a topic.'
  }

  if (!PLATFORM_OPTIONS.includes(values.platform)) {
    errors.platform = 'Please select a valid platform.'
  }

  if (!values.date) {
    errors.date = 'Solved date is required.'
  } else if (values.date > getTodayDateString()) {
    errors.date = 'Solved date cannot be in the future.'
  }

  const trimmedUrl = values.url.trim()
  if (trimmedUrl) {
    try {
      const parsed = new URL(trimmedUrl)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.url = 'URL must start with http:// or https://'
      }
    } catch {
      errors.url = 'Please enter a valid URL (e.g. https://leetcode.com/...).'
    }
  }

  return errors
}

function ProblemForm({
  initialProblem = null,
  existingProblems = [],
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(initialProblem)
  const [formData, setFormData] = useState(() =>
    getInitialFormState(initialProblem),
  )
  const [errors, setErrors] = useState({})

  const typedTitle = formData.title.trim().toLowerCase()
  const isDuplicate =
    typedTitle !== '' &&
    existingProblems.some(
      (item) =>
        item.id !== initialProblem?.id &&
        item.title.toLowerCase() === typedTitle,
    )

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear the error for this field as soon as the user updates it.
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = validateForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    onSubmit({
      title: formData.title.trim(),
      difficulty: formData.difficulty,
      topic: formData.topic,
      platform: formData.platform,
      date: formData.date,
      url: formData.url.trim(),
      notes: formData.notes.trim(),
    })
  }

  return (
    <section className="panel problem-form-panel" aria-label="Problem form">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">
            {isEditing ? 'Edit Problem' : 'Add New Problem'}
          </h2>
          <p className="panel-subtitle">
            {isEditing
              ? 'Update the details of this solved problem.'
              : 'Log a solved DSA problem. It will be saved in your browser.'}
          </p>
        </div>
        <button
          type="button"
          className="ghost-btn"
          onClick={onCancel}
          aria-label="Close form"
        >
          Close
        </button>
      </div>

      <form className="problem-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field form-field-full">
            <label htmlFor="problem-title" className="form-label">
              Problem Title <span className="required-mark">*</span>
            </label>
            <input
              id="problem-title"
              name="title"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              type="text"
              className={`form-input ${errors.title ? 'input-error' : ''}`}
              placeholder="e.g. Two Sum"
              value={formData.title}
              onChange={handleChange}
            />
            {errors.title && (
              <p id="title-error" className="error-text">
                {errors.title}
              </p>
            )}
            {isDuplicate && (
              <p className="warning-text">
                You already logged this title. Save only if you solved it again.
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="problem-difficulty" className="form-label">
              Difficulty <span className="required-mark">*</span>
            </label>
            <select
              id="problem-difficulty"
              name="difficulty"
              className={`form-input ${errors.difficulty ? 'input-error' : ''}`}
              value={formData.difficulty}
              onChange={handleChange}
            >
              {DIFFICULTY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.difficulty && (
              <p className="error-text">{errors.difficulty}</p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="problem-topic" className="form-label">
              Topic <span className="required-mark">*</span>
            </label>
            <select
              id="problem-topic"
              name="topic"
              className={`form-input ${errors.topic ? 'input-error' : ''}`}
              value={formData.topic}
              onChange={handleChange}
            >
              {TOPIC_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.topic && <p className="error-text">{errors.topic}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="problem-platform" className="form-label">
              Platform <span className="required-mark">*</span>
            </label>
            <select
              id="problem-platform"
              name="platform"
              className={`form-input ${errors.platform ? 'input-error' : ''}`}
              value={formData.platform}
              onChange={handleChange}
            >
              {PLATFORM_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.platform && <p className="error-text">{errors.platform}</p>}
          </div>

          <div className="form-field">
            <label htmlFor="problem-date" className="form-label">
              Solved Date <span className="required-mark">*</span>
            </label>
            <input
              id="problem-date"
              name="date"
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
              type="date"
              max={getTodayDateString()}
              className={`form-input ${errors.date ? 'input-error' : ''}`}
              value={formData.date}
              onChange={handleChange}
            />
            {errors.date && (
              <p id="date-error" className="error-text">
                {errors.date}
              </p>
            )}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="problem-url" className="form-label">
              Problem URL <span className="optional-label">(optional)</span>
            </label>
            <input
              id="problem-url"
              name="url"
              aria-invalid={Boolean(errors.url)}
              aria-describedby={errors.url ? 'url-error' : undefined}
              type="url"
              className={`form-input ${errors.url ? 'input-error' : ''}`}
              placeholder="https://leetcode.com/problems/two-sum/"
              value={formData.url}
              onChange={handleChange}
            />
            {errors.url && (
              <p id="url-error" className="error-text">
                {errors.url}
              </p>
            )}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="problem-notes" className="form-label">
            Notes <span className="optional-label">(optional)</span>
          </label>
          <textarea
            id="problem-notes"
            name="notes"
            rows="3"
            className="form-input"
            placeholder="Approach, time complexity, mistakes..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>

        <div className="form-actions">
          <button type="button" className="ghost-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="primary-btn">
            {isEditing ? 'Save Changes' : 'Add Problem'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default ProblemForm
