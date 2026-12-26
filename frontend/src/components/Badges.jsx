import { getBadges } from '../utils/stats'

function Badges({ problems }) {
  const badges = getBadges(problems)

  return (
    <section className="panel" aria-label="Achievement badges">
      <div className="panel-header">
        <h2 className="panel-title">Achievement Badges</h2>
        <span className="panel-meta">
          {badges.filter((badge) => badge.earned).length} of {badges.length} earned
        </span>
      </div>
      <ul className="badge-grid">
        {badges.map((badge) => (
          <li
            key={badge.name}
            className={`badge-card ${badge.earned ? 'badge-earned' : ''}`}
          >
            <strong>
              {badge.earned ? '🏆' : '🔒'} {badge.name}
            </strong>
            <span className="muted">{badge.goal}</span>
            <span className="muted">
              {Math.min(badge.value, badge.target)} / {badge.target}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Badges
