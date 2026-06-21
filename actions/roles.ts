import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { CustomRole } from '@/types'

export async function getRoles() {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('custom_roles').select('*')
  if (error) throw error
  return data
}

export async function createRole(role: Partial<CustomRole>) {
  const supabase = await createServerSupabaseClient()
  const { data, error } = await supabase.from('custom_roles').insert(role).select().single()
  if (error) throw error
  return data
}

export async function assignRole(userId: string, roleId: string) {
  const supabase = await createServerSupabaseClient()
  const { error } = await supabase.from('profiles').update({ custom_role_id: roleId }).eq('id', userId)
  if (error) throw error
}
