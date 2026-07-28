import { useEffect, useState } from 'react'
import api from '../api/client'
import toast from 'react-hot-toast'

export default function TaskModal({ task, projectId, onClose, onSaved }) {
  const isNew = !task?.id
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'MEDIUM',
    status: task?.status || 'TODO',
    dueDate: task?.dueDate || '',
    labels: task?.labels || '',
  })
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')

  useEffect(() => {
    if (!isNew) api.get(`/tasks/${task.id}/comments`).then(r => setComments(r.data))
  }, [task?.id])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function save(e) {
    e?.preventDefault()
    try {
      const payload = { ...form }
      if (!payload.dueDate) delete payload.dueDate
      if (!payload.labels) delete payload.labels
      if (isNew) {
        await api.post(`/projects/${projectId}/tasks`, payload)
        toast.success('Task created')
      } else {
        await api.put(`/tasks/${task.id}`, payload)
        toast.success('Task updated')
      }
      onSaved?.(); onClose?.()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Save failed')
    }
  }

  async function del() {
    if (!confirm('Delete this task?')) return
    await api.delete(`/tasks/${task.id}`)
    toast.success('Deleted'); onSaved?.(); onClose?.()
  }

  async function postComment() {
    if (!newComment.trim()) return
    const { data } = await api.post(`/tasks/${task.id}/comments`, { body: newComment })
    setComments(c => [...c, data]); setNewComment('')
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-auto">
        <div className="p-5 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">{isNew ? 'New Task' : `Task #${task.id}`}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800">✕</button>
        </div>

        <form onSubmit={save} className="p-5 space-y-3">
          <div>
            <label className="label">Title</label>
            <input className="input" data-testid="task-title-input" value={form.title}
                   onChange={e => set('title', e.target.value)} required />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows="4" value={form.description}
                      onChange={e => set('description', e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority}
                      onChange={e => set('priority', e.target.value)}>
                <option>LOW</option><option>MEDIUM</option>
                <option>HIGH</option><option>URGENT</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status}
                      onChange={e => set('status', e.target.value)}>
                <option>TODO</option><option>IN_PROGRESS</option>
                <option>IN_REVIEW</option><option>DONE</option>
              </select>
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input" value={form.dueDate || ''}
                     onChange={e => set('dueDate', e.target.value)} />
            </div>
            <div>
              <label className="label">Labels (csv)</label>
              <input className="input" value={form.labels}
                     onChange={e => set('labels', e.target.value)} placeholder="bug,frontend" />
            </div>
          </div>

          <div className="flex justify-between pt-3">
            {!isNew && <button type="button" onClick={del} className="btn-danger">Delete</button>}
            <div className="flex-1" />
            <button type="button" onClick={onClose} className="btn-secondary mr-2">Cancel</button>
            <button type="submit" className="btn-primary" data-testid="save-task-button">{isNew ? 'Create' : 'Save'}</button>
          </div>
        </form>

        {!isNew && (
          <div className="p-5 border-t">
            <h3 className="font-medium mb-2">Comments</h3>
            <div className="space-y-2 mb-3">
              {comments.map(c => (
                <div key={c.id} className="bg-slate-50 rounded p-2 text-sm">
                  <div className="font-medium">{c.authorName}
                    <span className="ml-2 text-xs text-slate-500">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-slate-700">{c.body}</div>
                </div>
              ))}
              {comments.length === 0 && <div className="text-sm text-slate-500">No comments yet.</div>}
            </div>
            <div className="flex gap-2">
              <input className="input" value={newComment}
                     onChange={e => setNewComment(e.target.value)}
                     placeholder="Add a comment…" />
              <button onClick={postComment} className="btn-primary">Post</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
