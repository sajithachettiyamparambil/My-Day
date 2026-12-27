import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Category = {
  id: string
  name: string
  color: string
}

type Activity = {
  id: string
  categoryId: string
  name: string
}

type SavedChecks = Record<string, boolean>
type Theme = 'rose' | 'lavender' | 'sage' | 'beige' | 'blue' | 'night'

const themes: { id: Theme; name: string; icon: string }[] = [
  { id: 'rose', name: 'Rose', icon: '🌸' },
  { id: 'lavender', name: 'Lavender', icon: '💜' },
  { id: 'sage', name: 'Sage', icon: '🌿' },
  { id: 'beige', name: 'Beige', icon: '🤍' },
  { id: 'blue', name: 'Soft Blue', icon: '🩵' },
  { id: 'night', name: 'Night', icon: '🌙' },
]

const defaultCategories: Category[] = [
  { id: 'ibadah', name: 'Ibadah', color: '#d98b9d' },
  { id: 'health', name: 'Health & Fitness', color: '#83b9a4' },
  { id: 'home', name: 'Home & Household', color: '#d6ad79' },
  { id: 'learning', name: 'Learning & Study', color: '#9c91c9' },
  { id: 'personal', name: 'Personal Care', color: '#d49bbd' },
  { id: 'family', name: 'Family', color: '#8ba9cf' },
]

