'use client'

import { useUserContext } from '@/contexts/UserContext'
import { usePathname, useRouter } from 'next/navigation'
import { 
  Lightbulb, Layers, Calendar, CheckSquare, FolderOpen, 
  Handshake, DollarSign, Shield, Settings, LogOut 
} from 'lucide-react'
import { createClient } from '@/lib/supabase'

const NAV_ITEMS = [
  { key: 'ideas',    label: 'Idea Bank',   icon: Lightbulb,   href: '/dashboard/ideas' },
  { key: 'content',  label: 'Pipeline',    icon: Layers,      href: '/dashboard/content' },
  { key: 'calendar', label: 'Calendar',    icon: Calendar,    href: '/dashboard/calendar' },
  { key: 'tasks',    label: 'My Tasks',    icon: CheckSquare, href: '/dashboard/tasks' },
  { key: 'assets',   label: 'Assets',      icon: FolderOpen,  href: '/dashboard/assets' },
  { key: 'deals',    label: 'Brand Deals', icon: Handshake,   href: '/dashboard/deals' },
  { key: 'revenue',  label: 'Revenue',     icon: DollarSign,  href: '/dashboard/revenue' },
  { key: 'roles',    label: 'Role Manager',icon: Shield,      href: '/dashboard/roles' },
  { key: 'settings', label: 'Settings',    icon: Settings,    href: '/dashboard/settings' },
]

const ROLE_COLORS: Record<string, string> = {
  creator: 'bg-purple-600',
  manager: 'bg-amber-600',
  editor: 'bg-blue-600',
  camera_operator: 'bg-orange-600',
  financial_advisor: 'bg-green-600',
  custom: 'bg-gray-600',
}

const ROLE_LABELS: Record<string, string> = {
  creator: 'Creator',
  manager: 'Manager',
  editor: 'Editor',
  camera_operator: 'Camera Operator',
  financial_advisor: 'Financial Advisor',
  custom: 'Custom',
}

export default function Sidebar() {
  const { profile, resolvedPermissions, loading } = useUserContext()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth/login')
  }

  if (loading || !resolvedPermissions) {
    return null
  }

  const visibleNavItems = NAV_ITEMS.filter(item => 
    resolvedPermissions.visibleNavItems.includes(item.key)
  )

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-[240px] bg-[#111111] border-r border-[#2A2A2A]">
        {/* Logo */}
        <div className="p-6 border-b border-[#2A2A2A]">
          <h1 className="text-lg font-bold font-display text-[#7C3AED]">
            CreatorOS
          </h1>
          {profile && (
            <div className="mt-2">
              <span className={`inline-block px-2 py-1 rounded text-xs font-medium text-white ${ROLE_COLORS[profile.role] || ROLE_COLORS.custom}`}>
                {ROLE_LABELS[profile.role] || 'Custom'}
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            
            return (
              <a
                key={item.key}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-[#1C1C1C] border-l-3 border-[#7C3AED]' 
                    : 'hover:bg-[#1C1C1C] border-l-3 border-transparent'
                }`}
              >
                <Icon className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-300">{item.label}</span>
              </a>
            )
          })}
        </nav>

        {/* User Info */}
        {profile && (
          <div className="p-4 border-t border-[#2A2A2A]">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-[#7C3AED] flex items-center justify-center text-white font-semibold">
                {getInitials(profile.full_name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {profile.full_name}
                </p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-[#1C1C1C] rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#111111] border-t border-[#2A2A2A]">
        <div className="flex justify-around p-2">
          {visibleNavItems.slice(0, 5).map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            
            return (
              <a
                key={item.key}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                  isActive ? 'text-[#7C3AED]' : 'text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs">{item.label}</span>
              </a>
            )
          })}
        </div>
      </div>
    </>
  )
}
