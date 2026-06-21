'use client'

import { usePathname } from 'next/navigation'
import { useUserContext } from '@/contexts/UserContext'
import { Search, Bell, User, Settings, LogOut } from 'lucide-react'
import { useState } from 'react'
import CommandPalette from './CommandPalette'
import NotificationBell from './NotificationBell'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/ideas': 'Idea Bank',
  '/dashboard/content': 'Content Pipeline',
  '/dashboard/calendar': 'Calendar',
  '/dashboard/tasks': 'My Tasks',
  '/dashboard/assets': 'Assets',
  '/dashboard/deals': 'Brand Deals',
  '/dashboard/revenue': 'Revenue',
  '/dashboard/roles': 'Role Manager',
  '/dashboard/settings': 'Settings',
}

export default function TopBar() {
  const pathname = usePathname()
  const { profile } = useUserContext()
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false)

  // Derive page title from pathname
  const pageTitle = PAGE_TITLES[pathname] || 'Dashboard'

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const handleSignOut = async () => {
    const { createClient } = await import('@/lib/supabase')
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/auth/login'
  }

  return (
    <>
      <header className="h-16 bg-[#111111] border-b border-[#2A2A2A] flex items-center justify-between px-6">
        {/* Page Title */}
        <h1 className="text-lg font-bold font-display text-white">
          {pageTitle}
        </h1>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* Search Button */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#1C1C1C] rounded-lg transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Notification Bell */}
          <NotificationBell />

          {/* User Avatar Dropdown */}
          <div className="relative">
            <button
              onClick={() => setAvatarDropdownOpen(!avatarDropdownOpen)}
              className="flex items-center gap-2 p-1 hover:bg-[#1C1C1C] rounded-lg transition-colors"
            >
              {profile && (
                <div className="w-8 h-8 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-sm font-semibold">
                  {getInitials(profile.full_name)}
                </div>
              )}
            </button>

            {/* Dropdown Menu */}
            {avatarDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-[#2A2A2A]">
                  <p className="text-sm font-medium text-white">{profile?.full_name}</p>
                  <p className="text-xs text-gray-400">{profile?.role}</p>
                </div>
                <div className="py-1">
                  <a
                    href="/dashboard/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#252525] transition-colors"
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </a>
                  <a
                    href="/dashboard/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#252525] transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </a>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-[#252525] transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Command Palette */}
      {commandPaletteOpen && (
        <CommandPalette open={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} />
      )}
    </>
  )
}
