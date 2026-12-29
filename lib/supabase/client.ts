import { createBrowserClient } from '@supabase/ssr'

const expectedProjectRef = 'fnkagtohsbqsfaijzonf'

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Konfigurasi Supabase tidak lengkap. Periksa NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.')
  }

  let projectHost: string
  try {
    projectHost = new URL(supabaseUrl).hostname.split('.')[0]
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL bukan URL yang valid.')
  }

  if (projectHost !== expectedProjectRef) {
    throw new Error(`NEXT_PUBLIC_SUPABASE_URL menunjuk ke project ${projectHost}, bukan ${expectedProjectRef}. Perbarui NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY untuk project yang benar.`)
  }

  return createBrowserClient(
    supabaseUrl,
    supabaseAnonKey,
    { cookieOptions: { secure: process.env.NODE_ENV === 'production' } },
  )
}
