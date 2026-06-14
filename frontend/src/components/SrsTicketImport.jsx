import { useState } from 'react'
import api from '../api/client'
import toast from 'react-hot-toast'

const EXAMPLE = `REQ-001 [HIGH]: The system shall allow users to register with email and password.
REQ-002 [URGENT]: The system shall authenticate users via JWT (due: 2026-07-01).
FR-003: Users shall view a Kanban board for project tasks.
NFR-004 [LOW]: The application may support optional dark mode (optional).
- The system shall send notifications when a task is overdue.
3.1.1 Team members shall invite colleagues by email within 7 days.`

export default function SrsTicketImport({ projectId, onImported }) {
  const [content, setContent] = useState('')
  const [defaultDueDays, setDefaultDueDays] = useState(14)
  const [busy, setBusy] = useState(false)
  const [lastResult, setLastResult] = useState(null)

  async function importSrs(e) {
    e.preventDefault()
    if (!content.trim()) {
      toast.error('Paste or upload your SRS document first')
      return
    }
    setBusy(true)
    try {
      const { data } = await api.post(`/projects/${projectId}/tickets/import-srs`, {
        content,
        defaultDueDays: Number(defaultDueDays) || 0,
      })
      setLastResult(data)
      toast.success(`Created ${data.created} ticket(s) from SRS`)
      onImported?.()
    } catch (err) {
      toast.error(err.response?.data?.message || 'SRS import failed')
    } finally {
      setBusy(false)
    }
  }

  function onFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setContent(String(reader.result || ''))
    reader.readAsText(file)
  }

  return (
    <div className="card space-y-4 border-violet-200 bg-violet-50/30">
      <div>
        <h2 className="font-semibold text-lg">SRS → Automatic tickets</h2>
        <p className="text-sm text-slate-600 mt-1">
          Paste or upload your SRS document. Requirements become project tickets with priority
          from tags like <code className="text-xs bg-white px-1 rounded">[HIGH]</code>, keywords
          (shall/must/optional), and due dates. Team members are notified; overdue tickets trigger delay alerts.
        </p>
      </div>

      <form onSubmit={importSrs} className="space-y-3">
        <div>
          <label className="label">SRS document (text / markdown)</label>
          <textarea
            className="input font-mono text-sm min-h-[160px]"
            placeholder={EXAMPLE}
            value={content}
            onChange={e => setContent(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="label">Default due (days)</label>
            <input
              type="number"
              min="0"
              className="input w-28"
              value={defaultDueDays}
              onChange={e => setDefaultDueDays(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Or upload file</label>
            <input type="file" accept=".txt,.md,.markdown" onChange={onFile} className="text-sm" />
          </div>
          <button type="button" className="btn-secondary text-sm" onClick={() => setContent(EXAMPLE)}>
            Load example
          </button>
          <button type="submit" disabled={busy} className="btn-primary ml-auto">
            {busy ? 'Importing…' : 'Create tickets from SRS'}
          </button>
        </div>
      </form>

      {lastResult && (
        <div className="bg-white rounded-lg border border-slate-200 p-3 text-sm space-y-2">
          <div className="font-medium text-emerald-700">
            {lastResult.created} ticket(s) created — notifications sent to the team
          </div>
          <ul className="max-h-40 overflow-y-auto space-y-1 text-slate-600">
            {lastResult.parsed?.map((p, i) => (
              <li key={i}>
                <span className="badge bg-slate-100 mr-1">{p.priority}</span>
                {p.requirementId && <span className="font-mono text-xs mr-1">{p.requirementId}</span>}
                {p.title}
                {p.dueDate && <span className="text-xs text-slate-400 ml-1">due {p.dueDate}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
