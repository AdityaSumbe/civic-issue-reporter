export const ROLES = {
  CITIZEN: 'CITIZEN',
  OFFICER: 'OFFICER',
  ADMIN: 'ADMIN',
}

export function getDashboardPath(role) {
  switch (role) {
    case ROLES.CITIZEN:
      return '/citizen/dashboard'

    case ROLES.OFFICER:
      return '/officer/dashboard'

    case ROLES.ADMIN:
      return '/admin/dashboard'

    default:
      return '/unauthorized'
  }
}