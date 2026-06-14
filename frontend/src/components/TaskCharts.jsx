const PROJECT_STATUS = [
  { key: 'TODO', label: 'To Do', color: '#94a3b8', bg: 'bg-slate-400' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: '#60a5fa', bg: 'bg-blue-400' },
  { key: 'IN_REVIEW', label: 'In Review', color: '#fbbf24', bg: 'bg-amber-400' },
  { key: 'DONE', label: 'Done', color: '#34d399', bg: 'bg-emerald-400' },
]

const PERSONAL_STATUS = [
  { key: 'PENDING', label: 'Pending', color: '#94a3b8', bg: 'bg-slate-400' },
  { key: 'DOING', label: 'Doing', color: '#60a5fa', bg: 'bg-blue-400' },
  { key: 'DONE', label: 'Done', color: '#34d399', bg: 'bg-emerald-400' },
  { key: 'ARCHIVED', label: 'Archived', color: '#a78bfa', bg: 'bg-violet-400' },
]

const PRIORITY = [
  { key: 'LOW', label: 'Low', color: '#94a3b8', bg: 'bg-slate-400' },
  { key: 'MEDIUM', label: 'Medium', color: '#60a5fa', bg: 'bg-blue-400' },
  { key: 'HIGH', label: 'High', color: '#fbbf24', bg: 'bg-amber-400' },
  { key: 'URGENT', label: 'Urgent', color: '#f87171', bg: 'bg-red-400' },
]

export function countByField(items, field, schema) {
  return schema.map(s => ({
    ...s,
    value: items.filter(i => i[field] === s.key).length,
  }))
}

export function projectStatusCounts(tasks) {
  return countByField(tasks, 'status', PROJECT_STATUS)
}

export function projectPriorityCounts(tasks) {
  return countByField(tasks, 'priority', PRIORITY)
}

export function personalStatusCounts(tasks) {
  return countByField(tasks, 'status', PERSONAL_STATUS)
}

function total(segments) {
  return segments.reduce((n, s) => n + s.value, 0)
}

function DonutChart({ segments, size = 140 }) {
  const t = total(segments) || 1
  const r = 52
  const stroke = 18
  const cx = 70
  const cy = 70
  const circumference = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 140 140" className="-rotate-90">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        {segments.filter(s => s.value > 0).map(seg => {
          const dash = (seg.value / t) * circumference
          const el = (
            <circle
              key={seg.key}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          )
          offset += dash
          return el
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-bold text-slate-800">
          {t > 0 ? Math.round((segments.find(s => s.key === 'DONE')?.value || 0) / t * 100) : 0}%
        </span>
        <span className="text-[10px] text-slate-500 uppercase tracking-wide">done</span>
      </div>
    </div>
  )
}

function BarChart({ segments }) {
  const t = total(segments) || 1
  return (
    <div className="space-y-2">
      {segments.map(seg => (
        <div key={seg.key}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-600">{seg.label}</span>
            <span className="font-medium text-slate-800">{seg.value}</span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${seg.bg}`}
              style={{ width: `${(seg.value / t) * 100}%`, backgroundColor: seg.color }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function TaskCharts({ title, segments, showPriority, prioritySegments }) {
  const t = total(segments)
  const done = segments.find(s => s.key === 'DONE')?.value || 0

  if (t === 0 && (!prioritySegments || total(prioritySegments) === 0)) {
    return (
      <div className="card">
        <h3 className="font-semibold mb-2">{title}</h3>
        <p className="text-sm text-slate-500">No tasks yet — add some to see the chart.</p>
      </div>
    )
  }

  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap justify-between items-start gap-2">
        <h3 className="font-semibold">{title}</h3>
        <div className="text-xs text-slate-500">
          {t} total · <span className="text-emerald-600 font-medium">{done} done</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
        <div className="flex justify-center">
          <DonutChart segments={segments} />
        </div>
        <BarChart segments={segments} />
      </div>

      <div className="flex flex-wrap gap-3 pt-1">
        {segments.map(seg => (
          <div key={seg.key} className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
            {seg.label}: {seg.value}
          </div>
        ))}
      </div>

      {showPriority && prioritySegments && total(prioritySegments) > 0 && (
        <div className="pt-3 border-t border-slate-100">
          <h4 className="text-sm font-medium text-slate-700 mb-3">By priority</h4>
          <BarChart segments={prioritySegments} />
        </div>
      )}
    </div>
  )
}
