export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-start justify-between gap-3 sm:gap-4">
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-app tracking-tight">{title}</h1>
        {subtitle && <p className="text-app-muted mt-1 text-sm md:text-base">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 w-full sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{action}</div>}
    </div>
  )
}
