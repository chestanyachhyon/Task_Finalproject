function SectionNavItem({ section, active, onSelect }) {
  const isActive = active === section.id
  return (
    <button
      type="button"
      onClick={() => onSelect(section.id)}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition relative ${
        isActive
          ? 'bg-violet-500/15 text-white'
          : 'text-slate-300 hover:bg-white/5'
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-violet-500" aria-hidden />
      )}
      <span className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
        isActive ? 'bg-violet-500/25 text-violet-300' : 'bg-violet-950/80 text-violet-400/80'
      }`}>
        {section.icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className={`block text-sm font-semibold ${isActive ? 'text-white' : 'text-slate-200'}`}>
          {section.title}
        </span>
        <span className="block text-xs text-violet-300/60 mt-0.5">{section.subtitle}</span>
      </span>
      {isActive && (
        <svg className="w-4 h-4 text-violet-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  )
}

/** Dark, Settings-style clickable side navigation used across pages. */
export default function SectionNav({ sections, active, onSelect }) {
  return (
    <nav className="w-full lg:w-80 shrink-0 rounded-2xl bg-[#12101c] border border-violet-950/60 overflow-hidden shadow-xl shadow-violet-950/20">
      {sections.map((section, i) => (
        <div key={section.id}>
          <SectionNavItem section={section} active={active} onSelect={onSelect} />
          {i < sections.length - 1 && (
            <div className="mx-4 border-t border-violet-900/40" />
          )}
        </div>
      ))}
    </nav>
  )
}
