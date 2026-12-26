import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Problems from './pages/Problems'
import Activity from './pages/Activity'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import {
  clearProblems,
  createProblemId,
  isStoredDataCorrupt,
  loadProblems,
  saveProblems,
} from './services/storage'
import './styles/dashboard.css'

const PAGE_INFO = {
  Dashboard: {
    subtitle: 'Overview of your DSA solving progress and consistency.',
  },
  Problems: {
    subtitle: 'Manage and filter your solved DSA problems.',
  },
  Activity: {
    subtitle: 'Review your daily coding logs and streak history.',
  },
  Analytics: {
    subtitle: 'Analyze topic strengths and solving trends.',
  },
  Settings: {
    subtitle: 'Export, import, and manage your local COdeTrack data.',
  },
}

// Read the page name from the URL, for example #Analytics.
function getTabFromHash() {
  const name = window.location.hash.slice(1)
  return Object.hasOwn(PAGE_INFO, name) ? name : 'Dashboard'
}

function App() {
  const [activeTab, setActiveTab] = useState(getTabFromHash)

  useEffect(() => {
    const handleHashChange = () => setActiveTab(getTabFromHash())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  function openTab(name) {
    window.location.hash = name
  }
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Checked once on startup, before the first save runs.
  const [hadCorruptData] = useState(() => isStoredDataCorrupt())

  // Single shared source of truth loaded once from localStorage.
  const [problems, setProblems] = useState(() => loadProblems())

  // Persist changes to localStorage whenever problems state updates.
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    // Saving talks to the browser, so the result is only known inside the effect.
    // oxlint-disable-next-line react/set-state-in-effect
    setSaveFailed(!saveProblems(problems))
  }, [problems])

  // Sync automatically if localStorage is updated from another browser tab.
  useEffect(() => {
    function handleStorageChange(event) {
      if (event.key === 'codetrack_problems') {
        setProblems(loadProblems())
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  function handleAddProblem(formValues) {
    const newProblem = {
      id: createProblemId(),
      ...formValues,
    }
    setProblems((prev) => [newProblem, ...prev])
  }

  function handleUpdateProblem(problemId, formValues) {
    setProblems((prev) =>
      prev.map((item) =>
        item.id === problemId ? { ...item, ...formValues } : item,
      ),
    )
  }

  function handleDeleteProblem(problemId) {
    setProblems((prev) => prev.filter((item) => item.id !== problemId))
  }

  function handleReplaceProblems(importedProblems) {
    setProblems(importedProblems)
  }

  function handleResetAllData() {
    clearProblems()
    setProblems([])
  }

  const currentPage = PAGE_INFO[activeTab]

  useEffect(() => {
    document.title = `${activeTab} | COdeTrack`
  }, [activeTab])

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={openTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="main-area">
        <Header
          title={activeTab}
          subtitle={currentPage.subtitle}
          onOpenMenu={() => setIsSidebarOpen(true)}
        />

        <main className="main-content">
          {saveFailed && (
            <div className="feedback-banner feedback-error" role="alert">
              <span>
                Your latest change could not be saved. Browser storage may be
                full. Export a backup from Settings.
              </span>
            </div>
          )}

          {hadCorruptData && (
            <div className="feedback-banner feedback-error" role="alert">
              <span>
                Your saved data could not be read. It has not been discarded:
                look in browser localStorage for codetrack_problems or a key
                starting with codetrack_problems_backup_.
              </span>
            </div>
          )}

          {activeTab === 'Dashboard' ? (
            <Dashboard
              problems={problems}
              onAddFirstProblem={() => openTab('Problems')}
            />
          ) : activeTab === 'Problems' ? (
            <Problems
              problems={problems}
              onAddProblem={handleAddProblem}
              onUpdateProblem={handleUpdateProblem}
              onDeleteProblem={handleDeleteProblem}
            />
          ) : activeTab === 'Activity' ? (
            <Activity
              problems={problems}
              onAddFirstProblem={() => openTab('Problems')}
            />
          ) : activeTab === 'Analytics' ? (
            <Analytics
              problems={problems}
              onAddFirstProblem={() => openTab('Problems')}
            />
          ) : (
            <Settings
              problems={problems}
              onReplaceProblems={handleReplaceProblems}
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>
    </div>
  )
}

export default App
