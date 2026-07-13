/** Platform admin sees all navigation sections. */
export function isPlatformAdmin(user) {
  return user?.role === 'ADMIN'
}

/** Personal sign-up: personal tasks, calendar, notifications only. */
export function isPersonalAccount(user) {
  if (!user || isPlatformAdmin(user)) return false
  if (user.accountType === 'PERSONAL') return true
  if (user.accountType === 'ORGANIZATION') return false
  return !user.orgRole && !user.canAccessOrganization
}

/** Organization sign-up: projects, org portal, invites, etc. */
export function isOrganizationAccount(user) {
  if (!user) return false
  if (isPlatformAdmin(user)) return true
  if (user.accountType === 'ORGANIZATION') return true
  if (user.accountType === 'PERSONAL') return false
  return !!(user.orgRole || user.canAccessOrganization)
}

export function defaultHomePath(user) {
  if (isPersonalAccount(user)) return '/personal'
  return '/dashboard'
}
