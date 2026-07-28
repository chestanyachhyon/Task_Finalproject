import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function ProjectChat({ projectId }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const lastFetchRef = useRef(null)

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function load(initial = false) {
    const params = initial ? {} : {}
    if (!initial && lastFetchRef.current) {
      params.since = lastFetchRef.current
    }
    return api.get(`/projects/${projectId}/chat`, { params })
      .then(r => {
        const incoming = r.data.messages || []
        if (initial) {
          setMessages(incoming)
          if (incoming.length > 0) {
            lastFetchRef.current = incoming[incoming.length - 1].createdAt
          }
        } else if (incoming.length > 0) {
          setMessages(prev => {
            const ids = new Set(prev.map(m => m.id))
            const merged = [...prev, ...incoming.filter(m => !ids.has(m.id))]
            lastFetchRef.current = merged[merged.length - 1].createdAt
            return merged
          })
        }
      })
      .catch(() => {})
  }

  useEffect(() => {
    lastFetchRef.current = null
    load(true).then(() => setTimeout(scrollToBottom, 100))
    const id = setInterval(() => load(false), 4000)
    return () => clearInterval(id)
  }, [projectId])

  useEffect(() => {
    scrollToBottom()
  }, [messages.length])

  async function send(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body) return
    setSending(true)
    try {
      const { data } = await api.post(`/projects/${projectId}/chat`, { body })
      setMessages(prev => [...prev, data])
      lastFetchRef.current = data.createdAt
      setText('')
      scrollToBottom()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="card flex flex-col h-[420px] p-0 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
        <h2 className="font-semibold">Team chat</h2>
        <p className="text-xs text-slate-500">Message your project members in real time.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
        {messages.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-8">No messages yet — say hello to the team.</p>
        )}
        {messages.map(m => {
          const mine = m.authorId === user?.id
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-lg px-3 py-2 ${
                mine ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-800'
              }`}>
                {!mine && (
                  <div className="text-[11px] font-medium opacity-80 mb-0.5">{m.authorName || 'Member'}</div>
                )}
                <div className="text-sm whitespace-pre-wrap break-words">{m.body}</div>
                <div className={`text-[10px] mt-1 ${mine ? 'text-brand-100' : 'text-slate-400'}`}>
                  {new Date(m.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="p-3 border-t border-slate-200 flex gap-2 bg-slate-50">
        <input
          className="input flex-1"
          data-testid="chat-input"
          placeholder="Message the team…"
          value={text}
          onChange={e => setText(e.target.value)}
          maxLength={4000}
        />
        <button type="submit" disabled={sending || !text.trim()} data-testid="chat-send" className="btn-primary shrink-0">
          {sending ? '…' : 'Send'}
        </button>
      </form>
    </div>
  )
}
