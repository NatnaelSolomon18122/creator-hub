import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { Task } from '@/types'

export async function getTasks() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('tasks').select('*')
  if (error) throw error
  return data
}

export async function createTask(task: Partial<Task>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('tasks').insert(task).select().single()
  if (error) throw error
  return data
}

export async function updateTask(id: string, task: Partial<Task>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('tasks').update(task).eq('id', id).select().single()
  if (error) throw error
  return data
}
