import { useEffect, useState } from 'react'
import api from '../../api/client'
import toast from 'react-hot-toast'
import MiniBarChart from '../../components/MiniBarChart'
import StatCard from '../../components/StatCard'

const HABITS = [
  { key: 'waterDone', label: 'Drink Water', icon: '💧', color: 'bg-blue-500' },
  { key: 'exerciseDone', label: 'Exercise', icon: '🏃', color: 'bg-orange-500' },
  { key: 'readingDone', label: 'Reading', icon: '📚', color: 'bg-violet-500' },
  { key: 'meditationDone', label: 'Meditation', icon: '🧘', color: 'bg-emerald-500' },
]

export default function HabitTracker() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  function load() {
    setLoading(true)
    api.get('/personal/habits/today')
      .then(r => setData(r.data))
      .catch(e => toast.error(e.response?.data?.message || 'Could not load habits'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  async function toggle(key) {
    try {
      const { data: updated } = await api.patch('/personal/habits/today', { [key]: !data[key] })
      setData(updated)
      if (updated.completedCount === 4) toast.success('All habits done today! 🎉')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  if (loading) return <div className="text-slate-500">Loading habits…</div>
  if (!data) return null

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Daily streak" value={`${data.dailyStreak} days`} accent="text-violet-600" />
        <StatCard label="Completed today" value={`${data.completedCount}/4`} />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {HABITS.map(h => (
          <button
            key={h.key}
            type="button"
            onClick={() => toggle(h.key)}
            className="card text-left transition-all hover:shadow-md"
            style={data[h.key] ? {
              boxShadow: '0 0 0 2px var(--accent-hex)',
              backgroundColor: 'color-mix(in srgb, var(--accent-hex) 8%, var(--app-surface))',
            } : undefined}
          >
            <div className="flex items-center gap-4">
              <span className="text-3xl">{h.icon}</span>
              <div className="flex-1">
                <div className="font-semibold">{h.label}</div>
                <div className="text-xs text-app-muted mt-0.5">
                  {data[h.key] ? 'Done today ✓' : 'Tap to mark done'}
                </div>
              </div>
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  data[h.key] ? 'text-white' : ''
                }`}
                style={data[h.key]
                  ? { backgroundColor: 'var(--accent-hex)', borderColor: 'var(--accent-hex)' }
                  : { borderColor: 'var(--app-border)' }}
              >
                {data[h.key] && '✓'}
              </div>
            </div>
          </button>
        ))}
      </div>

      <MiniBarChart
        title="Today's progress"
        data={HABITS.map(h => ({ label: h.label.split(' ')[0], value: data[h.key] ? 1 : 0 }))}
        color="var(--accent-hex)"
      />
    </div>
  )
}
