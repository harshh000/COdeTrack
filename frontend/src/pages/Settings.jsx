import { useRef, useState } from 'react'
import {
  problemsToCsv,
  validateImportedProblems,
} from '../services/storage'
import { formatDate } from '../utils/stats'
import GoalSettings from '../components/GoalSettings'
import { DIFFICULTY_OPTIONS } from '../utils/problemOptions'

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(2)} KB`
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function Settings({ problems, onReplaceProblems, onResetAllData }) {
  const fileInputRef = useRef(null)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', message: string }
  const [pendingImport, setPendingImport] = useState(null) // { fileName, problems }
  const [isConfirmingReset, setIsConfirmingReset] = useState(false)

  // Approximate localStorage size matches the serialized JSON stored under codetrack_problems.
  const storageBytes = new Blob([JSON.stringify(problems)]).size

  function handleExportJson() {
    if (problems.length === 0) {
      setFeedback({
        type: 'error',
        message: 'There are no saved problems to export yet.',
      })
      return
    }

    const todayStamp = formatDate(new Date())
    const exportPayload = problems.map((problem) => ({
      id: problem.id,
      title: problem.title,
      difficulty: problem.difficulty,
      topic: problem.topic,
      platform: problem.platform,
      url: problem.url || '',
      date: problem.date,
      notes: problem.notes || '',
      revision: Boolean(problem.revision),
    }))

    triggerDownload(
      JSON.stringify(exportPayload, null, 2),
      `codetrack-backup-${todayStamp}.json`,
      'application/json',
    )

    setFeedback({
      type: 'success',
      message: `Exported ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'} as JSON.`,
    })
  }

  function handleExportCsv() {
    if (problems.length === 0) {
      setFeedback({
        type: 'error',
        message: 'There are no saved problems to export yet.',
      })
      return
    }

    const todayStamp = formatDate(new Date())
    const csv = problemsToCsv(problems)
    triggerDownload(
      csv,
      `codetrack-problems-${todayStamp}.csv`,
      'text/csv;charset=utf-8;',
    )

    setFeedback({
      type: 'success',
      message: `Exported ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'} as CSV.`,
    })
  }

  function handleFileSelect(event) {
    const file = event.target.files?.[0]
    if (!file) return

    setFeedback(null)
    setIsConfirmingReset(false)

    const reader = new FileReader()

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        const result = validateImportedProblems(parsed, DIFFICULTY_OPTIONS)

        if (!result.ok) {
          setPendingImport(null)
          setFeedback({ type: 'error', message: result.error })
          return
        }

        setPendingImport({
          fileName: file.name,
          problems: result.problems,
        })
      } catch {
        setPendingImport(null)
        setFeedback({
          type: 'error',
          message: 'Could not read JSON file. Make sure it is a valid JSON backup.',
        })
      } finally {
        // Reset input so selecting the same file again still triggers onChange.
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    }

    reader.onerror = () => {
      setPendingImport(null)
      setFeedback({
        type: 'error',
        message: 'Failed to read the selected file.',
      })
    }

    reader.readAsText(file)
  }

  function handleConfirmImport() {
    if (!pendingImport) return

    onReplaceProblems(pendingImport.problems)
    const count = pendingImport.problems.length
    setPendingImport(null)
    setFeedback({
      type: 'success',
      message: `Imported ${count} ${count === 1 ? 'problem' : 'problems'} from backup.`,
    })
  }

  function handleCancelImport() {
    setPendingImport(null)
  }

  function handleConfirmReset() {
    onResetAllData()
    setIsConfirmingReset(false)
    setPendingImport(null)
    setFeedback({
      type: 'success',
      message: 'All saved problem data has been deleted.',
    })
  }

  return (
    <div className="dashboard-content">
      {/* Status / Feedback Banner */}
      {feedback && (
        <div
          className={`feedback-banner feedback-${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            className="banner-dismiss-btn"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      <GoalSettings />

      {/* Section 1: Data Export */}
      <section className="panel" aria-label="Data export">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Export Data</h2>
            <p className="panel-subtitle">
              Download your saved problems including title, difficulty, topic,
              platform, URL, and solved date.
            </p>
          </div>
          <span className="panel-meta">{problems.length} saved</span>
        </div>

        <div className="settings-actions">
          <button
            type="button"
            className="primary-btn"
            onClick={handleExportJson}
            disabled={problems.length === 0}
          >
            Export JSON Backup
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={handleExportCsv}
            disabled={problems.length === 0}
          >
            Export CSV Spreadsheet
          </button>
        </div>
      </section>

      {/* Section 2: Data Import */}
      <section className="panel" aria-label="Data import">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Import Data</h2>
            <p className="panel-subtitle">
              Restore a previously exported COdeTrack JSON backup file. All
              records are validated before replacing existing data.
            </p>
          </div>
        </div>

        <div className="import-controls">
          <label htmlFor="import-json-input" className="ghost-btn file-upload-label">
            Choose JSON Backup File
          </label>
          <input
            ref={fileInputRef}
            id="import-json-input"
            type="file"
            accept=".json,application/json"
            className="sr-only-input"
            onChange={handleFileSelect}
          />
          <span className="muted import-hint">
            Expected format: JSON array of solved problem objects
          </span>
        </div>

        {pendingImport && (
          <div className="confirm-box" role="region" aria-label="Confirm import">
            <p className="confirm-box-title">
              Replace existing data with backup?
            </p>
            <p className="confirm-box-text">
              File <strong>{pendingImport.fileName}</strong> contains{' '}
              <strong>{pendingImport.problems.length}</strong> valid{' '}
              {pendingImport.problems.length === 1 ? 'problem' : 'problems'}.
              Confirming will replace your currently saved{' '}
              <strong>{problems.length}</strong>{' '}
              {problems.length === 1 ? 'problem' : 'problems'}.
            </p>
            <div className="settings-actions">
              <button
                type="button"
                className="primary-btn"
                onClick={handleConfirmImport}
              >
                Confirm Import &amp; Replace
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={handleCancelImport}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Section 3: Data Management */}
      <section className="panel danger-panel" aria-label="Data management">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Data Management</h2>
            <p className="panel-subtitle">
              View local storage usage or permanently reset your saved problems.
            </p>
          </div>
        </div>

        <div className="storage-stats-grid">
          <div className="storage-stat-box">
            <span className="storage-stat-label">Saved Problems</span>
            <span className="storage-stat-value">{problems.length}</span>
          </div>
          <div className="storage-stat-box">
            <span className="storage-stat-label">Approx. Storage Used</span>
            <span className="storage-stat-value">
              {formatBytes(storageBytes)}
            </span>
          </div>
          <div className="storage-stat-box">
            <span className="storage-stat-label">Storage Key</span>
            <span className="storage-stat-value storage-key-text">
              codetrack_problems
            </span>
          </div>
        </div>

        <div className="danger-zone-row">
          <div>
            <h3 className="danger-zone-title">Reset All Data</h3>
            <p className="danger-zone-text">
              Permanently deletes all problems from your browser&apos;s
              localStorage. Consider exporting a JSON backup first.
            </p>
          </div>

          {!isConfirmingReset && (
            <button
              type="button"
              className="danger-ghost-btn btn-md"
              onClick={() => {
                setIsConfirmingReset(true)
                setPendingImport(null)
              }}
              disabled={problems.length === 0}
            >
              Reset All Data
            </button>
          )}
        </div>

        {isConfirmingReset && (
          <div
            className="confirm-box confirm-box-danger"
            role="alertdialog"
            aria-label="Confirm delete all data"
          >
            <p className="confirm-box-title">
              Are you sure you want to delete all data?
            </p>
            <p className="confirm-box-text">
              This will permanently remove all{' '}
              <strong>{problems.length}</strong> saved{' '}
              {problems.length === 1 ? 'problem' : 'problems'}. This action
              cannot be undone.
            </p>
            <div className="settings-actions">
              <button
                type="button"
                className="danger-btn btn-md"
                onClick={handleConfirmReset}
              >
                Yes, Delete Everything
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setIsConfirmingReset(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default Settings
