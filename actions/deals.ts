import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { BrandDeal } from '@/types'

export async function getDeals() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('brand_deals').select('*')
  if (error) throw error
  return data
}

export async function createDeal(deal: Partial<BrandDeal>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('brand_deals').insert(deal).select().single()
  if (error) throw error
  return data
}

export async function moveDealStage(id: string, stage: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('brand_deals').update({ stage }).eq('id', id).select().single()
  if (error) throw error
  return data
}
