'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { User, Mail, Save } from 'lucide-react'

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({ fullName: '', email: '' })

  useEffect(() => {
    fetchUser()
  }, [])

  const fetchUser = async () => {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        setUser(user)
        setFormData({
          fullName: user.user_metadata?.full_name || '',
          email: user.email || ''
        })
      }
    } catch (error) {
      console.error('Error fetching user:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({
        data: { full_name: formData.fullName }
      })

      if (error) throw error

      alert('Settings saved successfully!')
    } catch (error: any) {
      alert(error.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="mb-7">
        <h1 className="text-[24px] font-semibold text-white font-syne">Settings</h1>
        <p className="text-[#A1A1AA] text-[14px] mt-1">Configure your workspace and preferences</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
            <h2 className="text-[16px] font-semibold text-white mb-4">Profile Information</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#52525B]" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#52525B]" />
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-[#52525B] cursor-not-allowed"
                  />
                </div>
                <p className="text-xs text-[#52525B] mt-1">Email cannot be changed</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
            <h2 className="text-[16px] font-semibold text-white mb-4">Account</h2>
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:justify-between text-sm gap-1">
                <span className="text-[#A1A1AA]">User ID</span>
                <span className="text-white font-mono text-[13px] break-all">{user?.id}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Created</span>
                <span className="text-white text-[13px]">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">Last Sign In</span>
                <span className="text-white text-[13px]">
                  {user?.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  )
}
