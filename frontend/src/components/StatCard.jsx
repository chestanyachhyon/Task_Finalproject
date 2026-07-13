export default function StatCard({ label, value, accent, icon }) {
  const valueColor = accent || 'text-slate-900'
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-slate-500">{label}</div>
          <div className={`text-3xl font-bold mt-1.5 tabular-nums ${valueColor}`}>{value}</div>
        </div>
        {icon && (
          <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}
