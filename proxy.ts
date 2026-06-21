const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://uoogutscaxtyhmifsuiq.supabase.co'
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvb2d1dHNjYXh0eWhtaWZzdWlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE4NDg5NzEsImV4cCI6MjA5NzQyNDk3MX0.7bv1yDG8mxHN3NKgxmeG-Lp2_R_3FxiwRYC503oSYfo'

import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() { return request.cookies.getAll() },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options)
        })
      },
    },
  })
  const { data: { user } } = await supabase.auth.getUser()
  const url = request.nextUrl.clone()
  if (!user && url.pathname.startsWith('/dashboard')) {
    url.pathname = '/auth/login'
    return NextResponse.redirect(url)
  }
  if (user && url.pathname.startsWith('/auth')) {
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }
  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
