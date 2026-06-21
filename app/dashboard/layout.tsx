'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Lightbulb, Layers, CheckSquare, Handshake, Folder, Calendar, DollarSign, Users, Settings, LogOut, Search, Bell, ChevronRight, Video, Menu, X } from 'lucide-react'

const navItems = [
  { name: 'Home', href: '/dashboard', icon: Lightbulb },
  { name: 'Ideas', href: '/dashboard/ideas', icon: Video },
  { name: 'Content', href: '/dashboard/content', icon: Layers },
  { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
  { name: 'Deals', href: '/dashboard/deals', icon: Handshake },
  { name: 'Assets', href: '/dashboard/assets', icon: Folder },
  { name: 'Calendar', href: '/dashboard/calendar', icon: Calendar },
  { name: 'Revenue', href: '/dashboard/revenue', icon: DollarSign },
  { name: 'Roles', href: '/dashboard/roles', icon: Users },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

const getPageTitle = (pathname: string) => {
  if (pathname === '/dashboard') return 'Home'
  const item = navItems.find(item => pathname === item.href)
  return item?.name || 'Dashboard'
}

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

const getFirstName = (name: string) => {
  return name.split(' ')[0] || name
}

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          router.push('/auth/login')
          return
        }

        setUser(session.user)
      } catch (error) {
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  const handleSignOut = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push('/auth/login')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A]">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  const pageTitle = getPageTitle(pathname)
  const userName = user?.user_metadata?.full_name || user?.email || 'User'
  const firstName = getFirstName(userName)

  return (
    <div className="min-h-screen flex bg-[#0A0A0A]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-[260px] bg-[#111111] border-r border-[#2A2A2A] flex flex-col h-screen transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="px-5 py-6 flex items-center justify-between">
          <h1 className="text-[20px] font-bold text-[#7C3AED] font-syne">CreatorOS</h1>
          <button 
            className="lg:hidden text-[#A1A1AA] hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Divider */}
        <div className="h-px bg-[#2A2A2A] mx-5"></div>

        {/* User Section */}
        <div className="px-5 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-[13px] font-semibold">
            {getInitials(userName)}
          </div>
          <div className="flex-1">
            <p className="text-white text-[14px] font-medium">{userName}</p>
            <span className="inline-block bg-[#18181B] border border-[#2A2A2A] rounded-full text-[#A1A1AA] text-[10px] px-2 py-0.5 mt-1">
              Creator
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-[#2A2A2A] mx-5"></div>

        {/* Nav Label */}
        <div className="px-5 py-4 pb-2">
          <p className="text-[#52525B] text-[10px] uppercase tracking-widest">Workspace</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <a
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 mx-2 text-[13px] rounded-lg transition-all duration-150 ${
                  isActive
                    ? 'bg-[#1C1C1C] text-white font-medium border-l-2 border-[#7C3AED] pl-2.5'
                    : 'text-[#A1A1AA] hover:bg-[#161616] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </a>
            )
          })}
        </nav>

        {/* Divider */}
        <div className="h-px bg-[#2A2A2A] mx-5"></div>

        {/* Sign Out */}
        <div className="px-5 py-4">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-[#52525B] hover:text-[#A1A1AA] transition-colors duration-150"
          >
            <LogOut className="w-[15px] h-[15px]" />
            <span className="text-[13px]">Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-[60px] bg-[#111111] border-b border-[#2A2A2A] flex items-center justify-between px-4 lg:px-7 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden text-[#A1A1AA] hover:text-white"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-white text-[15px] font-medium">{pageTitle}</h2>
          </div>
          <div className="flex items-center gap-2 lg:gap-3">
            <div className="relative hidden sm:block">
              <Search className="w-4 h-4 text-[#52525B] absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search..."
                className="w-[220px] pl-9 pr-3 py-1.5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-lg text-[13px] text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
              />
            </div>
            <button className="text-[#A1A1AA] hover:text-white transition-colors">
              <Bell className="w-[18px] h-[18px]" />
            </button>
            <div className="w-8 h-8 rounded-full bg-[#7C3AED] flex items-center justify-center text-white text-[12px] font-semibold cursor-pointer">
              {getInitials(userName)}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
