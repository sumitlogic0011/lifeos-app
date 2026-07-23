import { useState, useEffect } from 'react'

export default function App() {
  // Theme State
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('lifeos_theme') || 'dark'
  })

  // LocalStorage State Initialization
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('lifeos_tasks')
    return saved ? JSON.parse(saved) : []
  })

  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('lifeos_habits')
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Deep Work', streak: 0, completed: false },
      { id: 2, name: 'Workout', streak: 0, completed: false }
    ]
  })

  const [notes, setNotes] = useState(() => {
    return localStorage.getItem('lifeos_notes') || ''
  })

  // Inputs & UI State
  const [taskInput, setTaskInput] = useState('')
  const [habitInput, setHabitInput] = useState('')
  const [showAddHabit, setShowAddHabit] = useState(false)

  // Pomodoro Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isTimerRunning, setIsTimerRunning] = useState(false)

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('lifeos_theme', theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('lifeos_tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('lifeos_habits', JSON.stringify(habits))
  }, [habits])

  useEffect(() => {
    localStorage.setItem('lifeos_notes', notes)
  }, [notes])

  // Play Sound on Timer End
  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(587.33, ctx.currentTime) // D5 note
      osc.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    } catch (e) {
      console.log('Audio not supported')
    }
  }

  // Timer Effect
  useEffect(() => {
    let timer
    if (isTimerRunning && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000)
    } else if (timeLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false)
      playBeep()
      alert('⏰ Pomodoro session complete! Take a break.')
    }
    return () => clearInterval(timer)
  }, [isTimerRunning, timeLeft])

  // Helpers
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning)
  const resetTimer = () => {
    setIsTimerRunning(false)
    setTimeLeft(25 * 60)
  }

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }

  // Handlers
  const addTask = (e) => {
    e.preventDefault()
    if (!taskInput.trim()) return
    setTasks([...tasks, { id: Date.now(), text: taskInput, completed: false }])
    setTaskInput('')
  }

  const addHabit = (e) => {
    e.preventDefault()
    if (!habitInput.trim()) return
    setHabits([...habits, { id: Date.now(), name: habitInput, streak: 0, completed: false }])
    setHabitInput('')
    setShowAddHabit(false)
  }

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const deleteTask = (id, e) => {
    e.stopPropagation()
    setTasks(tasks.filter(t => t.id !== id))
  }

  const toggleHabit = (id) => {
    setHabits(habits.map(h => {
      if (h.id === id) {
        const nextState = !h.completed
        return {
          ...h,
          completed: nextState,
          streak: nextState ? h.streak + 1 : Math.max(0, h.streak - 1)
        }
      }
      return h
    }))
  }

  const deleteHabit = (id, e) => {
    e.stopPropagation()
    setHabits(habits.filter(h => h.id !== id))
  }

  const clearAllData = () => {
    if (window.confirm("Saara data reset karein?")) {
      localStorage.clear()
      setTasks([])
      setHabits([])
      setNotes('')
      resetTimer()
    }
  }

  // Calculations
  const completedCount = tasks.filter(t => t.completed).length
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0

  // Theme Object
  const isDark = theme === 'dark'
  const colors = {
    bg: isDark ? '#09090b' : '#fafafa',
    card: isDark ? '#18181b' : '#ffffff',
    border: isDark ? '#27272a' : '#e5e5e5',
    text: isDark ? '#f4f4f5' : '#171717',
    subText: isDark ? '#a1a1aa' : '#737373',
    accent: '#6366f1',
    inputBg: isDark ? '#18181b' : '#f4f4f5'
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: colors.bg,
      color: colors.text,
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '40px 20px',
      boxSizing: 'border-box',
      transition: 'background-color 0.3s, color 0.3s'
    }}>
      <div style={{ maxWidth: '580px', margin: '0 auto' }}>
        
        {/* Header Section */}
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '28px',
          paddingBottom: '20px',
          borderBottom: `1px solid ${colors.border}`
        }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '700', letterSpacing: '-0.5px', margin: 0 }}>
              LifeOS
            </h1>
            <p style={{ fontSize: '13px', color: colors.subText, marginTop: '4px', margin: 0 }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              onClick={toggleTheme}
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                color: colors.text,
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>

            <button
              onClick={clearAllData}
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                color: '#ef4444',
                padding: '6px 10px',
                borderRadius: '20px',
                fontSize: '11px',
                cursor: 'pointer'
              }}
            >
              Reset
            </button>
          </div>
        </header>

        {/* Progress Tracker Bar */}
        <section style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: colors.subText, marginBottom: '8px', fontWeight: '500' }}>
            <span>Daily Progress</span>
            <span>{progressPercent}% Done ({completedCount}/{tasks.length})</span>
          </div>
          <div style={{ height: '6px', background: colors.card, border: `1px solid ${colors.border}`, borderRadius: '10px', overflow: 'hidden' }}>
            <div style={{
              width: `${progressPercent}%`,
              height: '100%',
              background: colors.accent,
              transition: 'width 0.3s ease'
            }} />
          </div>
        </section>

        {/* Focus Pomodoro Timer Widget */}
        <section style={{
          background: isDark ? 'linear-gradient(135deg, #18181b 0%, #09090b 100%)' : '#ffffff',
          border: `1px solid ${colors.border}`,
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: isDark ? 'none' : '0 2px 8px rgba(0,0,0,0.04)'
        }}>
          <div>
            <span style={{ fontSize: '11px', color: colors.accent, fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase' }}>
              Focus Timer
            </span>
            <div style={{ fontSize: '32px', fontWeight: '700', fontFamily: 'monospace', letterSpacing: '-1px', marginTop: '2px' }}>
              {formatTime(timeLeft)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={toggleTimer}
              style={{
                background: isTimerRunning ? '#ef4444' : colors.accent,
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              {isTimerRunning ? 'Pause' : 'Start Focus'}
            </button>
            <button
              onClick={resetTimer}
              style={{
                background: colors.card,
                border: `1px solid ${colors.border}`,
                color: colors.subText,
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              ↺
            </button>
          </div>
        </section>

        {/* Habit Tracker Section */}
        <section style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h2 style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', color: colors.subText, margin: 0 }}>
              Habits Tracker
            </h2>
            <button 
              onClick={() => setShowAddHabit(!showAddHabit)}
              style={{ background: 'transparent', border: 'none', color: colors.accent, fontSize: '12px', cursor: 'pointer', fontWeight: '500' }}
            >
              {showAddHabit ? 'Cancel' : '+ Add Habit'}
            </button>
          </div>

          {showAddHabit && (
            <form onSubmit={addHabit} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input
                type="text"
                value={habitInput}
                onChange={(e) => setHabitInput(e.target.value)}
                placeholder="Habit name (e.g. Workout)..."
                style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', border: `1px solid ${colors.border}`, background: colors.inputBg, color: colors.text, fontSize: '13px', outline: 'none' }}
              />
              <button type="submit" style={{ padding: '10px 14px', borderRadius: '8px', background: colors.accent, color: '#fff', border: 'none', fontSize: '13px', cursor: 'pointer' }}>
                Save
              </button>
            </form>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
            {habits.map(habit => (
              <div
                key={habit.id}
                onClick={() => toggleHabit(habit.id)}
                style={{
                  background: habit.completed ? 'rgba(99, 102, 241, 0.12)' : colors.card,
                  border: habit.completed ? `1px solid ${colors.accent}` : `1px solid ${colors.border}`,
                  padding: '12px 14px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: habit.completed ? colors.text : colors.subText }}>
                    {habit.name}
                  </div>
                  <div style={{ fontSize: '11px', color: colors.subText, marginTop: '2px' }}>
                    🔥 {habit.streak} days
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    border: habit.completed ? 'none' : `2px solid ${colors.border}`,
                    background: habit.completed ? colors.accent : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10px',
                    color: '#fff'
                  }}>
                    {habit.completed && '✓'}
                  </div>
                  <button 
                    onClick={(e) => deleteHabit(habit.id, e)}
                    style={{ background: 'transparent', border: 'none', color: colors.subText, cursor: 'pointer', fontSize: '14px', padding: 0 }}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tasks Section */}
        <section style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', color: colors.subText, marginBottom: '14px' }}>
            Today's Focus
          </h2>

          <form onSubmit={addTask} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Add a new task..."
              style={{ flex: 1, padding: '12px 16px', borderRadius: '10px', border: `1px solid ${colors.border}`, background: colors.inputBg, color: colors.text, fontSize: '14px', outline: 'none' }}
            />
            <button type="submit" style={{ padding: '12px 20px', borderRadius: '10px', background: colors.accent, color: '#fff', border: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}>
              Add
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {tasks.length === 0 ? (
              <p style={{ fontSize: '13px', color: colors.subText, textAlign: 'center', margin: '16px 0' }}>No tasks yet.</p>
            ) : (
              tasks.map(task => (
                <div 
                  key={task.id} 
                  onClick={() => toggleTask(task.id)} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    background: colors.card,
                    border: `1px solid ${colors.border}`,
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '5px',
                      border: task.completed ? 'none' : `2px solid ${colors.border}`,
                      background: task.completed ? '#10b981' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      color: '#fff'
                    }}>
                      {task.completed && '✓'}
                    </div>
                    <span style={{ fontSize: '14px', color: task.completed ? colors.subText : colors.text, textDecoration: task.completed ? 'line-through' : 'none' }}>
                      {task.text}
                    </span>
                  </div>
                  <button onClick={(e) => deleteTask(task.id, e)} style={{ background: 'transparent', border: 'none', color: colors.subText, cursor: 'pointer', fontSize: '16px' }}>
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Quick Scratchpad / Notes */}
        <section>
          <h2 style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', color: colors.subText, marginBottom: '14px' }}>
            Quick Notes / Ideas
          </h2>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Jot down quick thoughts, links, or ideas here..."
            rows="4"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              border: `1px solid ${colors.border}`,
              background: colors.inputBg,
              color: colors.text,
              fontSize: '13px',
              outline: 'none',
              resize: 'vertical',
              boxSizing: 'border-box',
              fontFamily: 'inherit'
            }}
          />
        </section>

      </div>
    </div>
  )
}