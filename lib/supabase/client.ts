import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseConfig } from '@/lib/supabase/config'

export function createClient() {
  const config = getSupabaseConfig()
  if ('error' in config) throw new Error(config.error)

  return createBrowserClient(config.supabaseUrl, config.supabaseAnonKey, {
    cookieOptions: { secure: process.env.NODE_ENV === 'production' },
  })
}
