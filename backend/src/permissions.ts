export const ROLES = ['admin', 'manager', 'client'] as const
export type Role = (typeof ROLES)[number]

/** The one place that says who can do what. */
const RULES = {
  'project:create': ['admin'],
  'project:update': ['admin'],
  'progress:update': ['admin', 'manager'],
  'expense:create': ['admin', 'manager'],
  'expense:update': ['admin', 'manager'], // manager: own records only
  'expense:delete': ['admin'],
  'payment:write': ['admin'],
  'backup:manage': ['admin'],
  'user:manage': ['admin'],
  'audit:read': ['admin']
} satisfies Record<string, Role[]>

export type Permission = keyof typeof RULES
export const can = (role: Role, p: Permission) => (RULES[p] as readonly Role[]).includes(role)
export const permissionsFor = (role: Role) => (Object.keys(RULES) as Permission[]).filter(p => can(role, p))
