'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Plus, Trash2, Handshake } from 'lucide-react'

interface Deal {
  id: string
  brand_name: string
  stage: string
  amount: number
  created_at: string
}

const stages = ['outreach', 'negotiation', 'contract_sent', 'active', 'delivered', 'invoiced', 'paid', 'rejected']

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ brand_name: '', stage: 'outreach', amount: '' })

  useEffect(() => {
    fetchDeals()
  }, [])

  const fetchDeals = async () => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('brand_deals')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setDeals(data || [])
    } catch (error) {
      console.error('Error fetching deals:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('brand_deals')
        .insert([{ brand_name: formData.brand_name, stage: formData.stage, amount: parseFloat(formData.amount) || 0 }])

      if (error) throw error

      setFormData({ brand_name: '', stage: 'outreach', amount: '' })
      setShowForm(false)
      fetchDeals()
    } catch (error) {
      console.error('Error creating deal:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from('brand_deals').delete().eq('id', id)
      if (error) throw error
      fetchDeals()
    } catch (error) {
      console.error('Error deleting deal:', error)
    }
  }

  const handleStageChange = async (id: string, newStage: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('brand_deals')
        .update({ stage: newStage })
        .eq('id', id)
      if (error) throw error
      fetchDeals()
    } catch (error) {
      console.error('Error updating stage:', error)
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
          <h1 className="text-[24px] font-semibold text-white font-syne">Brand Deals</h1>
          <p className="text-[#A1A1AA] text-[14px] mt-1">Manage your brand partnerships and sponsorships</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4.5 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 w-full sm:w-auto"
        >
          + Add Deal
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 p-6 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Brand Name</label>
              <input
                type="text"
                value={formData.brand_name}
                onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#3A3A3A] transition-all"
                placeholder="Enter brand name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#A1A1AA] mb-2">Stage</label>
              <select
                value={formData.stage}
                onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white focus:outline-none focus:border-[#3A3A3A] transition-all"
              >
                {stages.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage.charAt(0).toUpperCase() + stage.slice(1).replace('_', ' ')}
                  </option>
                ))}
              </select>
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
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150 flex-1 sm:flex-none"
              >
                Create Deal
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
        {deals.map((deal) => (
          <div key={deal.id} className="p-5 bg-[#1C1C1C] border border-[#2A2A2A] rounded-xl hover:border-[#3A3A3A] transition-all duration-150 group">
            <h3 className="text-[16px] font-semibold text-white mb-2">{deal.brand_name}</h3>
            <p className="text-[#A1A1AA] text-[13px] mb-4">${deal.amount.toLocaleString()}</p>
            <div className="flex items-center justify-between">
              <select
                value={deal.stage}
                onChange={(e) => handleStageChange(deal.id, e.target.value)}
                className="px-3 py-2 bg-[#111111] border border-[#2A2A2A] rounded-lg text-white text-[13px] focus:outline-none focus:border-[#3A3A3A] transition-all"
              >
                {stages.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage.charAt(0).toUpperCase() + stage.slice(1).replace('_', ' ')}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleDelete(deal.id)}
                className="p-2 text-[#EF4444] hover:bg-[#EF4444]/10 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {deals.length === 0 && (
        <div className="bg-[#1C1C1C] border border-dashed border-[#2A2A2A] rounded-[14px] p-[52px] text-center">
          <div className="w-16 h-16 rounded-full bg-[#18181B] flex items-center justify-center mx-auto mb-4">
            <Handshake className="w-8 h-8 text-[#52525B]" />
          </div>
          <p className="text-white text-[15px] font-medium mb-2">No deals yet</p>
          <p className="text-[#A1A1AA] text-[13px] mb-6 max-w-xs mx-auto">
            Start by adding your first brand deal to track partnerships
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="px-5 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-[13px] font-medium rounded-lg transition-colors duration-150"
          >
            + Add Deal
          </button>
        </div>
      )}
    </div>
  )
}
