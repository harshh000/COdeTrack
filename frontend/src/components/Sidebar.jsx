import { useEffect } from 'react'

const NAV_ITEMS = [
  { id: 'Dashboard', label: 'Dashboard' },
  { id: 'Problems', label: 'Problems' },
  { id: 'Activity', label: 'Activity' },
  { id: 'Analytics', label: 'Analytics' },
  { id: 'Settings', label: 'Settings' },
]

function Sidebar({ activeTab, onSelectTab, isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  function handleNavClick(tabId) {
    onSelectTab(tabId)
    onClose()
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">{'</>'}</div>
          <div>
            <h2 className="brand-name">COdeTrack</h2>
            <p className="brand-tagline">DSA Progress Tracker</p>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="nav-section-label">Workspace</p>
          <ul className="nav-list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="nav-dot" />
                    <span>{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <p className="footer-label">Data Source</p>
          <p className="footer-value">Browser localStorage</p>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
