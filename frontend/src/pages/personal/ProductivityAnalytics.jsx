import { useEffect, useState } from 'react'
import api from '../../api/client'
import MiniBarChart from '../../components/MiniBarChart'
import StatCard from '../../components/StatCard'

export default function ProductivityAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/personal/analytics')
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-slate-500">Loading analytics…</div>
  if (!data) return null

  return (
    <div className="space-y-6">
      <StatCard label="Completed tasks" value={data.completedTasks} />

      <div className="grid md:grid-cols-2 gap-4">
        <MiniBarChart title="Weekly progress" data={data.weeklyProgress} />
        <MiniBarChart title="Monthly progress" data={data.monthlyProgress} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <MiniBarChart title="Category distribution" data={data.categoryDistribution} />
        <MiniBarChart title="Time spent (minutes)" data={data.timeSpentWeekly} />
      </div>
    </div>
  )
}
