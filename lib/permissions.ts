import type { UserRole, Resource, Action, ContentStage, DealStage, CustomRolePermission, ResolvedPermissions } from '@/types'

// Built-in role matrix: 'r'=read 'w'=write 'd'=delete 'a'=approve
const BUILT_IN_MATRIX: Record<UserRole, Record<Resource, string>> = {
  creator:          { ideas:'rwda', content:'rwda', tasks:'rwda', assets:'rwda', deals:'rwda', revenue:'rwda', settings:'rwda', roles:'rwda', calendar:'rwda' },
  manager:          { ideas:'r',    content:'ra',   tasks:'r',    assets:'r',    deals:'r',    revenue:'',     settings:'',     roles:'',    calendar:'r' },
  editor:           { ideas:'',     content:'rw',   tasks:'rw',   assets:'rw',   deals:'',     revenue:'',     settings:'',     roles:'',    calendar:'r' },
  camera_operator:  { ideas:'',     content:'r',    tasks:'rw',   assets:'rw',   deals:'',     revenue:'',     settings:'',     roles:'',    calendar:'r' },
  financial_advisor:{ ideas:'',     content:'',     tasks:'',     assets:'',     deals:'r',    revenue:'r',    settings:'',     roles:'',    calendar:'' },
  custom:           { ideas:'',     content:'',     tasks:'',     assets:'',     deals:'',     revenue:'',     settings:'',     roles:'',    calendar:'' }
}

// Stage visibility per role
const STAGE_RESTRICTIONS: Record<UserRole, ContentStage[] | 'all'> = {
  creator:          'all',
  manager:          ['approval', 'scheduled', 'published'],
  editor:           ['editing', 'thumbnail', 'caption', 'approval'],
  camera_operator:  ['filming'],
  financial_advisor:[],
  custom:           []
}

const DEAL_STAGE_RESTRICTIONS: Record<UserRole, DealStage[] | 'all'> = {
  creator:          'all',
  manager:          ['active', 'delivered', 'invoiced', 'paid'],
  editor:           [],
  camera_operator:  [],
  financial_advisor:['invoiced', 'paid'],
  custom:           []
}

// Sidebar nav items per role
const NAV_VISIBILITY: Record<UserRole, string[]> = {
  creator:          ['ideas', 'content', 'calendar', 'tasks', 'assets', 'deals', 'revenue', 'settings', 'roles'],
  manager:          ['content', 'calendar', 'tasks', 'assets', 'deals'],
  editor:           ['content', 'calendar', 'tasks', 'assets'],
  camera_operator:  ['content', 'calendar', 'tasks', 'assets'],
  financial_advisor:['deals', 'revenue'],
  custom:           []
}

export function resolvePermissions(role: UserRole, customPerms?: CustomRolePermission[]): Record<string, boolean> {
  if (role === 'custom' && customPerms) {
    const permMap: Record<string, boolean> = {}
    customPerms.forEach(p => { 
      permMap[p.resource] = p.can_read || p.can_write || p.can_delete || p.can_approve
    })
    return permMap
  }

  const matrix = BUILT_IN_MATRIX[role] ?? BUILT_IN_MATRIX.custom
  const permMap: Record<string, boolean> = {}
  Object.keys(matrix).forEach(resource => {
    permMap[resource] = matrix[resource as Resource] !== ''
  })
  return permMap
}

export function getStageRestrictions(role: UserRole, customPerms?: CustomRolePermission[]): ContentStage[] | 'all' {
  if (role === 'custom' && customPerms) {
    return customPerms.find(p => p.resource === 'content')?.allowed_stages ?? []
  }
  return STAGE_RESTRICTIONS[role]
}

export function getDealStageRestrictions(role: UserRole, customPerms?: CustomRolePermission[]): DealStage[] | 'all' {
  if (role === 'custom' && customPerms) {
    return customPerms.find(p => p.resource === 'deals')?.allowed_deal_stages ?? []
  }
  return DEAL_STAGE_RESTRICTIONS[role]
}

export function getNavVisibility(role: UserRole, customPerms?: CustomRolePermission[]): string[] {
  if (role === 'custom' && customPerms) {
    return (Object.keys(customPerms) as Resource[]).filter(r => customPerms.find(p => p.resource === r)?.can_read)
  }
  return NAV_VISIBILITY[role]
}

export function assertPermission(role: UserRole, resource: Resource, action: Action, customPerms?: CustomRolePermission[]) {
  const resolved = resolvePermissions(role, customPerms)
  const allowed = resolved[resource] ?? false
  if (!allowed) throw new Error(`Forbidden: ${role} cannot ${action} ${resource}`)
}

export function getContentStageFilter(role: UserRole, customPerms?: CustomRolePermission[]): ContentStage[] | null {
  const stages = getStageRestrictions(role, customPerms)
  if (stages === 'all') return null
  return stages as ContentStage[]
}

export function getDealStageFilter(role: UserRole, customPerms?: CustomRolePermission[]): DealStage[] | null {
  const stages = getDealStageRestrictions(role, customPerms)
  if (stages === 'all') return null
  return stages as DealStage[]
}

export { STAGE_RESTRICTIONS, DEAL_STAGE_RESTRICTIONS, NAV_VISIBILITY }
