'use client'

import { useUser } from './useUser'
import type { Resource, Action, ResolvedPermissions } from '@/types'

export function usePermissions() {
  const { resolvedPermissions, loading, error } = useUser()
  return { resolvedPermissions, loading, error }
}

export function useCanAccess(resource: Resource, action: Action) {
  const { resolvedPermissions, loading } = useUser()
  
  if (loading || !resolvedPermissions) return false
  
  const allowed = resolvedPermissions.permissions[resource] ?? false
  
  return allowed
}
