import { useEffect, useState } from 'react'
import './App.css'

type Theme = 'pastel' | 'smoky-blue' | 'dark'

type Task = {
  id: number
  title: string
  time: string
  section: string
  done: boolean
  notes?: string
  repeat?: 'daily' | 'weekly' | 'selected'
  days?: number[]
}
const initialTasks: Task[] = [
  { id: 1, title: 'Wake up & make my bed', time: '06:00', section: 'Morning', done: true },
  { id: 2, title: 'Morning prayer & reflection', time: '06:15', section: 'Morning', done: false },
  { id: 3, title: 'Drink a glass of water', time: '06:30', section: 'Morning', done: false },
  { id: 4, title: 'Prepare breakfast', time: '07:00', section: 'Morning', done: false },
  { id: 5, title: 'Read & learn something new', time: '13:00', section: 'Afternoon', done: false },
  { id: 6, title: 'Afternoon walk', time: '16:30', section: 'Evening', done: false },
  { id: 7, title: 'Evening self-care', time: '19:00', section: 'Evening', done: false },
  { id: 8, title: 'Plan tomorrow', time: '21:00', section: 'Night', done: false },
]

const sections = [
  { name: 'Morning', icon: '🌅', subtitle: 'A beautiful start to your day' },
  { name: 'Afternoon', icon: '☀️', subtitle: 'Keep your momentum going' },
  { name: 'Evening', icon: '🌆', subtitle: 'Slow down and recharge' },
  { name: 'Night', icon: '🌙', subtitle: 'End your day peacefully' },
]

function getLocalDateKey() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
function loadTasksForToday(): Task[] {
  try {
    const today = getLocalDateKey()
    const saved = localStorage.getItem('daily-routine-tasks')

    if (!saved) {
      localStorage.setItem('daily-routine-current-date', today)
      return initialTasks.map(task => ({ ...task, done: false }))
    }

    const savedTasks = JSON.parse(saved) as Task[]
    const lastDate = localStorage.getItem('daily-routine-current-date')

    if (lastDate !== today) {
      let history: Record<string, { id: number; title: string }[]> = {}

      try {
        history = JSON.parse(
          localStorage.getItem('daily-routine-completion-history') || '{}'
        )
      } catch {
        history = {}
      }

      const completedYesterday = savedTasks
        .filter(task => task.done)
        .map(task => ({ id: task.id, title: task.title }))

      if (completedYesterday.length) {
        history[lastDate || 'before-daily-reset'] = completedYesterday
      }

      const historyDates = Object.keys(history).sort()
      while (historyDates.length > 90) {
        delete history[historyDates.shift()!]
      }

      localStorage.setItem('daily-routine-completion-history', JSON.stringify(history))

      const resetTasks = savedTasks.map(task => ({
        ...task,
        done: false,
        repeat: task.repeat || 'daily',
        days: task.days || [],
      }))

      localStorage.setItem('daily-routine-tasks', JSON.stringify(resetTasks))
      localStorage.setItem('daily-routine-current-date', today)
      return resetTasks
    }

    return savedTasks.map(task => ({
      ...task,
      repeat: task.repeat || 'daily',
      days: task.days || [],
    }))
  } catch {
    return initialTasks.map(task => ({ ...task, done: false }))
  }
}
function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasksForToday)
  const [newTask, setNewTask] = useState('')
const [newNotes, setNewNotes] = useState('')
  const [newTime, setNewTime] = useState('09:00')
  const [newSection, setNewSection] = useState('Morning')
  const [repeatType, setRepeatType] = useState<'daily' | 'weekly' | 'selected'>('daily')
  const [selectedDays, setSelectedDays] = useState<number[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('my-day-theme')
    return saved === 'pastel' || saved === 'dark' || saved === 'smoky-blue' ? saved : 'smoky-blue'
  })

  useEffect(() => {
    localStorage.setItem('my-day-theme', theme)
  }, [theme])
