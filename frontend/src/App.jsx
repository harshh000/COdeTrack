import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Problems from './pages/Problems'
import PlaceholderPage from './pages/PlaceholderPage'
import './styles/dashboard.css'

const PAGE_INFO = {
  Dashboard: {
    subtitle: 'Overview of your DSA solving progress and consistency.',
  },
  Problems: {
    subtitle: 'Manage and filter your solved DSA problems.',
    description:
      'The Problems page will let you search, filter by topic or difficulty, and log new solved LeetCode problems.',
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
            <Dashboard />
          ) : activeTab === 'Problems' ? (
            <Problems />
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
