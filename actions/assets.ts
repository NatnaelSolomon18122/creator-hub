import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { Asset } from '@/types'

export async function getAssets() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('assets').select('*')
  if (error) throw error
  return data
}

export async function createAsset(asset: Partial<Asset>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('assets').insert(asset).select().single()
  if (error) throw error
  return data
}

export async function deleteAsset(id: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await supabase.from('assets').delete().eq('id', id)
  if (error) throw error
}
