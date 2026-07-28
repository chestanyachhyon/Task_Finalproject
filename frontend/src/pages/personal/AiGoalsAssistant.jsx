import { useEffect, useRef, useState } from 'react'
import api from '../../api/client'
import toast from 'react-hot-toast'
import MiniBarChart from '../../components/MiniBarChart'

export default function AiGoalsAssistant() {
  const [plan, setPlan] = useState(null)
  const [mainGoal, setMainGoal] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! Set a main goal and I\'ll suggest short-term milestones. Ask me about habits, mood, or streaks anytime.' },
  ])
  const [input, setInput] = useState('')
  const [chatBusy, setChatBusy] = useState(false)
  const bottomRef = useRef(null)

  function load() {
    api.get('/personal/goals').then(r => {
      setPlan(r.data)
      if (r.data.mainGoal) setMainGoal(r.data.mainGoal)
    }).catch(() => {})
  }
  useEffect(load, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function saveGoal(e) {
    e.preventDefault()
    if (!mainGoal.trim()) return
    setBusy(true)
    try {
      const { data } = await api.post('/personal/goals/main', { mainGoal: mainGoal.trim() })
      setPlan(data)
      toast.success('AI suggested short-term goals!')
      setMessages(m => [...m, {
        role: 'assistant',
        text: `I've broken "${data.mainGoal}" into ${data.subGoals.length} milestones. Check the success chart below!`,
      }])
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    } finally { setBusy(false) }
  }

  async function toggleSub(id, completed) {
    try {
      const { data } = await api.patch('/personal/goals/sub', { subGoalId: id, completed })
      setPlan(data)
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed')
    }
  }

  async function sendChat(e) {
    e.preventDefault()
    if (!input.trim()) return
    const userMsg = input.trim()
    setInput('')
    setMessages(m => [...m, { role: 'user', text: userMsg }])
    setChatBusy(true)
    try {
      const { data } = await api.post('/personal/ai/chat', { message: userMsg })
      setMessages(m => [...m, { role: 'assistant', text: data.reply }])
    } catch (e) {
      toast.error(e.response?.data?.message || 'Chat failed')
    } finally { setChatBusy(false) }
  }

  const chartData = plan?.subGoals?.map((g, i) => ({
    label: `G${i + 1}`,
    value: g.completed ? 1 : 0,
  })) || []

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="font-semibold text-lg mb-1">Set your main goal</h2>
        <p className="text-sm text-slate-500 mb-4">AI will suggest short-term milestones and track success</p>
        <form onSubmit={saveGoal} className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="e.g. Learn web development in 3 months"
            value={mainGoal}
            onChange={e => setMainGoal(e.target.value)}
          />
          <button type="submit" disabled={busy} className="btn-primary shrink-0">
            {busy ? '…' : 'Generate plan'}
          </button>
        </form>
      </div>

      {plan?.subGoals?.length > 0 && (
        <>
          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Short-term goals</h3>
              <span className="badge bg-brand-100 text-brand-700">{plan.successPercent}% success</span>
            </div>
            <ul className="space-y-2">
              {plan.subGoals.map(g => (
                <li key={g.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={g.completed}
                    onChange={e => toggleSub(g.id, e.target.checked)}
                  />
                  <span className={g.completed ? 'line-through text-slate-400 text-sm' : 'text-sm'}>
                    {g.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <MiniBarChart
            title="Success chart — goal completion"
            data={[
              { label: 'Done', value: plan.subGoals.filter(g => g.completed).length },
              { label: 'Left', value: plan.subGoals.filter(g => !g.completed).length },
            ]}
            color="var(--accent-hex)"
          />
        </>
      )}

      <div className="card flex flex-col h-96">
        <h3 className="font-semibold mb-3">AI Chat Assistant</h3>
        <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[85%] p-3 rounded-xl text-sm ${
                m.role === 'user'
                  ? 'ml-auto bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-800'
              }`}
            >
              {m.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={sendChat} className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="Ask about goals, habits, mood…"
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          <button type="submit" disabled={chatBusy} className="btn-primary">Send</button>
        </form>
      </div>
    </div>
  )
}
