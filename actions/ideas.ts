import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { Idea } from '@/types'

export async function getIdeas() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('ideas').select('*')
  if (error) throw error
  return data
}

export async function createIdea(idea: Partial<Idea>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('ideas').insert(idea).select().single()
  if (error) throw error
  return data
}

export async function updateIdea(id: string, idea: Partial<Idea>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('ideas').update(idea).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteIdea(id: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await supabase.from('ideas').delete().eq('id', id)
  if (error) throw error
}
