import { redirect } from 'next/navigation'
import { ArrowDownWideNarrow, Info, ShieldCheck, TicketCheck } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard-shell'
import { PriorityList } from '@/components/priority-list'
import { createClient } from '@/lib/supabase/server'

type Search = Promise<{ start?: string; end?: string; product?: string; category?: string }>
type ScoreRow = { ticket_id: number; score: number | string; label: string; contributions: Record<string, number> | null; calculated_at: string; tickets: { id: number; ticket_code: string; status: string; urgency: string; created_at: string; products: { name: string; criticality: number } | null; categories: { name: string } | null } | null }

function safeDate(value: string | undefined, fallback: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback
}
function dateLabel(value: string) {
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`))
}

export default async function PriorityPage({ searchParams }: { searchParams: Search }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('users').select('role, full_name').eq('id', user.id).maybeSingle()
  if (!profile) redirect('/login?error=profile')

  const today = new Date()
  const defaultEnd = today.toISOString().slice(0, 10)
  const defaultStartDate = new Date(today)
  defaultStartDate.setDate(defaultStartDate.getDate() - 29)
  const params = await searchParams
  const start = safeDate(params.start, defaultStartDate.toISOString().slice(0, 10))
  const end = safeDate(params.end, defaultEnd)
  const productId = params.product || ''
  const categoryId = params.category || ''
  const [{ data: products }, { data: categories }, { data: scoreRows, error }] = await Promise.all([
    supabase.from('products').select('id, name').order('name'),
    supabase.from('categories').select('id, name').order('name'),
    (async () => {
      let query = supabase.from('priority_scores').select('ticket_id, score, label, contributions, calculated_at, tickets!inner(id, ticket_code, status, urgency, created_at, products(name, criticality), categories(name))').in('tickets.status', ['OPEN', 'IN_PROGRESS']).gte('tickets.created_at', `${start}T00:00:00.000Z`).lte('tickets.created_at', `${end}T23:59:59.999Z`).order('score', { ascending: false }).limit(1000)
      if (productId) query = query.eq('tickets.product_id', Number(productId))
      if (categoryId) query = query.eq('tickets.category_id', Number(categoryId))
      return query
    })(),
  ])
  const rows = (scoreRows ?? []) as unknown as ScoreRow[]
  const activeRows = rows.filter((row) => row.tickets && ['OPEN', 'IN_PROGRESS'].includes(row.tickets.status))
  activeRows.sort((a, b) => Number(b.score) - Number(a.score) || new Date(a.tickets!.created_at).getTime() - new Date(b.tickets!.created_at).getTime())
  const items = activeRows.map((row) => ({ id: row.ticket_id, code: row.tickets!.ticket_code, product: row.tickets!.products?.name ?? '—', category: row.tickets!.categories?.name ?? '—', status: row.tickets!.status, urgency: row.tickets!.urgency, createdAt: row.tickets!.created_at, score: Number(row.score), label: row.label, contributions: row.contributions ?? {} }))
  const critical = items.filter((item) => item.label === 'CRITICAL').length
  const high = items.filter((item) => item.label === 'HIGH').length

  return <DashboardShell fullName={profile.full_name || user.email || 'Pengguna'} role={profile.role}>
    <div className="page-heading"><div><div className="page-kicker"><span className="heading-kicker-line" />WORK QUEUE <span className="kicker-slash">/</span> PRIORITY</div><h1>Prioritas tiket</h1><p>Daftar tiket aktif yang diurutkan berdasarkan skor SAW tersimpan.</p></div><div className="priority-method"><span className="method-icon"><ArrowDownWideNarrow size={15} /></span><span>Metode <strong>SAW</strong></span></div></div>
    <form className="filter-bar priority-filter" action="/prioritas"><div className="filter-title"><span className="filter-title-icon"><TicketCheck size={15} /></span><div><strong>Filter antrean</strong><small>Tiket aktif dan skor prioritas</small></div></div><div className="filter-fields"><div className="filter-field"><label htmlFor="start">Dari tanggal</label><input id="start" name="start" type="date" defaultValue={start} /></div><span className="filter-date-separator">—</span><div className="filter-field"><label htmlFor="end">Sampai tanggal</label><input id="end" name="end" type="date" defaultValue={end} /></div><div className="filter-field"><label htmlFor="product">Produk</label><select id="product" name="product" defaultValue={productId}><option value="">Semua produk</option>{(products ?? []).map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}</select></div><div className="filter-field"><label htmlFor="category">Kategori</label><select id="category" name="category" defaultValue={categoryId}><option value="">Semua kategori</option>{(categories ?? []).map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></div><button type="submit" className="filter-submit">Terapkan filter <ArrowDownWideNarrow size={14} /></button></div></form>
    <section className="priority-overview"><div className="priority-overview-main"><span className="priority-overview-icon"><TicketCheck size={20} /></span><div><span className="overview-caption">TIKET AKTIF DENGAN SKOR</span><strong>{items.length.toLocaleString('id-ID')}</strong><span className="overview-detail">{dateLabel(start)} — {dateLabel(end)}</span></div></div><div className="overview-separator" /><div className="overview-stat"><span className="critical-dot" /><div><span>Kritis</span><strong>{critical}</strong></div></div><div className="overview-stat"><span className="high-dot" /><div><span>Tinggi</span><strong>{high}</strong></div></div><div className="overview-note"><ShieldCheck size={15} /><span>Skor dan kontribusi dari Supabase</span></div></section>
    <section className="panel priority-panel"><div className="panel-heading priority-panel-heading"><div><p className="panel-eyebrow">LIVE WORK QUEUE</p><h2>Antrean prioritas</h2><p className="panel-description">Tiket OPEN dan IN_PROGRESS · skor tertinggi ditangani lebih dahulu</p></div><span className="priority-count-pill">{items.length} tiket</span></div>
      <div className="priority-column-head"><span>URUTAN / ID TIKET</span><span>PRODUK / KATEGORI</span><span>UMUR</span><span>URGENSI</span><span>SKOR SAW</span><span>LABEL</span><span className="sr-only">Rincian</span></div>
      {error ? <div className="priority-error" role="alert"><Info size={17} /><span>Daftar prioritas tidak dapat dimuat. Pastikan akun memiliki akses baca ke priority_scores dan tickets.</span></div> : <PriorityList items={items} />}
    </section>
    <div className="priority-footnote"><span><Info size={15} /> Hanya tiket yang memiliki skor tersimpan ditampilkan.</span><span>Tombol hitung ulang tersedia pada tahap berikutnya.</span></div>
  </DashboardShell>
}
