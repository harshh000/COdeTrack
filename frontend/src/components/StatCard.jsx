function StatCard({ title, value, subtitle, accent = 'default' }) {
  return (
    <article className={`stat-card stat-card-${accent}`}>
      <p className="stat-title">{title}</p>
      <p className="stat-value">{value}</p>
      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </article>
  )
}

export default StatCard
