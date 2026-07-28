export default function MiniBarChart({ title, data, color }) {
  const max = Math.max(...data.map(d => d.value), 1)
  const barColor = color || 'var(--accent-hex)'
  const useClass = color && color.startsWith('bg-')

  return (
    <div className="card">
      {title && <h3 className="font-semibold text-sm mb-4 text-app-muted">{title}</h3>}
      <div className="flex items-end gap-2 h-32">
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-xs font-medium text-app-muted">{d.value}</span>
            <div
              className={`w-full rounded-t-md transition-all ${useClass ? color : ''}`}
              style={{
                height: `${(d.value / max) * 100}%`,
                minHeight: d.value > 0 ? '4px' : '2px',
                ...(!useClass ? { backgroundColor: barColor } : {}),
              }}
            />
            <span className="text-[10px] text-app-faint truncate w-full text-center">{d.label}</span>
          </div>
        ))}
      </div>
      {data.length === 0 && <p className="text-sm text-app-faint text-center py-6">No data yet</p>}
    </div>
  )
}
