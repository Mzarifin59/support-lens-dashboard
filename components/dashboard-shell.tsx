'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Activity, BarChart3, ChevronDown, CircleHelp, LayoutDashboard, LogOut, Settings2, ShieldCheck, TicketCheck } from 'lucide-react'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const navItems = [
  { label: 'Ringkasan', href: '/ringkasan', icon: LayoutDashboard },
  { label: 'Prioritas tiket', href: '/prioritas', icon: TicketCheck },
]
const laterItems = [
  { label: 'Analisis tiket', icon: BarChart3 },
  { label: 'Layanan bermasalah', icon: Activity },
  { label: 'Beban kerja dan shift', icon: BarChart3 },
]

export function DashboardShell({ children, fullName, role }: { children: React.ReactNode; fullName: string; role: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const roleLabel = role === 'admin' ? 'Admin' : role === 'supervisor' ? 'Supervisor' : 'Staff'

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/login')
    router.refresh()
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <Link className="brand-lockup" href="/ringkasan"><span className="brand-mark"><Activity size={18} strokeWidth={2.5} /></span><span>Support<span className="brand-light">Lens</span></span></Link>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Navigasi utama">
          <div className="nav-group-label">ANALYTICS</div>
          {navItems.map(({ label, href, icon: Icon }) => <Link key={href} href={href} className={`nav-item ${pathname === href ? 'active' : ''}`} aria-current={pathname === href ? 'page' : undefined}><Icon size={17} strokeWidth={1.9} /><span>{label}</span>{pathname === href && <span className="nav-active-dot" />}</Link>)}
          <div className="nav-group-label nav-label-spaced">WORKSPACE</div>
          {laterItems.map(({ label, icon: Icon }) => <div key={label} className="nav-item nav-disabled" aria-disabled="true" title="Tersedia pada tahap berikutnya"><Icon size={17} strokeWidth={1.9} /><span>{label}</span></div>)}
          <div className="nav-group-label nav-label-spaced">PREFERENSI</div>
          <div className="nav-item nav-disabled" aria-disabled="true"><Settings2 size={17} strokeWidth={1.9} /><span>Pengaturan DSS</span></div>
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={17} /></span><div><strong>Butuh bantuan?</strong><p>Hubungi administrator workspace.</p></div></div><div className="sidebar-meta"><span>SupportLens DSS</span><span>v1.0.0</span></div></div>
      </aside>
      <div className="main-column">
        <header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="crumb-separator">/</span><strong>{pathname === '/prioritas' ? 'Prioritas tiket' : 'Ringkasan'}</strong></div><div className="topbar-actions"><span className="live-status"><span className="status-dot" />Live data</span><span className="topbar-divider" /><button className="user-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen}><span className="avatar">{fullName.trim().slice(0, 1).toUpperCase() || 'S'}</span><span className="user-details"><strong>{fullName || 'Pengguna'}</strong><span><ShieldCheck size={12} />{roleLabel}</span></span><ChevronDown size={15} className={menuOpen ? 'chevron-open' : ''} /></button>{menuOpen && <div className="user-menu"><button type="button" onClick={signOut}><LogOut size={15} />Keluar</button></div>}</div></header>
        <main className="page-content">{children}</main>
        <footer className="app-footer"><span>SupportLens <span className="footer-dot">·</span> Decision Support System</span><span>Data diperbarui secara langsung dari Supabase</span></footer>
      </div>
    </div>
  )
}
