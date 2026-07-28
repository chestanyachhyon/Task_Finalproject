import { useEffect, useState } from 'react'
import api from '../../api/client'
import toast from 'react-hot-toast'
import MiniBarChart from '../../components/MiniBarChart'

const MOODS = [
  { id: 'HAPPY', emoji: '😀', label: 'Happy', color: 'bg-emerald-100 border-emerald-400 text-emerald-800' },
  { id: 'GOOD', emoji: '🙂', label: 'Good', color: 'bg-blue-100 border-blue-400 text-blue-800' },
  { id: 'NEUTRAL', emoji: '😐', label: 'Neutral', color: 'bg-slate-100 border-slate-400 text-slate-700' },
  { id: 'SAD', emoji: '😔', label: 'Sad', color: 'bg-amber-100 border-amber-400 text-amber-800' },
]

export default function MoodTracker() {
  const [mood, setMood] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/personal/mood/today'),
      api.get('/personal/analytics'),
    ])
      .then(([m, a]) => { setMood(m.data); setAnalytics(a.data) })
      .catch(e => toast.error(e.response?.data?.message || 'Could not load mood'))
      .finally(() => setLoading(false))
  }, [])

  async function selectMood(id) {
    try {
      const { data } = await api.post('/personal/mood/today', { mood: id })
      setMood(data)
      toast.success(`Mood logged: ${MOODS.find(m => m.id === id)?.label}`)
      const { data: a } = await api.get('/personal/analytics')
      setAnalytics(a)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  if (loading) return <div className="text-slate-500">Loading mood…</div>

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="font-semibold text-lg mb-1">Choose your mood</h2>
        <p className="text-sm text-slate-500 mb-4">Track daily mood to analyze productivity patterns</p>
        {mood?.moodStreak > 0 && (
          <p className="text-sm text-violet-600 font-medium mb-4">🔥 {mood.moodStreak}-day mood streak</p>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {MOODS.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => selectMood(m.id)}
              className={`p-4 rounded-xl border-2 text-center transition hover:scale-105 ${
                mood?.mood === m.id ? m.color + ' ring-2 ring-offset-2 ring-brand-400' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="text-3xl mb-1">{m.emoji}</div>
              <div className="text-sm font-medium">{m.label}</div>
            </button>
          ))}
        </div>
      </div>

      {analytics?.moodProductivity?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-4">Productivity vs mood</h3>
          <p className="text-xs text-slate-500 mb-4">Average habits completed per mood type</p>
          <MiniBarChart
            data={analytics.moodProductivity.map(m => ({
              label: m.mood.charAt(0) + m.mood.slice(1).toLowerCase(),
              value: m.avgHabits,
            }))}
            color="var(--accent-hex)"
          />
        </div>
      )}
    </div>
  )
}
