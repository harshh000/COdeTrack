import { useState } from 'react'
import { loadGoals, saveGoals } from '../services/storage'

function GoalSettings() {
  const [goals, setGoals] = useState(() => loadGoals())
  const [message, setMessage] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next = {
      daily: Number(form.get('daily')),
      weekly: Number(form.get('weekly')),
    }
    const saved = saveGoals(next)
    if (saved) setGoals(next)
    setMessage(saved ? 'Goals saved.' : 'Could not save goals.')
  }

  return (
    <section className="panel" aria-label="Practice goals">
      <div className="panel-header">
        <h2 className="panel-title">Practice Goals</h2>
      </div>
      <form className="settings-actions" onSubmit={handleSubmit}>
        {['daily', 'weekly'].map((name) => (
          <label key={name} className="checkbox-label">
            {name === 'daily' ? 'Problems per day' : 'Problems per week'}
            <input
              className="form-input goal-input"
              type="number"
              name={name}
              min="1"
              max="200"
              step="1"
              required
              defaultValue={goals[name]}
            />
          </label>
        ))}
        <button type="submit" className="primary-btn">
          Save Goals
        </button>
        <span role="status" className="muted">{message}</span>
      </form>
    </section>
  )
}

export default GoalSettings