useEffect(() => {
  localStorage.setItem('daily-routine-tasks', JSON.stringify(tasks))
}, [tasks])
  const completed = tasks.filter(task => task.done).length
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

   function toggleTask(id: number) {
    const task = tasks.find(task => task.id === id)

    if (task && !task.done) {
      const audioContext = new AudioContext()
      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(1100, audioContext.currentTime)
      gain.gain.setValueAtTime(0.12, audioContext.currentTime)
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.12
      )

      oscillator.connect(gain)
      gain.connect(audioContext.destination)
      oscillator.start()
      oscillator.stop(audioContext.currentTime + 0.12)
      oscillator.onended = () => audioContext.close()
    }

    setTasks(current =>
      current.map(task =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    )
  }
  function openAddForm() {
    setEditingTaskId(null)
    setNewTask('')
    setNewNotes('')
    setNewTime('09:00')
    setNewSection('Morning')
    setRepeatType('daily')
    setSelectedDays([])
    setShowForm(true)
  }

  function editTask(task: Task) {
    setEditingTaskId(task.id)
    setNewTask(task.title)
    setNewNotes(task.notes || '')
    setNewTime(task.time)
    setNewSection(task.section)
    setRepeatType(task.repeat || 'daily')
    setSelectedDays(task.days || [])
    setShowForm(true)
  }

  function saveTask() {
    if (!newTask.trim()) return

    if (repeatType !== 'daily' && selectedDays.length === 0) {
      alert('Please select at least one day.')
      return
    }

    const repeatSettings = {
      repeat: repeatType,
      days: repeatType === 'daily' ? [] : selectedDays,
    }

    if (editingTaskId !== null) {
      setTasks(current =>
        current.map(task =>
          task.id === editingTaskId
            ? {
                ...task,
                title: newTask.trim(),
                time: newTime,
                section: newSection,
                notes: newNotes.trim(),
                ...repeatSettings,
              }
            : task
        )
      )
    } else {
      setTasks(current => [
        ...current,
        {
          id: Date.now(),
          title: newTask.trim(),
          time: newTime,
          section: newSection,
          done: false,
          notes: newNotes.trim(),
          ...repeatSettings,
        },
      ])
    }

    closeForm()
  }

  function deleteTask(id: number) {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    setTasks(current => current.filter(task => task.id !== id))

    if (editingTaskId === id) closeForm()
  }

  function closeForm() {
    setShowForm(false)
    setEditingTaskId(null)
    setNewTask('')
    setNewNotes('')
    setNewTime('09:00')
    setNewSection('Morning')
    setRepeatType('daily')
    setSelectedDays([])
  }

  return (
    <main className={`app theme-${theme}`}>
      <div className="background-stars">✦　·　✧　　　✦　·　✧</div>

      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">🌙</span>
          <span>My Day</span>
        </div>
        <span className="date-pill">📅 {today}</span>
        <label className="theme-setting">
          <span>Theme</span>
          <select value={theme} onChange={event => setTheme(event.target.value as Theme)}>
            <option value="pastel">Pastel</option>
            <option value="smoky-blue">Smoky Blue</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </header>

      <section className="welcome">
        <div className="welcome-text">
          <span className="eyebrow">A FRESH NEW DAY ✨</span>
          <h1>Make today<br />a little <span>magical.</span></h1>
          <p>Small steps, lovely habits, and a happier you.</p>
        </div>
        <div className="moon-art">
          <div className="moon">🌙</div>
          <span className="moon-star star-one">✦</span>
          <span className="moon-star star-two">✧</span>
          <span className="moon-star star-three">·</span>
          <span className="moon-cloud">☁️</span>
        </div>
      </section>

      <section className="progress-card">
        <div className="progress-heading">
          <div>
            <span className="eyebrow">YOUR DAILY PROGRESS</span>
            <h2>You're doing lovely! 💜</h2>
          </div>
          <div className="progress-number">{progress}%</div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-footer">
          <span>🌸 {completed} completed</span>
          <span>{tasks.length - completed} left to go</span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR LITTLE PLAN</span>
          <h2>Today's tasks</h2>
        </div>
        <button className="add-button" onClick={openAddForm}>
          ＋ Add task
        </button>
      </div>

      {showForm && (
        <section className="task-form">
          <h3>{editingTaskId !== null ? '✏️ Edit your task' : '✨ Add a lovely task'}</h3>
          <input
            value={newTask}
            onChange={event => setNewTask(event.target.value)}
            placeholder="What would you like to do?"
          />
          <textarea
            value={newNotes}
            onChange={event => setNewNotes(event.target.value)}
            placeholder="Add notes or details (optional)..."
            rows={3}
          />
          <div className="form-row">
            <label>
              Time
              <input
                type="time"
                value={newTime}
                onChange={event => setNewTime(event.target.value)}
              />
            </label>
            <label>
              Part of day
              <select
                value={newSection}
                onChange={event => setNewSection(event.target.value)}
              >
                {sections.map(section => (
                  <option key={section.name}>{section.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="repeat-settings">
            <label>Repeat task</label>
            <select
              value={repeatType}
              onChange={event =>
                setRepeatType(event.target.value as 'daily' | 'weekly' | 'selected')
              }
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="selected">Select days</option>
            </select>

            {repeatType !== 'daily' && (
              <div className="repeat-days">
                {[
                  'Sunday',
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                  'Saturday',
                ].map((day, index) => (
                  <label key={day}>
                    <input
                      type="checkbox"
                      checked={selectedDays.includes(index)}
                      onChange={event =>
                        setSelectedDays(current =>
                          event.target.checked
                            ? [...current, index]
                            : current.filter(value => value !== index)
                        )
                      }
                    />
                    {day}
                  </label>
                ))}
              </div>
            )}
          </div>
          <button className="save-button" onClick={saveTask}>
            {editingTaskId !== null ? 'Save changes 💜' : 'Save task 💜'}
          </button>
          <button className="cancel-button" onClick={closeForm}>
            Cancel
          </button>
        </section>
      )}

      <div className="task-sections">
        {sections.map(section => {
          const todayDay = new Date().getDay()

          const sectionTasks = tasks
            .filter(task => task.section === section.name)
            .filter(task => {
              if (!task.repeat || task.repeat === 'daily') return true
              return (task.days || []).includes(todayDay)
            })
            .sort((a, b) => a.time.localeCompare(b.time))

          if (!sectionTasks.length) return null

          return (
            <section className="task-section" key={section.name}>
              <div className="task-section-title">
                <div className="section-icon">{section.icon}</div>
                <div>
                  <h3>{section.name}</h3>
                  <p>{section.subtitle}</p>
                </div>
                <span className="task-count">
                  {sectionTasks.filter(task => task.done).length}/{sectionTasks.length}
                </span>
              </div>

              <div className="task-list">
                {sectionTasks.map(task => (
                  <div className={`task-item ${task.done ? 'completed' : ''}`} key={task.id}>
                    <button
                      className={`check-button ${task.done ? 'checked' : ''}`}
                      onClick={() => toggleTask(task.id)}
                      aria-label={task.done ? 'Mark as not completed' : 'Mark as completed'}
                    >
                      {task.done ? '✓' : ''}
                    </button>
                    <div className="task-details">
                      <span className="task-name">{task.title}</span>
                      {task.notes && <span className="task-notes">{task.notes}</span>}
                      <span className="task-time">◷ {task.time}</span>
                    </div>
                    {task.done && <span className="done-flower">🌸</span>}
                    <div className="task-actions">
                      <button
                        className="edit-task-button"
                        onClick={() => editTask(task)}
                        aria-label={`Edit ${task.title}`}
                        title="Edit task"
                      >
                        ✏️
                      </button>
                      <button
                        className="delete-task-button"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <footer className="footer">
        <span>Made with 💜 for your everyday magic</span>
        <span>One day at a time ✨</span>
      </footer>
    </main>
  )
}

export default App
