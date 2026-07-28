function SectionNavItem({ section, active, onSelect, compact }) {
  const isActive = active === section.id

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => onSelect(section.id)}
        className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-left transition border ${
          isActive
            ? 'section-nav-accent text-white border-transparent'
            : 'text-app-muted border-app bg-app-surface'
        }`}
      >
        <span className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
          isActive ? 'section-nav-icon-active' : 'section-nav-icon-idle'
        }`}>
          {section.icon}
        </span>
        <span className="text-sm font-semibold whitespace-nowrap">{section.title}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(section.id)}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition relative ${
        isActive
          ? 'section-nav-accent text-white'
          : 'text-app-muted hover:bg-[var(--app-hover)]'
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r section-nav-accent-bar" aria-hidden />
      )}
      <span className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
        isActive ? 'section-nav-icon-active' : 'section-nav-icon-idle'
      }`}>
        {section.icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className={`block text-sm font-semibold ${isActive ? 'text-white' : 'text-app'}`}>
          {section.title}
        </span>
        <span className="block text-xs text-app-faint mt-0.5">{section.subtitle}</span>
      </span>
      {isActive && (
        <svg className="w-4 h-4 text-accent shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      )}
    </button>
  )
}

/** Settings-style side navigation — follows app light/dark theme */
export default function SectionNav({ sections, active, onSelect }) {
  return (
    <>
      <nav className="lg:hidden w-full -mx-1 px-1 overflow-x-auto pb-1 scrollbar-thin">
        <div className="flex gap-2 min-w-max">
          {sections.map(section => (
            <SectionNavItem
              key={section.id}
              section={section}
              active={active}
              onSelect={onSelect}
              compact
            />
          ))}
        </div>
      </nav>

      <nav className="hidden lg:block w-full lg:w-80 shrink-0 rounded-2xl border section-nav-panel overflow-hidden shadow-sm">
        {sections.map((section, i) => (
          <div key={section.id}>
            <SectionNavItem section={section} active={active} onSelect={onSelect} />
            {i < sections.length - 1 && (
              <div className="mx-4 border-t app-sidebar-divider" />
            )}
          </div>
        ))}
      </nav>
    </>
  )
}