const defaultActivities: Activity[] = [
  { id: 'a1', categoryId: 'ibadah', name: 'Fajr prayer' },
  { id: 'a2', categoryId: 'ibadah', name: 'Dhuhr prayer' },
  { id: 'a3', categoryId: 'ibadah', name: 'Asr prayer' },
  { id: 'a4', categoryId: 'ibadah', name: 'Maghrib prayer' },
  { id: 'a5', categoryId: 'ibadah', name: 'Isha prayer' },
  { id: 'a6', categoryId: 'ibadah', name: 'Quran reading' },
  { id: 'a7', categoryId: 'health', name: 'Drink enough water' },
  { id: 'a8', categoryId: 'health', name: 'Exercise / walking' },
  { id: 'a9', categoryId: 'health', name: 'Healthy food' },
  { id: 'a10', categoryId: 'home', name: 'Kitchen cleaning' },
  { id: 'a11', categoryId: 'home', name: 'Home cleaning' },
  { id: 'a12', categoryId: 'learning', name: 'Study / learning' },
  { id: 'a13', categoryId: 'personal', name: 'Skincare' },
  { id: 'a14', categoryId: 'family', name: 'Family time' },
]

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function App() {
  const [today, setToday] = useState(() => new Date())

  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage('everyday-bloom-categories', defaultCategories)
  )
  const [activities, setActivities] = useState<Activity[]>(() =>
    readStorage('everyday-bloom-activities', defaultActivities)
  )
  const [checks, setChecks] = useState<SavedChecks>(() =>
    readStorage('everyday-bloom-checks', {})
  )
  const [periodDays, setPeriodDays] = useState<string[]>(() =>
    readStorage('everyday-bloom-periods', [])
  )
  const [theme, setTheme] = useState<Theme>(() =>
    readStorage('everyday-bloom-theme', 'rose')
  )
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [periodMode, setPeriodMode] = useState(false)

  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate())

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem('everyday-bloom-categories', JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem('everyday-bloom-activities', JSON.stringify(activities))
  }, [activities])

  useEffect(() => {
    localStorage.setItem('everyday-bloom-checks', JSON.stringify(checks))
  }, [checks])

  useEffect(() => {
    localStorage.setItem('everyday-bloom-periods', JSON.stringify(periodDays))
  }, [periodDays])

  useEffect(() => {
    localStorage.setItem('everyday-bloom-theme', JSON.stringify(theme))
  }, [theme])

  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthName = new Date(year, month).toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  })

  const monthDays = useMemo(
    () => Array.from({ length: daysInMonth }, (_, index) => index + 1),
    [daysInMonth]
  )

  const monthActivities = activities.filter(activity =>
    categories.some(category => category.id === activity.categoryId)
  )

  const totalPossible = monthActivities.reduce((total, activity) => {
    const category = categories.find(item => item.id === activity.categoryId)
    const eligibleDays = monthDays.filter(day => {
      const key = dateKey(year, month, day)
      return !(category?.id === 'ibadah' && periodDays.includes(key))
    })
    return total + eligibleDays.length
  }, 0)

  const completedCount = monthActivities.reduce((total, activity) => {
    return total + monthDays.filter(day =>
      checks[`${activity.id}_${dateKey(year, month, day)}`]
    ).length
  }, 0)

  const progress = totalPossible
    ? Math.round((completedCount / totalPossible) * 100)
    : 0

  function changeMonth(direction: number) {
    const next = new Date(year, month + direction, 1)
    setYear(next.getFullYear())
    setMonth(next.getMonth())
  }

  function toggleCheck(activity: Activity, day: number) {
    const keyDate = dateKey(year, month, day)
    if (keyDate !== todayKey) return

    const key = `${activity.id}_${keyDate}`
    setChecks(previous => ({
      ...previous,
      [key]: !previous[key],
    }))
  }

  function togglePeriod(day: number) {
    const key = dateKey(year, month, day)
    if (key !== todayKey) return

    setPeriodDays(previous =>
      previous.includes(key)
        ? previous.filter(item => item !== key)
        : [...previous, key]
    )
  }

  function addActivity(categoryId: string) {
    const name = window.prompt('Enter the activity name:')
    if (!name?.trim()) return

    setActivities(previous => [
      ...previous,
      { id: `activity-${Date.now()}`, categoryId, name: name.trim() },
    ])
  }

  function editActivity(activity: Activity) {
    const name = window.prompt('Edit activity name:', activity.name)
    if (!name?.trim()) return

    setActivities(previous =>
      previous.map(item =>
        item.id === activity.id ? { ...item, name: name.trim() } : item
      )
    )
  }

  function deleteActivity(activity: Activity) {
    if (!window.confirm(`Delete "${activity.name}"?`)) return

    setActivities(previous => previous.filter(item => item.id !== activity.id))

    setChecks(previous => {
      const updated = { ...previous }
      Object.keys(updated).forEach(key => {
        if (key.startsWith(`${activity.id}_`)) delete updated[key]
      })
      return updated
    })
  }

  function addCategory() {
    const name = window.prompt('Enter the new category name:')
    if (!name?.trim()) return

    setCategories(previous => [
      ...previous,
      { id: `category-${Date.now()}`, name: name.trim(), color: '#a99acb' },
    ])
  }

  function editCategory(category: Category) {
    const name = window.prompt('Edit category name:', category.name)
    if (!name?.trim()) return

    setCategories(previous =>
      previous.map(item =>
        item.id === category.id ? { ...item, name: name.trim() } : item
      )
    )
  }

  function deleteCategory(category: Category) {
    if (!window.confirm(`Delete "${category.name}" and all its activities?`)) return

    const removedIds = activities
      .filter(item => item.categoryId === category.id)
      .map(item => item.id)

    setCategories(previous => previous.filter(item => item.id !== category.id))
    setActivities(previous => previous.filter(item => item.categoryId !== category.id))

    setChecks(previous => {
      const updated = { ...previous }
      Object.keys(updated).forEach(key => {
        if (removedIds.some(id => key.startsWith(`${id}_`))) delete updated[key]
      })
      return updated
    })
  }

  return (
    <main className="app-shell" data-theme={theme}>
      <header className="app-header">
        <div className="brand">
          <span className="brand-flower">✿</span>
          <div>
            <p className="eyebrow">MY LITTLE HABIT JOURNAL</p>
            <h1>Everyday Bloom</h1>
            <p className="tagline">Little habits, beautiful growth.</p>
          </div>
        </div>

        <div className="theme-picker">
          <label htmlFor="theme-choice">Theme</label>
          <select
            id="theme-choice"
            value={theme}
            onChange={event => setTheme(event.target.value as Theme)}
          >
            {themes.map(item => (
              <option key={item.id} value={item.id}>
                {item.icon} {item.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <section className="summary-card">
        <div>
          <p className="summary-label">YOUR MONTHLY GROWTH</p>
          <h2>{progress}%</h2>
          <p className="summary-note">
            {completedCount} activities completed this month
          </p>
        </div>
        <div className="progress-circle"><span>✿</span></div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </section>

      <section className="tracker-section">
        <div className="month-heading">
          <div>
            <p className="eyebrow">YOUR ACTIVITY CALENDAR</p>
            <h2>{monthName}</h2>
          </div>
          <div className="month-buttons">
            <button className="nav-button" onClick={() => changeMonth(-1)}>‹</button>
            <button className="nav-button" onClick={() => changeMonth(1)}>›</button>
          </div>
        </div>

        <div className="period-tools">
          <button
            className={periodMode ? 'period-button active' : 'period-button'}
            onClick={() => setPeriodMode(!periodMode)}
            disabled={year !== today.getFullYear() || month !== today.getMonth()}
          >
            🔴 {periodMode ? 'Period marking ON' : 'Mark period today'}
          </button>
          <span className="period-help">
            {periodMode
              ? 'Tap an Ibadah cell to mark or unmark today.'
              : 'Only today can be changed. Other dates are view-only.'}
          </span>
        </div>

        <div className="table-scroll">
          <table className="tracker-table">
            <thead>
              <tr>
                <th className="activity-heading">ACTIVITIES</th>
                {monthDays.map(day => {
                  const key = dateKey(year, month, day)
                  const isPeriod = periodDays.includes(key)
                  const isToday = key === todayKey

                  return (
                    <th key={day}>
                      <span
                        className={`day-heading ${isPeriod ? 'period-day' : ''} ${isToday ? 'today-heading' : ''}`}
                        title={isToday ? 'Today' : 'View only'}
                      >
                        {day}
                        {isPeriod && <span className="period-dot" />}
                      </span>
                    </th>
                  )
                })}
              </tr>
            </thead>

            {categories.map(category => {
              const categoryActivities = monthActivities.filter(
                activity => activity.categoryId === category.id
              )

              return (
                <tbody key={category.id}>
                  <tr className="category-row">
                    <td colSpan={daysInMonth + 1}>
                      <div className="category-heading">
                        <span className="category-dot" style={{ backgroundColor: category.color }} />
                        <strong>{category.name}</strong>
                        <div className="category-actions">
                          <button onClick={() => addActivity(category.id)}>+ Activity</button>
                          <button onClick={() => editCategory(category)}>Edit</button>
                          <button onClick={() => deleteCategory(category)}>Delete</button>
                        </div>
                      </div>
                    </td>
                  </tr>

                  {categoryActivities.map(activity => (
                    <tr key={activity.id} className="activity-row">
                      <td className="activity-name">
                        <span>{activity.name}</span>
                        <div className="activity-actions">
                          <button onClick={() => editActivity(activity)}>✎</button>
                          <button onClick={() => deleteActivity(activity)}>×</button>
                        </div>
                      </td>

                      {monthDays.map(day => {
                        const key = dateKey(year, month, day)
                        const isToday = key === todayKey
                        const isPeriod = category.id === 'ibadah' && periodDays.includes(key)
                        const isDone = checks[`${activity.id}_${key}`]

                        return (
                          <td key={day}>
                            {isPeriod ? (
                              <button
                                className="period-mark"
                                disabled={!isToday || !periodMode}
                                onClick={() => togglePeriod(day)}
                                title="Period day"
                              >
                                ●
                              </button>
                            ) : (
                              <button
                                className={`check-cell ${isDone ? 'checked' : ''} ${!isToday ? 'locked' : ''}`}
                                disabled={!isToday}
                                onClick={() => {
                                  if (periodMode && category.id === 'ibadah') {
                                    togglePeriod(day)
                                  } else if (!periodMode) {
                                    toggleCheck(activity, day)
                                  }
                                }}
                                aria-label={`${activity.name}, day ${day}`}
                                title={isToday ? 'Today: tap to change' : 'View only'}
                              >
                                {isDone ? '✓' : ''}
                              </button>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}

                  {categoryActivities.length === 0 && (
                    <tr>
                      <td className="empty-category" colSpan={daysInMonth + 1}>
                        No activities yet. Add your first activity.
                      </td>
                    </tr>
                  )}
                </tbody>
              )
            })}
          </table>
        </div>

        <div className="legend">
          <span><i className="legend-check">✓</i> Completed</span>
          <span><i className="legend-period">●</i> Period (Ibadah)</span>
          <span>Only today's date is editable.</span>
        </div>

        <button className="add-category-button" onClick={addCategory}>
          + Add a new category
        </button>
      </section>

      <footer className="app-footer">
        <span>Made with care</span>
        <span>✿</span>
        <span>One little step at a time.</span>
      </footer>
    </main>
  )
}

export default App
