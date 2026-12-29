export const expectedSupabaseProjectRef = 'fnkagtohsbqsfaijzonf'

export type SupabaseConfig =
  | { supabaseUrl: string; supabaseAnonKey: string }
  | { error: string }

export function getSupabaseConfig(): SupabaseConfig {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      error:
        'Konfigurasi Supabase tidak lengkap. Periksa NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY.',
    }
  }

  try {
    const parsedUrl = new URL(supabaseUrl)
    if (
      parsedUrl.protocol !== 'https:' ||
      parsedUrl.hostname !== `${expectedSupabaseProjectRef}.supabase.co`
    ) {
      return {
        error: `NEXT_PUBLIC_SUPABASE_URL harus menunjuk ke project ${expectedSupabaseProjectRef}. Periksa juga NEXT_PUBLIC_SUPABASE_ANON_KEY.`,
      }
    }
  } catch {
    return { error: 'NEXT_PUBLIC_SUPABASE_URL bukan URL yang valid.' }
  }

  return { supabaseUrl, supabaseAnonKey }
}
