export default function StatCard({ label, value, accent, icon }) {
  const valueColor = accent || 'text-app'
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-app-muted">{label}</div>
          <div className={`text-3xl font-bold mt-1.5 tabular-nums ${valueColor}`}>{value}</div>
        </div>
        {icon && (
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-accent"
            style={{ backgroundColor: 'color-mix(in srgb, var(--accent-hex) 15%, transparent)' }}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
