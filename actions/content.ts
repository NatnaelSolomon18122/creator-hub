import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { Content } from '@/types'

export async function getContent() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('content').select('*')
  if (error) throw error
  return data
}

export async function createContent(content: Partial<Content>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('content').insert(content).select().single()
  if (error) throw error
  return data
}

export async function updateContentStage(id: string, stage: string) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('content').update({ stage }).eq('id', id).select().single()
  if (error) throw error
  return data
}
