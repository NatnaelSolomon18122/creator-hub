'use client'

import { createContext, useContext, ReactNode, useState } from 'react'
import { useUser } from '@/hooks/useUser'
import type { ResolvedPermissions, Profile, UserRole } from '@/types'

interface UserContextValue {
  user: any
  profile: Profile | null
  role: UserRole
  resolvedPermissions: ResolvedPermissions | null
  loading: boolean
  error: string | null
}

const UserContext = createContext<UserContextValue | undefined>(undefined)

interface UserProviderProps {
  children: ReactNode
  initialUser?: any
  initialProfile?: Profile
  initialRole?: UserRole
  initialResolvedPermissions?: ResolvedPermissions
}

export function UserProvider({ 
  children, 
  initialUser,
  initialProfile,
  initialRole,
  initialResolvedPermissions 
}: UserProviderProps) {
  const [hydrated, setHydrated] = useState(false)
  const hookData = useUser()

  // Use initial data from server until hydrated
  const contextValue: UserContextValue = hydrated 
    ? hookData
    : {
        user: initialUser || null,
        profile: initialProfile || null,
        role: initialRole || 'custom',
        resolvedPermissions: initialResolvedPermissions || null,
        loading: false,
        error: null,
      }

  // Hydrate on mount
  useState(() => {
    setHydrated(true)
  })

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  )
}

export function useUserContext() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error('useUserContext must be used within a UserProvider')
  }
  return context
}
