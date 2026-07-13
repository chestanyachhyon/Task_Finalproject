import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import PageHeader from '../components/PageHeader'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const TYPE_STYLE = {
  PROJECT_TASK: 'bg-brand-100 text-brand-800 border-brand-200',
  PERSONAL_TASK: 'bg-violet-100 text-violet-800 border-violet-200',
}

export default function Calendar() {
  const today = new Date()
  const [view, setView] = useState({ year: today.getFullYear(), month: today.getMonth() + 1 })
  const [events, setEvents] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/calendar', { params: { year: view.year, month: view.month } })
      .then(r => setEvents(r.data.events || []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [view.year, view.month])

  function prevMonth() {
    setView(v => {
      const d = new Date(v.year, v.month - 2, 1)
      return { year: d.getFullYear(), month: d.getMonth() + 1 }
    })
  }

  function nextMonth() {
    setView(v => {
      const d = new Date(v.year, v.month, 1)
      return { year: d.getFullYear(), month: d.getMonth() + 1 }
    })
  }

  function goToday() {
    const n = new Date()
    setView({ year: n.getFullYear(), month: n.getMonth() + 1 })
    setSelectedDate(n.toISOString().slice(0, 10))
  }

  const monthLabel = new Date(view.year, view.month - 1, 1)
    .toLocaleString(undefined, { month: 'long', year: 'numeric' })

  const firstDay = new Date(view.year, view.month - 1, 1)
  const daysInMonth = new Date(view.year, view.month, 0).getDate()
  const startPad = firstDay.getDay()
  const cells = []
  for (let i = 0; i < startPad; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const eventsByDate = events.reduce((acc, e) => {
    (acc[e.date] ||= []).push(e)
    return acc
  }, {})

  const selectedEvents = selectedDate ? (eventsByDate[selectedDate] || []) : []

  return (
    <div className="page-shell">
      <PageHeader
        title="Calendar"
        subtitle="Project and personal deadlines in one view"
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={prevMonth} className="btn-secondary px-3">←</button>
            <span className="font-semibold min-w-[10rem] text-center text-slate-900">{monthLabel}</span>
            <button type="button" onClick={nextMonth} className="btn-secondary px-3">→</button>
            <button type="button" onClick={goToday} className="btn-primary text-sm">Today</button>
          </div>
        }
      />

      <p className="text-sm text-slate-500 -mt-2">
        Personal tasks appear after you unlock with your PIN.
      </p>

      <div className="card p-0 overflow-hidden">
        <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200">
          {WEEKDAYS.map(d => (
            <div key={d} className="py-2 text-center text-xs font-medium text-slate-500">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 auto-rows-fr min-h-[420px]">
          {cells.map((day, idx) => {
            if (day == null) {
              return <div key={`pad-${idx}`} className="border-b border-r border-slate-100 bg-slate-50/50 min-h-[88px]" />
            }
            const dateStr = `${view.year}-${String(view.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const dayEvents = eventsByDate[dateStr] || []
            const isToday = dateStr === today.toISOString().slice(0, 10)
            const isSelected = dateStr === selectedDate
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDate(dateStr)}
                className={`border-b border-r border-slate-100 p-1.5 text-left min-h-[88px] hover:bg-brand-50/40 transition-colors ${
                  isSelected ? 'bg-brand-50 ring-1 ring-inset ring-brand-300' : ''
                }`}
              >
                <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-sm ${
                  isToday ? 'bg-brand-600 text-white font-semibold' : 'text-slate-700'
                }`}>
                  {day}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 3).map(ev => (
                    <div
                      key={`${ev.type}-${ev.id}`}
                      className={`text-[10px] leading-tight px-1 py-0.5 rounded truncate border ${
                        TYPE_STYLE[ev.type] || 'bg-slate-100'
                      }`}
                      title={ev.title}
                    >
                      {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[10px] text-slate-500 px-1">+{dayEvents.length - 3} more</div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {loading && <p className="text-sm text-slate-500">Loading deadlines…</p>}

      <div className="card">
        <h2 className="font-semibold mb-3">
          {selectedDate
            ? `Deadlines on ${new Date(selectedDate + 'T12:00:00').toLocaleDateString()}`
            : 'Select a day to see deadlines'}
        </h2>
        {selectedDate && selectedEvents.length === 0 && (
          <p className="text-sm text-slate-500">No deadlines on this day.</p>
        )}
        <ul className="space-y-2">
          {selectedEvents.map(ev => (
            <li key={`${ev.type}-${ev.id}`} className="flex items-start justify-between gap-3 p-2 rounded-lg bg-slate-50">
              <div>
                <div className="font-medium">{ev.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {ev.type === 'PERSONAL_TASK'
                    ? 'Personal task'
                    : `${ev.projectKey} · ${ev.projectName}`}
                  {' · '}{ev.status.replace('_', ' ')}
                </div>
              </div>
              <Link to={ev.link} className="text-sm text-brand-600 hover:underline shrink-0">
                Open
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {!sessionStorage.getItem('th_personal_pin') && (
        <p className="text-xs text-slate-500">
          Tip: unlock <Link to="/personal" className="text-brand-600 hover:underline">Personal Tasks</Link> with your PIN to include personal deadlines on the calendar.
        </p>
      )}
    </div>
  )
}
