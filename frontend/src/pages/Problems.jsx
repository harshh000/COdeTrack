import { useEffect, useState } from 'react'
import ProblemForm from '../components/ProblemForm'
import { createProblemId, loadProblems, saveProblems } from '../services/storage'
import { formatDisplayDate } from '../utils/mockData'
import { DIFFICULTY_OPTIONS, TOPIC_OPTIONS } from '../utils/problemOptions'

function Problems() {
  const [problems, setProblems] = useState(() => loadProblems())
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProblem, setEditingProblem] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [topicFilter, setTopicFilter] = useState('All')

  // Save to localStorage whenever the problems list changes.
  useEffect(() => {
    saveProblems(problems)
  }, [problems])

  function handleOpenAddForm() {
    setEditingProblem(null)
    setIsFormOpen(true)
    setConfirmDeleteId(null)
  }

  function handleOpenEditForm(problem) {
    setEditingProblem(problem)
    setIsFormOpen(true)
    setConfirmDeleteId(null)
  }

  function handleCloseForm() {
    setIsFormOpen(false)
    setEditingProblem(null)
  }

  function handleSaveProblem(formValues) {
    if (editingProblem) {
      // Update existing problem in place
      setProblems((prev) =>
        prev.map((item) =>
          item.id === editingProblem.id ? { ...item, ...formValues } : item,
        ),
      )
    } else {
      // Add new problem to the top of the list
      const newProblem = {
        id: createProblemId(),
        ...formValues,
      }
      setProblems((prev) => [newProblem, ...prev])
    }

    handleCloseForm()
  }

  function handleDeleteProblem(problemId) {
    setProblems((prev) => prev.filter((item) => item.id !== problemId))
    setConfirmDeleteId(null)

    if (editingProblem?.id === problemId) {
      handleCloseForm()
    }
  }

  function handleClearFilters() {
    setSearchQuery('')
    setDifficultyFilter('All')
    setTopicFilter('All')
  }

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    difficultyFilter !== 'All' ||
    topicFilter !== 'All'

  const filteredProblems = problems
    .filter((problem) => {
      const matchesTitle = problem.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase())
      const matchesDifficulty =
        difficultyFilter === 'All' || problem.difficulty === difficultyFilter
      const matchesTopic = topicFilter === 'All' || problem.topic === topicFilter

      return matchesTitle && matchesDifficulty && matchesTopic
    })
    .sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="dashboard-content">
      {/* Top Toolbar */}
      <section className="panel problems-toolbar">
        <div className="toolbar-controls">
          <input
            type="search"
            className="form-input search-input"
            placeholder="Search by problem title..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            aria-label="Search problems by title"
          />

          <select
            className="form-input filter-select"
            value={difficultyFilter}
            onChange={(event) => setDifficultyFilter(event.target.value)}
            aria-label="Filter by difficulty"
          >
            <option value="All">All Difficulties</option>
            {DIFFICULTY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            className="form-input filter-select"
            value={topicFilter}
            onChange={(event) => setTopicFilter(event.target.value)}
            aria-label="Filter by topic"
          >
            <option value="All">All Topics</option>
            {TOPIC_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              className="ghost-btn"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>

        <button
          type="button"
          className="primary-btn toolbar-add-btn"
          onClick={handleOpenAddForm}
        >
          + Add Problem
        </button>
      </section>

      {/* Add / Edit Problem Form */}
      {isFormOpen && (
        <ProblemForm
          key={editingProblem?.id ?? 'new'}
          initialProblem={editingProblem}
          onSubmit={handleSaveProblem}
          onCancel={handleCloseForm}
        />
      )}

      {/* Saved Problems Table or Empty State */}
      <section className="panel table-panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Saved Problems</h2>
            <p className="panel-subtitle">
              Stored locally in your browser using localStorage
            </p>
          </div>
          <span className="panel-meta">
            Showing {filteredProblems.length} of {problems.length}
          </span>
        </div>

        {problems.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-state-title">No problems saved yet</h3>
            <p className="empty-state-text">
              Start tracking your DSA journey by logging your first solved
              problem.
            </p>
            <button
              type="button"
              className="primary-btn"
              onClick={handleOpenAddForm}
            >
              + Add Your First Problem
            </button>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="empty-state">
            <h3 className="empty-state-title">No matching problems</h3>
            <p className="empty-state-text">
              Try adjusting your search query or clearing your active filters.
            </p>
            <button
              type="button"
              className="ghost-btn"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="problems-table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Platform</th>
                  <th>Date Solved</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((problem) => (
                  <tr key={problem.id}>
                    <td className="problem-title-cell">
                      {problem.url ? (
                        <a
                          href={problem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="problem-link"
                        >
                          {problem.title} ↗
                        </a>
                      ) : (
                        problem.title
                      )}
                    </td>
                    <td>
                      <span className="topic-tag">{problem.topic}</span>
                    </td>
                    <td>
                      <span
                        className={`difficulty-badge badge-${problem.difficulty.toLowerCase()}`}
                      >
                        {problem.difficulty}
                      </span>
                    </td>
                    <td className="muted">{problem.platform}</td>
                    <td className="muted">{formatDisplayDate(problem.date)}</td>
                    <td className="actions-cell">
                      {confirmDeleteId === problem.id ? (
                        <div className="row-actions">
                          <button
                            type="button"
                            className="danger-btn"
                            onClick={() => handleDeleteProblem(problem.id)}
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            className="ghost-btn btn-sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="row-actions">
                          <button
                            type="button"
                            className="ghost-btn btn-sm"
                            onClick={() => handleOpenEditForm(problem)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="danger-ghost-btn"
                            onClick={() => setConfirmDeleteId(problem.id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default Problems
