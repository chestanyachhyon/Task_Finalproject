import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import api from '../api/client'
import toast from 'react-hot-toast'

const COLUMNS = [
  { id: 'TODO',        label: 'To Do',       color: 'bg-slate-200' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'bg-blue-200' },
  { id: 'IN_REVIEW',   label: 'In Review',   color: 'bg-amber-200' },
  { id: 'DONE',        label: 'Done',        color: 'bg-emerald-200' },
]

const PRIORITY_COLORS = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-blue-100 text-blue-700',
  HIGH: 'bg-amber-100 text-amber-700',
  URGENT: 'bg-red-100 text-red-700',
}

export default function KanbanBoard({ tasks, onChange, onOpenTask }) {
  const byStatus = COLUMNS.reduce((acc, c) => ({ ...acc, [c.id]: [] }), {})
  tasks.forEach(t => byStatus[t.status]?.push(t))

  async function onDragEnd(result) {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId &&
        destination.index === source.index) return
    const id = Number(draggableId)
    try {
      await api.patch(`/tasks/${id}/status`, {
        status: destination.droppableId,
        position: destination.index,
      })
      onChange?.()
    } catch (e) {
      toast.error('Failed to move task')
    }
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="grid grid-cols-4 gap-4">
        {COLUMNS.map(col => (
          <div key={col.id} className="bg-slate-100 rounded-lg p-3 min-h-[300px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-sm">{col.label}</h3>
              <span className={`badge ${col.color}`}>{byStatus[col.id].length}</span>
            </div>
            <Droppable droppableId={col.id}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2 min-h-[100px]">
                  {byStatus[col.id].map((t, idx) => (
                    <Draggable key={t.id} draggableId={String(t.id)} index={idx}>
                      {(p) => (
                        <div
                          ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}
                          onClick={() => onOpenTask?.(t)}
                          className="card cursor-pointer hover:shadow-md">
                          <div className="text-sm font-medium">{t.title}</div>
                          <div className="flex items-center justify-between mt-2 text-xs">
                            <span className={`badge ${PRIORITY_COLORS[t.priority]}`}>
                              {t.priority}
                            </span>
                            {t.assigneeName && (
                              <span className="text-slate-500">{t.assigneeName}</span>
                            )}
                          </div>
                          {t.dueDate && (
                            <div className="text-xs text-slate-500 mt-1">Due {t.dueDate}</div>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  )
}
