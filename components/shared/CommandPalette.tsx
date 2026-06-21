'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { useUserContext } from '@/contexts/UserContext'
import { useCanAccess } from '@/hooks/usePermissions'
import { Layers, Lightbulb, Handshake, CheckSquare, Search, Clock, X } from 'lucide-react'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import type { Content, Idea, BrandDeal, Task, ContentStage, DealStage } from '@/types'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

interface SearchResult {
  id: string
  type: 'content' | 'idea' | 'deal' | 'task'
  title: string
  badge: string
  badgeColor: string
}

interface Command {
  id: string
  shortcut: string
  description: string
  action: () => void
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter()
  const { profile } = useUserContext()
  const canWriteIdeas = useCanAccess('ideas', 'write')
  const canWriteContent = useCanAccess('content', 'write')
  const canWriteDeals = useCanAccess('deals', 'write')
  const canReadCalendar = useCanAccess('calendar', 'read')
  const canReadRevenue = useCanAccess('revenue', 'read')
  const canWriteRoles = useCanAccess('roles', 'write')
  const supabase = createClient()

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  // Load recent searches from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('recentSearches')
    if (stored) {
      setRecentSearches(JSON.parse(stored))
    }
  }, [])

  // Focus input when open
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus()
    }
  }, [open])

  // Quick commands based on permissions
  const commands: Command[] = [
    canWriteIdeas && {
      id: 'new-idea',
      shortcut: '/new-idea',
      description: 'Create a new idea',
      action: () => {
        router.push('/dashboard/ideas')
        onClose()
      },
    },
    canWriteContent && {
      id: 'new-content',
      shortcut: '/new-content',
      description: 'Start a content piece',
      action: () => {
        router.push('/dashboard/content')
        onClose()
      },
    },
    canWriteDeals && {
      id: 'new-deal',
      shortcut: '/new-deal',
      description: 'Add a brand deal',
      action: () => {
        router.push('/dashboard/deals')
        onClose()
      },
    },
    canReadCalendar && {
      id: 'calendar',
      shortcut: '/calendar',
      description: 'Open production calendar',
      action: () => {
        router.push('/dashboard/calendar')
        onClose()
      },
    },
    canReadRevenue && {
      id: 'revenue',
      shortcut: '/revenue',
      description: 'View revenue dashboard',
      action: () => {
        router.push('/dashboard/revenue')
        onClose()
      },
    },
    canWriteRoles && {
      id: 'roles',
      shortcut: '/roles',
      description: 'Manage team roles',
      action: () => {
        router.push('/dashboard/roles')
        onClose()
      },
    },
  ].filter(Boolean) as Command[]

  // Debounced search
  const debouncedSearch = useCallback(
    async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([])
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        const [contentRes, ideasRes, dealsRes, tasksRes] = await Promise.all([
          supabase.from('content').select('*').ilike('title', `%${searchQuery}%`).limit(5),
          supabase.from('ideas').select('*').ilike('title', `%${searchQuery}%`).limit(5),
          supabase.from('brand_deals').select('*').ilike('brand_name', `%${searchQuery}%`).limit(5),
          supabase.from('tasks').select('*').ilike('title', `%${searchQuery}%`).limit(5),
        ])

        const searchResults: SearchResult[] = []

        if (contentRes.data) {
          searchResults.push(
            ...contentRes.data.map((c: Content) => ({
              id: c.id,
              type: 'content' as const,
              title: c.title,
              badge: c.stage,
              badgeColor: getStageColor(c.stage),
            }))
          )
        }

        if (ideasRes.data) {
          searchResults.push(
            ...ideasRes.data.map((i: Idea) => ({
              id: i.id,
              type: 'idea' as const,
              title: i.title,
              badge: i.status,
              badgeColor: i.status === 'approved' ? 'bg-green-600' : 'bg-gray-600',
            }))
          )
        }

        if (dealsRes.data) {
          searchResults.push(
            ...dealsRes.data.map((d: BrandDeal) => ({
              id: d.id,
              type: 'deal' as const,
              title: d.brand_name,
              badge: d.stage,
              badgeColor: getDealStageColor(d.stage),
            }))
          )
        }

        if (tasksRes.data) {
          searchResults.push(
            ...tasksRes.data.map((t: Task) => ({
              id: t.id,
              type: 'task' as const,
              title: t.title,
              badge: t.status,
              badgeColor: t.status === 'done' ? 'bg-green-600' : t.status === 'in_progress' ? 'bg-blue-600' : 'bg-gray-600',
            }))
          )
        }

        setResults(searchResults)
      } catch (err) {
        console.error('Search error:', err)
      } finally {
        setLoading(false)
      }
    },
    [supabase]
  )

  useEffect(() => {
    const timer = setTimeout(() => {
      debouncedSearch(query)
    }, 300)

    return () => clearTimeout(timer)
  }, [query, debouncedSearch])

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return

      const items = query.trim() ? results : commands
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % items.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + items.length) % items.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (items[selectedIndex]) {
          if (query.trim()) {
            handleResultClick(items[selectedIndex] as SearchResult)
          } else {
            (items[selectedIndex] as Command).action()
          }
        }
      } else if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, query, results, commands, selectedIndex, onClose])

  const handleResultClick = (result: SearchResult) => {
    // Save to recent searches
    const newRecent = [result.title, ...recentSearches.filter(s => s !== result.title)].slice(0, 5)
    localStorage.setItem('recentSearches', JSON.stringify(newRecent))
    setRecentSearches(newRecent)

    // Navigate
    const pathMap: Record<string, string> = {
      content: `/dashboard/content/${result.id}`,
      idea: `/dashboard/ideas`,
      deal: `/dashboard/deals`,
      task: `/dashboard/tasks`,
    }
    router.push(pathMap[result.type])
    onClose()
  }

  const getStageColor = (stage: ContentStage) => {
    const colors: Record<ContentStage, string> = {
      ideation: 'bg-purple-600',
      scripting: 'bg-blue-600',
      filming: 'bg-green-600',
      editing: 'bg-amber-600',
      thumbnail: 'bg-orange-600',
      caption: 'bg-pink-600',
      approval: 'bg-red-600',
      scheduled: 'bg-cyan-600',
      published: 'bg-emerald-600',
    }
    return colors[stage] || 'bg-gray-600'
  }

  const getDealStageColor = (stage: DealStage) => {
    const colors: Record<DealStage, string> = {
      outreach: 'bg-purple-600',
      negotiation: 'bg-blue-600',
      contract_sent: 'bg-green-600',
      active: 'bg-amber-600',
      delivered: 'bg-orange-600',
      invoiced: 'bg-pink-600',
      paid: 'bg-emerald-600',
      rejected: 'bg-red-600',
    }
    return colors[stage] || 'bg-gray-600'
  }

  const getTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      content: Layers,
      idea: Lightbulb,
      deal: Handshake,
      task: CheckSquare,
    }
    return icons[type] || Search
  }

  const items = query.trim() ? results : commands
  const hasResults = items.length > 0

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="w-[560px] max-w-[90vw] bg-[#111111] border border-[#2A2A2A] rounded-xl shadow-2xl p-0">
        <div className="p-4 border-b border-[#2A2A2A]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search or type a command..."
              className="w-full h-12 pl-10 pr-10 bg-transparent border-none text-white placeholder-gray-500 font-mono text-sm focus:outline-none"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Searching...</div>
          ) : !query.trim() && recentSearches.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 px-3 py-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                Recent
              </div>
              {recentSearches.map((search, i) => (
                <button
                  key={i}
                  onClick={() => setQuery(search)}
                  className="w-full px-3 py-2 text-left text-sm text-gray-400 hover:bg-[#1C1C1C] rounded-md flex items-center gap-2"
                >
                  <Clock className="w-3 h-3" />
                  {search}
                </button>
              ))}
            </div>
          )}

          {!hasResults ? (
            <div className="p-8 text-center text-gray-400">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No results found</p>
            </div>
          ) : (
            <div className="space-y-1">
              {query.trim() && (
                <>
                  {results.filter(r => r.type === 'content').length > 0 && (
                    <div className="px-3 py-2 text-xs text-gray-500 flex items-center gap-2">
                      <Layers className="w-3 h-3" />
                      CONTENT
                    </div>
                  )}
                  {results.filter(r => r.type === 'idea').length > 0 && (
                    <div className="px-3 py-2 text-xs text-gray-500 flex items-center gap-2">
                      <Lightbulb className="w-3 h-3" />
                      IDEAS
                    </div>
                  )}
                  {results.filter(r => r.type === 'deal').length > 0 && (
                    <div className="px-3 py-2 text-xs text-gray-500 flex items-center gap-2">
                      <Handshake className="w-3 h-3" />
                      DEALS
                    </div>
                  )}
                  {results.filter(r => r.type === 'task').length > 0 && (
                    <div className="px-3 py-2 text-xs text-gray-500 flex items-center gap-2">
                      <CheckSquare className="w-3 h-3" />
                      TASKS
                    </div>
                  )}
                </>
              )}

              {items.map((item, index) => {
                if (query.trim()) {
                  const result = item as SearchResult
                  const Icon = getTypeIcon(result.type)
                  return (
                    <button
                      key={result.id}
                      onClick={() => handleResultClick(result)}
                      className={`w-full px-3 py-2 text-left rounded-md flex items-center gap-3 transition-colors ${
                        index === selectedIndex ? 'bg-[#7C3AED]/20' : 'hover:bg-[#1C1C1C]'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-gray-400" />
                      <span className="flex-1 text-sm text-white">{result.title}</span>
                      <Badge className={result.badgeColor}>{result.badge}</Badge>
                    </button>
                  )
                } else {
                  const command = item as Command
                  return (
                    <button
                      key={command.id}
                      onClick={command.action}
                      className={`w-full px-3 py-2 text-left rounded-md flex items-center gap-3 transition-colors ${
                        index === selectedIndex ? 'bg-[#7C3AED]/20' : 'hover:bg-[#1C1C1C]'
                      }`}
                    >
                      <Search className="w-4 h-4 text-gray-400" />
                      <span className="flex-1 text-sm text-white">{command.description}</span>
                      <kbd className="px-2 py-1 text-xs text-gray-500 bg-[#1C1C1C] rounded">
                        {command.shortcut}
                      </kbd>
                    </button>
                  )
                }
              })}
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[#2A2A2A] flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#1C1C1C] rounded">↑↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#1C1C1C] rounded">↵</kbd>
              Select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-[#1C1C1C] rounded">esc</kbd>
              Close
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
