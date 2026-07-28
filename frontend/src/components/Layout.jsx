import { useEffect, useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'
import BrandLogo from './BrandLogo'
import ThemeToggle from './ThemeToggle'
import api from '../api/client'
import { isPersonalAccount, isOrganizationAccount, isPlatformAdmin } from '../utils/accountType'
import { useTheme } from '../context/ThemeContext'

function NavIcon({ children }) {
  return (
    <span className="nav-icon-box">
      {children}
    </span>
  )
}

const ICONS = {
  dashboard: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  ),
  projects: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
  ),
  personal: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  org: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  invites: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  calendar: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  notifications: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
  ),
  checkout: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  ),
  settings: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  admin: (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
}

function SideNavLink({ to, icon, children, badge, onNavigate }) {
  const testId = `nav-${to.replace(/^\//, '').replace(/\//g, '-') || 'home'}`
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      data-testid={testId}
      className={({ isActive }) =>
        isActive ? 'nav-link-active' : 'nav-link-inactive'
      }
    >
      <NavIcon>{icon}</NavIcon>
      <span className="flex-1">{children}</span>
      {badge > 0 && (
        <span className="min-w-[1.25rem] h-5 px-1.5 rounded-full bg-amber-500 text-white text-xs font-semibold flex items-center justify-center">
          {badge}
        </span>
      )}
    </NavLink>
  )
}

function SidebarContent({ user, personal, organization, pendingInvites, logout, onNavigate, isDark }) {
  return (
    <>
      <div className="p-4 sm:p-5 border-b app-sidebar-divider">
        <BrandLogo
          color={isDark ? 'white' : 'accent'}
          size={36}
          withText
          textClassName={`${isDark ? 'text-white' : 'text-app'} text-base sm:text-lg`}
          subtitle={user?.email}
          subtitleClassName="text-app-muted"
        />
        {personal && (
          <span
            className="inline-block mt-3 badge"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-hex) 15%, transparent)',
              color: 'var(--accent-hex)',
            }}
          >
            Personal
          </span>
        )}
        {organization && !isPlatformAdmin(user) && (
          <span
            className="inline-block mt-3 badge"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--accent-hex) 20%, transparent)',
              color: 'var(--accent-hex)',
            }}
          >
            Organization
          </span>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {isPlatformAdmin(user) && (
          <div className="mb-3 pb-3 border-b app-sidebar-divider">
            <SideNavLink to="/admin" icon={ICONS.admin} onNavigate={onNavigate}>Admin Panel</SideNavLink>
          </div>
        )}

        {personal && (
          <>
            <SideNavLink to="/personal" icon={ICONS.personal} onNavigate={onNavigate}>Personal Hub</SideNavLink>
            {pendingInvites > 0 && (
              <SideNavLink to="/invites" icon={ICONS.invites} badge={pendingInvites} onNavigate={onNavigate}>
                Invites
              </SideNavLink>
            )}
            <SideNavLink to="/calendar" icon={ICONS.calendar} onNavigate={onNavigate}>Calendar</SideNavLink>
            <SideNavLink to="/notifications" icon={ICONS.notifications} onNavigate={onNavigate}>Notifications</SideNavLink>
          </>
        )}

        {organization && (
          <>
            <SideNavLink to="/dashboard" icon={ICONS.dashboard} onNavigate={onNavigate}>Dashboard</SideNavLink>
            <SideNavLink to="/projects" icon={ICONS.projects} onNavigate={onNavigate}>Projects</SideNavLink>
            <SideNavLink to="/personal" icon={ICONS.personal} onNavigate={onNavigate}>Personal Hub</SideNavLink>
            {(user?.orgRole || user?.canAccessOrganization) && (
              <SideNavLink to="/organization" icon={ICONS.org} onNavigate={onNavigate}>
                {user?.canAccessOrganization ? 'Organization' : 'Org Portal'}
              </SideNavLink>
            )}
            {(user?.canAccessOrganization || pendingInvites > 0) && (
              <SideNavLink to="/invites" icon={ICONS.invites} badge={pendingInvites} onNavigate={onNavigate}>
                Invites
              </SideNavLink>
            )}
            <SideNavLink to="/calendar" icon={ICONS.calendar} onNavigate={onNavigate}>Calendar</SideNavLink>
            <SideNavLink to="/notifications" icon={ICONS.notifications} onNavigate={onNavigate}>Notifications</SideNavLink>
            {user?.canAccessOrganization && (
              <SideNavLink to="/checkout" icon={ICONS.checkout} onNavigate={onNavigate}>Checkout</SideNavLink>
            )}
          </>
        )}

        <div className="pt-3 mt-3 border-t app-sidebar-divider">
          <SideNavLink to="/profile" icon={ICONS.settings} onNavigate={onNavigate}>Settings</SideNavLink>
        </div>
      </nav>

      <div className="p-3 border-t app-sidebar-divider">
        <button
          type="button"
          data-testid="sign-out"
          onClick={() => { onNavigate?.(); logout() }}
          className="w-full nav-link-inactive justify-center text-red-400 hover:text-red-300"
        >
          Sign out
        </button>
      </div>
    </>
  )
}

