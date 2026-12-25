function Header({ title, subtitle, onOpenMenu }) {
  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
        <div>
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="header-badge">
        <span className="status-indicator" />
        <span>Practice Mode</span>
      </div>
    </header>
  )
}

export default Header
