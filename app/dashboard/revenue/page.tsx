'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Plus, Trash2, DollarSign, TrendingUp } from 'lucide-react'

interface RevenueEntry {
  id: string
  source: string
  amount: number
  date: string
  created_at: string
}

export default function RevenuePage() {
  const [revenue, setRevenue] = useState<RevenueEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ source: '', amount: '', date: new Date().toISOString().split('T')[0] })

  useEffect(() => {
    fetchRevenue()
  }, [])

  const fetchRevenue = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('revenue')
        .select('*')
        .order('date', { ascending: false })

      if (error) throw error
      setRevenue(data || [])
    } catch (error) {
      console.error('Error fetching revenue:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('revenue')
        .insert([{ source: formData.source, amount: parseFloat(formData.amount) || 0, date: formData.date }])

      if (error) throw error

      setFormData({ source: '', amount: '', date: new Date().toISOString().split('T')[0] })
      setShowForm(false)
      fetchRevenue()
    } catch (error) {
      console.error('Error creating revenue entry:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from('revenue').delete().eq('id', id)
      if (error) throw error
      fetchRevenue()
    } catch (error) {
      console.error('Error deleting revenue entry:', error)
    }
  }

  const totalRevenue = revenue.reduce((sum, entry) => sum + entry.amount, 0)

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
          <h1 className="text-[24px] font-semibold text-white font-syne">Revenue</h1>
          <p className="text-[#A1A1AA] text-[14px] mt-1">Track your earnings and financial performance</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4.5 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 w-full sm:w-auto"
        >
          + Add Revenue
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl hover:border-[#3A3A3A] transition-all duration-150">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-[#7C3AED]/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-[#7C3AED]" />
            </div>
            <span className="text-[#A1A1AA] text-[13px]">Total Revenue</span>
          </div>
          <p className="text-[32px] font-semibold text-white tracking-tight">${totalRevenue.toLocaleString()}</p>
        </div>
        <div className="p-5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl hover:border-[#3A3A3A] transition-all duration-150">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-[#22C55E]/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-[#22C55E]" />
            </div>
            <span className="text-[#A1A1AA] text-[13px]">Entries</span>
          </div>
          <p className="text-[32px] font-semibold text-white tracking-tight">{revenue.length}</p>
        </div>
        <div className="p-5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl hover:border-[#3A3A3A] transition-all duration-150">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-[#3B82F6]/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <span className="text-[#A1A1AA] text-[13px]">Average</span>
          </div>
          <p className="text-[32px] font-semibold text-white tracking-tight">
            ${revenue.length > 0 ? (totalRevenue / revenue.length).toFixed(2) : '0'}
          </p>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Source</label>
              <input
                type="text"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
                placeholder="e.g., YouTube, Sponsorship"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Amount ($)</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
                placeholder="0"
                min="0"
                step="0.01"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white focus:outline-none focus:border-[#3A3A3A] transition-all"
                required
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 flex-1 sm:flex-none"
              >
                Add Revenue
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

      <div className="bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#2A2A2A]">
                <th className="text-left p-4 text-[#52525B] font-medium text-[11px] uppercase tracking-wider">Source</th>
                <th className="text-left p-4 text-[#52525B] font-medium text-[11px] uppercase tracking-wider">Amount</th>
                <th className="text-left p-4 text-[#52525B] font-medium text-[11px] uppercase tracking-wider">Date</th>
                <th className="text-right p-4 text-[#52525B] font-medium text-[11px] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {revenue.map((entry) => (
                <tr key={entry.id} className="border-b border-[#2A2A2A] hover:bg-[#222222] transition-colors">
                  <td className="p-4 text-white text-[13px]">{entry.source}</td>
                  <td className="p-4 text-white text-[13px] font-medium">${entry.amount.toLocaleString()}</td>
                  <td className="p-4 text-[#A1A1AA] text-[13px]">{new Date(entry.date).toLocaleDateString()}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="p-2 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {revenue.length === 0 && (
        <div className="bg-[#1C1C1C] border border-dashed border-[#2A2A2A] rounded-[14px] p-[52px] text-center">
          <div className="w-16 h-16 rounded-full bg-[#18181B] flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-[#52525B]" />
          </div>
          <p className="text-white text-[15px] font-medium mb-2">No revenue entries yet</p>
          <p className="text-[#A1A1AA] text-[13px] mb-6 max-w-xs mx-auto">
            Start by adding your first revenue to track your earnings
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150"
          >
            + Add Revenue
          </button>
        </div>
      )}
    </div>
  )
}