export default function Layout() {
  const { user, logout } = useAuth()
  const { isDark } = useTheme()
  const location = useLocation()
  const personal = isPersonalAccount(user)
  const organization = isOrganizationAccount(user)
  const [pendingInvites, setPendingInvites] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    api.get('/invites/mine/count')
      .then(r => setPendingInvites(r.data.count || 0))
      .catch(() => setPendingInvites(0))
  }, [organization, personal, location.pathname])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const initials = (user?.name || user?.email || '?').charAt(0).toUpperCase()
  const closeMobile = () => setMobileOpen(false)

  return (
    <div className="min-h-screen flex bg-app-muted">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 app-sidebar border-r flex-col shrink-0">
        <SidebarContent
          user={user}
          personal={personal}
          organization={organization}
          pendingInvites={pendingInvites}
          logout={logout}
          isDark={isDark}
        />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Close menu"
            onClick={closeMobile}
          />
          <aside className="absolute inset-y-0 left-0 w-[min(18rem,88vw)] app-sidebar border-r flex flex-col shadow-2xl animate-[slideUp_0.25s_ease-out]">
            <div className="flex items-center justify-between p-3 border-b app-sidebar-divider">
              <span className="text-sm font-medium text-app-muted px-2">Menu</span>
              <button
                type="button"
                onClick={closeMobile}
                className="p-2 rounded-xl text-app-muted hover:text-app hover:bg-[var(--app-hover)]"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <SidebarContent
              user={user}
              personal={personal}
              organization={organization}
              pendingInvites={pendingInvites}
              logout={logout}
              onNavigate={closeMobile}
              isDark={isDark}
            />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 bg-app-muted w-full">
        <header className="app-header-bar">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              className="lg:hidden p-2 -ml-1 rounded-xl text-app-muted hover:text-app shrink-0"
              style={{ backgroundColor: 'transparent' }}
              onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'var(--app-hover)' }}
              onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent' }}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="lg:hidden shrink-0">
              <BrandLogo color="auto" size={32} />
            </div>

            {user?.avatarUrl ? (
              <img src={user.avatarUrl} className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ring-2 ring-white/10 shrink-0" alt="" />
            ) : (
              <div
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full text-white flex items-center justify-center text-sm font-semibold shrink-0"
                style={{ backgroundColor: 'var(--accent-hex)' }}
              >
                {initials}
              </div>
            )}
            <div className="min-w-0 hidden sm:block">
              <div className="font-semibold text-app truncate text-sm sm:text-base">{user?.name || 'Welcome'}</div>
              <div className="text-xs text-app-muted truncate">{user?.email}</div>
            </div>
          </div>
          <NotificationBell />
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-auto text-app w-full max-w-[100vw]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
