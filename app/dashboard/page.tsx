'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Lightbulb, Layers, Handshake, DollarSign, Video, ChevronRight, Calendar } from 'lucide-react'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalIdeas: 0,
    inProduction: 0,
    brandDeals: 0,
    thisMonth: 0
  })
  const [recentContent, setRecentContent] = useState<any[]>([])

  useEffect(() => {
    async function fetchData() {
      try {
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)

        // Fetch stats and recent content
        const [ideas, content, deals, revenue, recent] = await Promise.all([
          supabase.from('ideas').select('id'),
          supabase.from('content').select('id').eq('stage', 'filming'),
          supabase.from('brand_deals').select('id'),
          supabase.from('revenue').select('amount').gte('date', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
          supabase.from('content').select('*').order('created_at', { ascending: false }).limit(5)
        ])

        setStats({
          totalIdeas: ideas.data?.length || 0,
          inProduction: content.data?.length || 0,
          brandDeals: deals.data?.length || 0,
          thisMonth: revenue.data?.reduce((sum, r) => sum + (r.amount || 0), 0) || 0
        })
        setRecentContent(recent.data || [])
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const getFirstName = (name: string) => {
    return name.split(' ')[0] || name
  }

  const userName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Creator'
  const firstName = getFirstName(userName)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Greeting */}
      <div className="mb-8">
        <h1 className="text-[30px] font-semibold text-white font-syne mb-1">
          {getGreeting()}, {firstName} 👋
        </h1>
        <p className="text-[#A1A1AA] text-[14px]">
          Here's your content business at a glance.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="fade-up bg-[#1C1C1C] border border-[#2A2A2A] rounded-[14px] p-[22px] hover:bg-[#222222] hover:border-[#3A3A3A] hover:-translate-y-1 transition-all duration-150" style={{ animationDelay: '0s' }}>
          <div className="flex justify-between items-start">
            <p className="text-[#A1A1AA] text-[12px] font-medium uppercase tracking-widest">Total Ideas</p>
            <Lightbulb className="w-5 h-5 text-[#7C3AED]" />
          </div>
          <p className="text-white text-[34px] font-semibold font-syne mt-3">{stats.totalIdeas}</p>
          <p className="text-[#52525B] text-[12px] mt-1.5">—</p>
        </div>

        <div className="fade-up bg-[#1C1C1C] border border-[#2A2A2A] rounded-[14px] p-[22px] hover:bg-[#222222] hover:border-[#3A3A3A] hover:-translate-y-1 transition-all duration-150" style={{ animationDelay: '0.06s' }}>
          <div className="flex justify-between items-start">
            <p className="text-[#A1A1AA] text-[12px] font-medium uppercase tracking-widest">In Production</p>
            <Layers className="w-5 h-5 text-[#EAB308]" />
          </div>
          <p className="text-white text-[34px] font-semibold font-syne mt-3">{stats.inProduction}</p>
          <p className="text-[#52525B] text-[12px] mt-1.5">—</p>
        </div>

        <div className="fade-up bg-[#1C1C1C] border border-[#2A2A2A] rounded-[14px] p-[22px] hover:bg-[#222222] hover:border-[#3A3A3A] hover:-translate-y-1 transition-all duration-150" style={{ animationDelay: '0.12s' }}>
          <div className="flex justify-between items-start">
            <p className="text-[#A1A1AA] text-[12px] font-medium uppercase tracking-widest">Active Deals</p>
            <Handshake className="w-5 h-5 text-[#22C55E]" />
          </div>
          <p className="text-white text-[34px] font-semibold font-syne mt-3">{stats.brandDeals}</p>
          <p className="text-[#52525B] text-[12px] mt-1.5">—</p>
        </div>

        <div className="fade-up bg-[#1C1C1C] border border-[#2A2A2A] rounded-[14px] p-[22px] hover:bg-[#222222] hover:border-[#3A3A3A] hover:-translate-y-1 transition-all duration-150" style={{ animationDelay: '0.18s' }}>
          <div className="flex justify-between items-start">
            <p className="text-[#A1A1AA] text-[12px] font-medium uppercase tracking-widest">Revenue</p>
            <DollarSign className="w-5 h-5 text-[#3B82F6]" />
          </div>
          <p className="text-white text-[34px] font-semibold font-syne mt-3">${stats.thisMonth.toLocaleString()}</p>
          <p className="text-[#52525B] text-[12px] mt-1.5">—</p>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="fade-up grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-5" style={{ animationDelay: '0.24s' }}>
        {/* Recent Content */}
        <div>
          <div className="flex justify-between items-center mb-3.5">
            <h2 className="text-white text-[15px] font-medium">Recent Content</h2>
            <a href="/dashboard/content" className="text-[#7C3AED] text-[13px] hover:underline">
              View all →
            </a>
          </div>

          {recentContent.length === 0 ? (
            <div className="bg-[#1C1C1C] border border-dashed border-[#2A2A2A] rounded-[14px] p-[52px] text-center">
              <Video className="w-[38px] h-[38px] text-[#52525B] mx-auto" />
              <p className="text-white text-[15px] font-medium mt-3.5">No content yet</p>
              <p className="text-[#A1A1AA] text-[13px] mt-1.5">Convert an idea to get started</p>
              <a
                href="/dashboard/content"
                className="inline-block mt-4.5 bg-[#7C3AED] text-white px-5 py-2 rounded-lg text-[13px] font-medium hover:bg-[#6D28D9] transition-colors duration-150"
              >
                Create Content
              </a>
            </div>
          ) : (
            <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-[14px] overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#2A2A2A]">
                    <th className="text-left p-4 text-[#52525B] font-medium text-[12px] uppercase tracking-wider">Title</th>
                    <th className="text-left p-4 text-[#52525B] font-medium text-[12px] uppercase tracking-wider">Stage</th>
                    <th className="text-left p-4 text-[#52525B] font-medium text-[12px] uppercase tracking-wider">Created</th>
                    <th className="text-right p-4 text-[#52525B] font-medium text-[12px] uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentContent.map((item) => (
                    <tr key={item.id} className="border-b border-[#2A2A2A] hover:bg-[#222222] transition-colors">
                      <td className="p-4 text-white text-[13px] font-medium">{item.title}</td>
                      <td className="p-4">
                        <span className="inline-block px-2 py-1 bg-[#18181B] text-[#A1A1AA] text-[11px] rounded-full capitalize">
                          {item.stage}
                        </span>
                      </td>
                      <td className="p-4 text-[#52525B] text-[13px]">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-right">
                        <a
                          href={`/dashboard/content`}
                          className="text-[#7C3AED] text-[13px] font-medium hover:underline"
                        >
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-white text-[15px] font-medium mb-3.5">Quick Actions</h2>

          <div className="space-y-2">
            <a
              href="/dashboard/ideas"
              className="fade-up flex items-center gap-3 bg-[#1C1C1C] border border-[#2A2A2A] rounded-[10px] p-3.5 px-4 cursor-pointer hover:border-[#7C3AED] hover:bg-[#1E1E1E] hover:translate-x-0.5 transition-all duration-150"
            >
              <Lightbulb className="w-[18px] h-[18px] text-[#7C3AED]" />
              <span className="text-white text-[13px] flex-1">Add new idea</span>
              <ChevronRight className="w-4 h-4 text-[#52525B]" />
            </a>

            <a
              href="/dashboard/content"
              className="fade-up flex items-center gap-3 bg-[#1C1C1C] border border-[#2A2A2A] rounded-[10px] p-3.5 px-4 cursor-pointer hover:border-[#7C3AED] hover:bg-[#1E1E1E] hover:translate-x-0.5 transition-all duration-150"
            >
              <Layers className="w-[18px] h-[18px] text-[#EAB308]" />
              <span className="text-white text-[13px] flex-1">New content piece</span>
              <ChevronRight className="w-4 h-4 text-[#52525B]" />
            </a>

            <a
              href="/dashboard/deals"
              className="fade-up flex items-center gap-3 bg-[#1C1C1C] border border-[#2A2A2A] rounded-[10px] p-3.5 px-4 cursor-pointer hover:border-[#7C3AED] hover:bg-[#1E1E1E] hover:translate-x-0.5 transition-all duration-150"
            >
              <Handshake className="w-[18px] h-[18px] text-[#22C55E]" />
              <span className="text-white text-[13px] flex-1">Add brand deal</span>
              <ChevronRight className="w-4 h-4 text-[#52525B]" />
            </a>

            <a
              href="/dashboard/calendar"
              className="fade-up flex items-center gap-3 bg-[#1C1C1C] border border-[#2A2A2A] rounded-[10px] p-3.5 px-4 cursor-pointer hover:border-[#7C3AED] hover:bg-[#1E1E1E] hover:translate-x-0.5 transition-all duration-150"
            >
              <Calendar className="w-[18px] h-[18px] text-[#3B82F6]" />
              <span className="text-white text-[13px] flex-1">View calendar</span>
              <ChevronRight className="w-4 h-4 text-[#52525B]" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
