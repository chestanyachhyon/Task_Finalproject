import { useEffect, useState } from 'react'
import api from '../../api/client'
import StatCard from '../../components/StatCard'

export default function GamificationPanel() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/personal/gamification')
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-slate-500">Loading…</div>
  if (!data) return null

  const xpToNext = (data.level * 100) - data.xp
  const xpPct = Math.min(100, (data.xp % 100))

  return (
    <div className="space-y-6">
      <div className="card bg-gradient-to-br from-violet-600 to-brand-700 text-white">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <div className="text-violet-200 text-sm">Level {data.level}</div>
            <div className="text-4xl font-bold mt-1">{data.xp} XP</div>
            <div className="text-violet-200 text-sm mt-1">{data.achievementPoints} achievement points</div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">🔥 {data.dailyStreak}</div>
            <div className="text-violet-200 text-sm">day streak</div>
            <div className="text-xs text-violet-300 mt-1">Best: {data.longestStreak} days</div>
          </div>
        </div>
        <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all" style={{ width: `${xpPct}%` }} />
        </div>
        <p className="text-xs text-violet-200 mt-1">{xpToNext > 0 ? `${xpToNext} XP to next level` : 'Max level progress!'}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="XP" value={data.xp} />
        <StatCard label="Level" value={data.level} accent="text-violet-600" />
        <StatCard label="Badges" value={data.badges.filter(b => b.unlocked).length} accent="text-amber-600" />
        <StatCard label="Streak" value={`${data.dailyStreak}d`} accent="text-orange-600" />
      </div>

      <div className="card">
        <h3 className="font-semibold mb-4">Badges & achievements</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {data.badges.map(b => (
            <div
              key={b.id}
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                b.unlocked
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-slate-50 border-slate-200 opacity-60'
              }`}
            >
              <span className="text-2xl">{b.unlocked ? '🏆' : '🔒'}</span>
              <div>
                <div className="font-semibold text-sm">{b.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{b.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card bg-brand-50 border-brand-200">
        <h3 className="font-semibold text-brand-900">Example: Complete 100 Tasks</h3>
        <p className="text-sm text-slate-600 mt-1">
          Earn the <strong>Century Club</strong> badge by completing 100 personal or project tasks.
          Each task earns 10 XP toward your next level.
        </p>
      </div>
    </div>
  )
}
