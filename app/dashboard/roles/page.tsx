'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Plus, Trash2, Shield } from 'lucide-react'

interface Role {
  id: string
  name: string
  description: string
  created_at: string
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '' })

  useEffect(() => {
    fetchRoles()
  }, [])

  const fetchRoles = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('custom_roles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setRoles(data || [])
    } catch (error) {
      console.error('Error fetching roles:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('custom_roles')
        .insert([{ name: formData.name, description: formData.description }])

      if (error) throw error

      setFormData({ name: '', description: '' })
      setShowForm(false)
      fetchRoles()
    } catch (error) {
      console.error('Error creating role:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from('custom_roles').delete().eq('id', id)
      if (error) throw error
      fetchRoles()
    } catch (error) {
      console.error('Error deleting role:', error)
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
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-7">
        <div>
          <h1 className="text-[24px] font-semibold text-white font-syne">Roles & Permissions</h1>
          <p className="text-[#A1A1AA] text-[14px] mt-1">Manage team members and their permissions</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4.5 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 w-full sm:w-auto"
        >
          + Add Role
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Role Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
                placeholder="e.g., Editor, Manager"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all resize-none"
                rows={3}
                placeholder="Describe this role's responsibilities"
                required
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 flex-1 sm:flex-none"
              >
                Create Role
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 bg-[#18181B] hover:bg-[#222222] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 flex-1 sm:flex-none"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((role) => (
          <div key={role.id} className="p-5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl hover:border-[#3A3A3A] transition-all duration-150 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-[#7C3AED]/10 rounded-lg">
                <Shield className="w-6 h-6 text-[#7C3AED]" />
              </div>
              <button
                onClick={() => handleDelete(role.id)}
                className="p-2 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-[16px] font-semibold text-white mb-2">{role.name}</h3>
            <p className="text-[#A1A1AA] text-[13px]">{role.description}</p>
          </div>
        ))}
      </div>

      {roles.length === 0 && (
        <div className="bg-[#1C1C1C] border border-dashed border-[#2A2A2A] rounded-[14px] p-[52px] text-center">
          <div className="w-16 h-16 rounded-full bg-[#18181B] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-[#52525B]" />
          </div>
          <p className="text-white text-[15px] font-medium mb-2">No roles yet</p>
          <p className="text-[#A1A1AA] text-[13px] mb-6 max-w-xs mx-auto">
            Start by creating your first custom role to manage team access
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150"
          >
            + Add Role
          </button>
        </div>
      )}
    </div>
  )
}
