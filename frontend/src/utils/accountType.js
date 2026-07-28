/** Platform admin sees all navigation sections. */
export function isPlatformAdmin(user) {
  return user?.role === 'ADMIN'
}

/** Personal sign-up: personal tasks, calendar, notifications only. */
export function isPersonalAccount(user) {
  if (!user || isPlatformAdmin(user)) return false
  // Joined a team via invite / org membership — treat as organization
  if (user.orgRole || user.canAccessOrganization) return false
  if (user.accountType === 'ORGANIZATION') return false
  if (user.accountType === 'PERSONAL') return true
  return true
}

/** Organization sign-up: projects, org portal, invites, etc. */
export function isOrganizationAccount(user) {
  if (!user) return false
  if (isPlatformAdmin(user)) return true
  if (user.orgRole || user.canAccessOrganization) return true
  if (user.accountType === 'ORGANIZATION') return true
  return false
}

export function defaultHomePath(user) {
  if (isPersonalAccount(user)) return '/personal'
  return '/dashboard'
}
