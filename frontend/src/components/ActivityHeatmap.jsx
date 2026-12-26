import { useEffect, useRef, useState } from 'react'
import { formatDisplayDate } from '../utils/stats'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function getIntensityLevel(count) {
  if (count === 0) return 0
  if (count === 1) return 1
  if (count === 2) return 2
  if (count === 3) return 3
  return 4
}

// Group the 365 daily entries into week columns (Sun -> Sat) just like GitHub.
function groupIntoWeeks(days) {
  const weeks = []
  let currentWeek = []

  // Pad the first week with empty slots so the first date lands on its real weekday.
  const firstDayOfWeek = days[0]?.dayOfWeek ?? 0
  for (let i = 0; i < firstDayOfWeek; i++) {
    currentWeek.push(null)
  }

  for (const day of days) {
    currentWeek.push(day)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }

  // Pad the last week if it ends before Saturday.
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push(null)
    }
    weeks.push(currentWeek)
  }

  return weeks
}

function ActivityHeatmap({ days, activeDays, problems = [] }) {
  const [hoveredDay, setHoveredDay] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const selected = problems.filter((problem) => problem.date === selectedDate)

  const scrollRef = useRef(null)

  // Narrow screens scroll sideways, so start at the newest week.
  useEffect(() => {
    const box = scrollRef.current
    box.scrollLeft = box.scrollWidth
  }, [])

  const weeks = groupIntoWeeks(days)
  const yearSolved = days.reduce((sum, day) => sum + day.count, 0)

  // Determine month labels above the first week containing a new month.
  const monthLabels = weeks.map((week, weekIndex) => {
    const firstValidDay = week.find((d) => d !== null)
    if (!firstValidDay) return ''

    const month = Number(firstValidDay.date.slice(5, 7)) - 1
    if (weekIndex === 0) return MONTHS[month]

    const prevValidDay = weeks[weekIndex - 1].find((d) => d !== null)
    const prevMonth = prevValidDay ? Number(prevValidDay.date.slice(5, 7)) - 1 : -1

    return month !== prevMonth ? MONTHS[month] : ''
  })

  return (
    <section className="panel heatmap-panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Activity Heatmap (Last 365 Days)</h2>
          <p className="panel-subtitle">
            {yearSolved} {yearSolved === 1 ? 'problem' : 'problems'} solved across{' '}
            {activeDays} active {activeDays === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="heatmap-legend" aria-label="Activity level legend">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`heatmap-cell level-${level} legend-cell`}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="heatmap-scroll" ref={scrollRef}>
        <div className="heatmap-grid-wrapper">
          <div className="heatmap-months">
            <span className="day-label-spacer" />
            {monthLabels.map((label, index) => (
              <span key={index} className="month-label">
                {label}
              </span>
            ))}
          </div>

          <div className="heatmap-body">
            <div className="heatmap-day-labels" aria-hidden="true">
              <span></span>
              <span>Mon</span>
              <span></span>
              <span>Wed</span>
              <span></span>
              <span>Fri</span>
              <span></span>
            </div>

            <div className="heatmap-weeks">
              {weeks.map((week, weekIndex) => (
                <div className="heatmap-week" key={weekIndex}>
                  {week.map((day, dayIndex) => {
                    if (!day) {
                      return (
                        <span
                          key={`empty-${weekIndex}-${dayIndex}`}
                          className="heatmap-cell heatmap-empty"
                        />
                      )
                    }

                    const level = getIntensityLevel(day.count)
                    const label = `${day.count} ${day.count === 1 ? 'problem' : 'problems'} on ${formatDisplayDate(day.date)}`

                    return (
                      <button
                        key={day.date}
                        type="button"
                        className={`heatmap-cell level-${level}`}
                        title={label}
                        aria-label={label}
                        onClick={() => setSelectedDate(day.date)}
                        onMouseEnter={() => setHoveredDay(day)}
                        onFocus={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onBlur={() => setHoveredDay(null)}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="heatmap-status-bar">
        {hoveredDay ? (
          <span>
            <strong>{hoveredDay.count}</strong>{' '}
            {hoveredDay.count === 1 ? 'problem' : 'problems'} solved on{' '}
            <strong>{formatDisplayDate(hoveredDay.date)}</strong>
          </span>
        ) : (
          <span className="muted">
            Hover over or focus any square to see the exact date and problem count.
          </span>
        )}
      </div>

      {selectedDate && (
        <div className="day-details">
          <strong>{formatDisplayDate(selectedDate)}</strong>
          {selected.length === 0 ? (
            <p className="muted">No problems on this day.</p>
          ) : (
            <ul>
              {selected.map((problem) => (
                <li key={problem.id}>
                  {problem.title} ({problem.difficulty}, {problem.topic})
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

export default ActivityHeatmap
