import { useState } from 'react'
import ProblemForm from '../components/ProblemForm'
import { formatDisplayDate } from '../utils/stats'
import {
  DIFFICULTY_OPTIONS,
  PLATFORM_OPTIONS,
  TOPIC_OPTIONS,
 } from '../utils/problemOptions'

const DIFFICULTY_RANK = { Easy: 1, Medium: 2, Hard: 3 }

const SORTERS = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  title: (a, b) => a.title.localeCompare(b.title),
  difficulty: (a, b) =>
    DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty],
}

const PAGE_SIZE = 10

function Problems({
  problems,
  onAddProblem,
  onUpdateProblem,
  onDeleteProblem,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProblem, setEditingProblem] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [topicFilter, setTopicFilter] = useState('All')
  const [platformFilter, setPlatformFilter] = useState('All')
  const [revisionOnly, setRevisionOnly] = useState(false)
  const [sortBy, setSortBy] = useState('newest')
  const [page, setPage] = useState(1)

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
      onUpdateProblem(editingProblem.id, formValues)
    } else {
      onAddProblem(formValues)
    }

    handleCloseForm()
  }

  function handleDeleteProblem(problemId) {
    onDeleteProblem(problemId)
    setConfirmDeleteId(null)

    if (editingProblem?.id === problemId) {
      handleCloseForm()
    }
  }

  function handleClearFilters() {
    setSearchQuery('')
    setDifficultyFilter('All')
    setTopicFilter('All')
    setPlatformFilter('All')
    setRevisionOnly(false)
    setPage(1)
  }

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    difficultyFilter !== 'All' ||
    topicFilter !== 'All' ||
    platformFilter !== 'All' ||
    revisionOnly

  const filteredProblems = problems
    .filter((problem) => {
      const matchesTitle = problem.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase())
      const matchesDifficulty =
        difficultyFilter === 'All' || problem.difficulty === difficultyFilter
      const matchesTopic = topicFilter === 'All' || problem.topic === topicFilter

      const matchesPlatform =
        platformFilter === 'All' || problem.platform === platformFilter

      return (
        matchesTitle &&
        matchesDifficulty &&
        matchesTopic &&
        matchesPlatform &&
        (!revisionOnly || problem.revision)
      )
    })
    .sort(SORTERS[sortBy])

  const pageCount = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageProblems = filteredProblems.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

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
            onChange={(event) => {
              setSearchQuery(event.target.value)
              setPage(1)
            }}
            aria-label="Search problems by title"
          />

          <select
            className="form-input filter-select"
            value={difficultyFilter}
            onChange={(event) => {
              setDifficultyFilter(event.target.value)
              setPage(1)
            }}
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
            onChange={(event) => {
              setTopicFilter(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by topic"
          >
            <option value="All">All Topics</option>
            {TOPIC_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            className="form-input filter-select"
            value={platformFilter}
            onChange={(event) => {
              setPlatformFilter(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by platform"
          >
            <option value="All">All Platforms</option>
            {PLATFORM_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            className="form-input filter-select"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value)
              setPage(1)
            }}
            aria-label="Sort problems"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A to Z</option>
            <option value="difficulty">Hardest first</option>
          </select>

          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={revisionOnly}
              onChange={(event) => {
                setRevisionOnly(event.target.checked)
                setPage(1)
              }}
            />
            To revise
          </label>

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
          existingProblems={problems}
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
                {pageProblems.map((problem) => (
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
                      {problem.notes && (
                        <details className="problem-notes">
                          <summary>Notes</summary>
                          <p>{problem.notes}</p>
                        </details>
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
                            aria-pressed={Boolean(problem.revision)}
                            onClick={() =>
                              onUpdateProblem(problem.id, {
                                revision: !problem.revision,
                              })
                            }
                          >
                            {problem.revision ? '★ Revise' : '☆ Revise'}
                          </button>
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

        {pageCount > 1 && (
          <nav className="pagination" aria-label="Problem pages">
            <button
              type="button"
              className="ghost-btn btn-sm"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            <span className="muted">
              Page {currentPage} of {pageCount}
            </span>
            <button
              type="button"
              className="ghost-btn btn-sm"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === pageCount}
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </div>
  )
}

export default Problems
