import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: { secure: process.env.NODE_ENV === 'production' },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const { data: { user } } = await supabase.auth.getUser()
  const pathname = request.nextUrl.pathname

  if (pathname === '/login') {
    if (user) {
      const destination = request.nextUrl.clone()
      destination.pathname = '/ringkasan'
      return NextResponse.redirect(destination)
    }
    return response
  }

  if (!user) {
    const destination = request.nextUrl.clone()
    destination.pathname = '/login'
    destination.searchParams.set('next', pathname)
    return NextResponse.redirect(destination)
  }

  const { data: profile, error } = await supabase
    .from('users')
    .select('role, full_name')
    .eq('id', user.id)
    .maybeSingle()

  if (error || !profile) {
    const destination = request.nextUrl.clone()
    destination.pathname = '/login'
    destination.search = ''
    destination.searchParams.set('error', 'profile')
    return NextResponse.redirect(destination)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
