import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { RevenueEntry } from '@/types'

export async function getRevenue() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('revenue').select('*')
  if (error) throw error
  return data
}

export async function addRevenueEntry(entry: Partial<RevenueEntry>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('revenue').insert(entry).select().single()
  if (error) throw error
  return data
}
