import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Problems from './pages/Problems'
import Activity from './pages/Activity'
import Analytics from './pages/Analytics'
import PlaceholderPage from './pages/PlaceholderPage'
import { createProblemId, loadProblems, saveProblems } from './services/storage'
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
    description:
      'The Activity page will display a chronological timeline of your daily practice sessions and streaks.',
  },
  Analytics: {
    subtitle: 'Analyze topic strengths and solving trends.',
    description:
      'The Analytics page will show topic-wise breakdowns across Arrays, Binary Search, Strings, Trees, Graphs, and Dynamic Programming.',
  },
  Settings: {
    subtitle: 'Customize your COdeTrack workspace preferences.',
    description:
      'The Settings page will let you adjust daily goals, display preferences, and future account integrations.',
  },
}

function App() {
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Single shared source of truth loaded once from localStorage.
  const [problems, setProblems] = useState(() => loadProblems())

  // Persist changes to localStorage whenever problems state updates.
  useEffect(() => {
    saveProblems(problems)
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

  const currentPage = PAGE_INFO[activeTab]

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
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
          {activeTab === 'Dashboard' ? (
            <Dashboard
              problems={problems}
              onAddFirstProblem={() => setActiveTab('Problems')}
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
              onAddFirstProblem={() => setActiveTab('Problems')}
            />
          ) : activeTab === 'Analytics' ? (
            <Analytics
              problems={problems}
              onAddFirstProblem={() => setActiveTab('Problems')}
            />
          ) : (
            <PlaceholderPage
              title={activeTab}
              description={currentPage.description}
              onBackToDashboard={() => setActiveTab('Dashboard')}
            />
          )}
        </main>
      </div>
    </div>
  )
}

export default App
