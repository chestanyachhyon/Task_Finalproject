import { useEffect, useState } from 'react'
import api from '../api/client'
import toast from 'react-hot-toast'
import PageHeader from '../components/PageHeader'
import { useTheme } from '../context/ThemeContext'

const CATEGORY_COLORS = {
  WORK: 'bg-blue-100 text-blue-700',
  HOBBY: 'bg-pink-100 text-pink-700',
  HEALTH: 'bg-emerald-100 text-emerald-700',
  LEARNING: 'bg-amber-100 text-amber-700',
  OTHER: 'bg-slate-100 text-slate-700',
}

function categoryBadge(category, customColors) {
  const hex = customColors?.[category]
  if (hex) {
    return {
      className: 'badge',
      style: { backgroundColor: `${hex}22`, color: hex },
    }
  }
  return { className: `badge ${CATEGORY_COLORS[category]}` }
}

export default function PersonalTasks({ embedded }) {
  const { prefs } = useTheme()
  const customColors = prefs?.taskColors
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [form, setForm] = useState({
    title: '', notes: '', category: 'HOBBY',
    dueDate: '', recurrence: 'NONE', reminderAt: '',
  })

  function load() { api.get('/personal-tasks').then(r => setItems(r.data)) }
  useEffect(load, [])

  async function add(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    try {
      const payload = { ...form }
      if (!payload.dueDate) delete payload.dueDate
      if (!payload.reminderAt) delete payload.reminderAt
      else payload.reminderAt = new Date(payload.reminderAt).toISOString()
      await api.post('/personal-tasks', payload)
      toast.success('Added')
      setForm({ title: '', notes: '', category: 'HOBBY',
                dueDate: '', recurrence: 'NONE', reminderAt: '' })
      load()
    } catch (e) { toast.error(e.response?.data?.message || 'Failed') }
  }

  async function toggle(item) {
    const next = item.status === 'DONE' ? 'PENDING' : 'DONE'
    await api.put(`/personal-tasks/${item.id}`, { status: next })
    load()
  }
  async function remove(id) {
    if (!confirm('Delete this task?')) return
    await api.delete(`/personal-tasks/${id}`); load()
  }

  const visible = filter === 'ALL' ? items : items.filter(i => i.category === filter)

  return (
    <div className={embedded ? 'space-y-6' : 'page-shell'}>
      {!embedded && (
        <PageHeader
          title="Personal Tasks"
          subtitle="Private to-dos locked behind your PIN"
        />
      )}

      <form onSubmit={add} className="card grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="label">Title</label>
          <input className="input" value={form.title}
                 onChange={e => setForm({...form, title: e.target.value})} required />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category}
                  onChange={e => setForm({...form, category: e.target.value})}>
            <option>WORK</option><option>HOBBY</option><option>HEALTH</option>
            <option>LEARNING</option><option>OTHER</option>
          </select>
        </div>
        <div>
          <label className="label">Due date</label>
          <input type="date" className="input" value={form.dueDate}
                 onChange={e => setForm({...form, dueDate: e.target.value})}/>
        </div>
        <div>
          <label className="label">Remind at</label>
          <input type="datetime-local" className="input" value={form.reminderAt}
                 onChange={e => setForm({...form, reminderAt: e.target.value})}/>
        </div>
        <div>
          <label className="label">Recurring</label>
          <select className="input" value={form.recurrence}
                  onChange={e => setForm({...form, recurrence: e.target.value})}>
            <option>NONE</option><option>DAILY</option>
            <option>WEEKLY</option><option>MONTHLY</option>
          </select>
        </div>
        <div className="md:col-span-6">
          <label className="label">Notes (markdown ok)</label>
          <textarea className="input" rows="2" value={form.notes}
                    onChange={e => setForm({...form, notes: e.target.value})}/>
        </div>
        <div className="md:col-span-6 flex justify-end">
          <button className="btn-primary">Add</button>
        </div>
      </form>

      <div className="flex gap-2 flex-wrap">
        {['ALL','WORK','HOBBY','HEALTH','LEARNING','OTHER'].map(c => (
          <button key={c} onClick={() => setFilter(c)}
                  className={`badge ${filter === c ? 'bg-brand-600 text-white' : 'bg-slate-200'}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visible.map(item => {
          const badge = categoryBadge(item.category, customColors)
          return (
          <div key={item.id} className="card flex items-start gap-3">
            <input type="checkbox" className="mt-1.5 h-4 w-4"
                   checked={item.status === 'DONE'} onChange={() => toggle(item)} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className={item.status === 'DONE' ? 'line-through text-slate-400' : 'font-medium'}>
                  {item.title}
                </span>
                <span className={badge.className} style={badge.style}>{item.category}</span>
                {item.recurrence !== 'NONE' && (
                  <span className="badge bg-violet-100 text-violet-700">{item.recurrence}</span>
                )}
              </div>
              {item.notes && <div className="text-sm text-slate-600 mt-1">{item.notes}</div>}
              <div className="text-xs text-slate-400 mt-1 space-x-3">
                {item.dueDate && <span>Due: {item.dueDate}</span>}
                {item.reminderAt && <span>Remind: {new Date(item.reminderAt).toLocaleString()}</span>}
              </div>
            </div>
            <button onClick={() => remove(item.id)}
                    className="text-slate-400 hover:text-red-600">✕</button>
          </div>
        )})}
        {visible.length === 0 && <div className="text-slate-500">Nothing here yet.</div>}
      </div>
    </div>
  )
}
