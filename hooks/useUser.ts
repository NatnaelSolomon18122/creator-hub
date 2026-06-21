'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { resolvePermissions, getStageRestrictions, getDealStageRestrictions, getNavVisibility } from '@/lib/permissions'
import type { UserRole, CustomRolePermission, ResolvedPermissions, Profile } from '@/types'

export function useUser() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [role, setRole] = useState<UserRole>('custom')
  const [resolvedPermissions, setResolvedPermissions] = useState<ResolvedPermissions | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadUser() {
      try {
        const supabase = createClient()
        
        // Get current session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        if (sessionError) throw sessionError
        
        if (!session) {
          setLoading(false)
          return
        }

        setUser(session.user)

        // Fetch profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (profileError) throw profileError

        if (profileData) {
          setProfile(profileData)
          setRole(profileData.role)

          // If custom role, fetch custom permissions
          let customPerms: CustomRolePermission[] | undefined = undefined
          if (profileData.role === 'custom' && profileData.custom_role_id) {
            const { data: permsData, error: permsError } = await supabase
              .from('custom_role_permissions')
              .select('*')
              .eq('role_id', profileData.custom_role_id)

            if (permsError) throw permsError
            customPerms = permsData
          }

          // Resolve permissions
          const permissions = resolvePermissions(profileData.role, customPerms)
          const allowedStages = getStageRestrictions(profileData.role, customPerms)
          const allowedDealStages = getDealStageRestrictions(profileData.role, customPerms)
          const visibleNavItems = getNavVisibility(profileData.role, customPerms)

          const resolved: ResolvedPermissions = {
            role: profileData.role,
            permissions,
            allowedStages,
            allowedDealStages,
            visibleNavItems
          }
          setResolvedPermissions(resolved)
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load user data')
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [])

  return { user, profile, role, resolvedPermissions, loading, error }
}
