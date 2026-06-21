const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://uoogutscaxtyhmifsuiq.supabase.co'
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvb2d1dHNjYXh0eWhtaWZzdWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE4NDg5NzEsImV4cCI6MjA5NzQyNDk3MX0.7bv1yDG8mxHN3NKgxmeG-Lp2_R_3FxiwRYC503oSYfo'

import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY)
}
