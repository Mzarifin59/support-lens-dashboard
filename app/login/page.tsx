'use client'

import { Suspense, useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Activity, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  return <Suspense fallback={<main className="login-page"><div className="login-form-side"><p className="login-note">Memuat formulir masuk…</p></div></main>}><LoginForm /></Suspense>
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })

      if (authError) {
        if (authError.status === 429) {
          setError('Terlalu banyak percobaan. Coba lagi sebentar.')
        } else if (authError.code === 'invalid_credentials') {
          setError('Email atau password tidak sesuai.')
        } else {
          setError(authError.message)
        }
        return
      }

      const next = searchParams.get('next')
      router.replace(next?.startsWith('/') && !next.startsWith('//') ? next : '/ringkasan')
      router.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Terjadi kesalahan saat masuk.')
    } finally {
      setBusy(false)
    }
  }

  const profileError = searchParams.get('error') === 'profile'
  const supabaseConfigError = searchParams.get('error') === 'supabase-config'

  return (
    <main className="login-page">
      <section className="login-aside" aria-label="SupportLens overview">
        <div className="login-brand"><span className="brand-mark"><Activity size={19} strokeWidth={2.5} /></span><span>SupportLens</span></div>
        <div className="aside-copy">
          <p className="eyebrow">SUPPORT OPERATIONS INTELLIGENCE</p>
          <h1>Setiap tiket punya cerita.<br /><span>Lihat gambaran besarnya.</span></h1>
          <p className="aside-description">Satu ruang untuk memahami performa dukungan, menemukan pola, dan menentukan prioritas berikutnya.</p>
        </div>
        <div className="aside-footer"><span className="status-dot" />Sistem analitik dukungan <span className="aside-divider">/</span> Indonesia</div>
        <div className="login-grid" aria-hidden="true" />
      </section>
      <section className="login-form-side">
        <div className="mobile-brand"><span className="brand-mark"><Activity size={18} strokeWidth={2.5} /></span><span>SupportLens</span></div>
        <div className="login-card">
          <div className="login-heading"><p className="eyebrow">SELAMAT DATANG KEMBALI</p><h2>Masuk ke akun Anda</h2><p>Gunakan akun SupportLens yang telah disiapkan.</p></div>
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-field"><Label htmlFor="email">Email</Label><div className="input-with-icon"><Mail size={17} aria-hidden="true" /><Input id="email" type="email" autoComplete="username" placeholder="nama@perusahaan.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div></div>
            <div className="form-field"><div className="label-row"><Label htmlFor="password">Password</Label></div><div className="input-with-icon"><LockKeyhole size={17} aria-hidden="true" /><Input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" className="password-toggle" aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
            {(error || profileError || supabaseConfigError) && <p className="form-error" role="alert">{error || (supabaseConfigError ? 'Autentikasi Supabase belum dikonfigurasi untuk project yang benar.' : 'Akun ini belum memiliki profil akses SupportLens. Hubungi administrator.')}</p>}
            <Button type="submit" disabled={busy} className="login-submit">{busy ? 'Memeriksa akun…' : <>Masuk <ArrowRight size={17} /></>}</Button>
          </form>
          <p className="login-note"><LockKeyhole size={14} /> Akses dilindungi autentikasi dan kebijakan Supabase.</p>
        </div>
        <footer className="login-copyright">© 2026 SupportLens <span>•</span> Decision Support System</footer>
      </section>
    </main>
  )
}
