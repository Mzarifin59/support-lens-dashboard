import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { ArrowDownRight, ArrowUpRight, ArrowUpRight as TrendIcon, CheckCircle2, Clock3, Inbox, LifeBuoy, TicketCheck } from 'lucide-react'
import { DashboardShell } from '@/components/dashboard-shell'
import { CategoryChart, VolumeChart } from '@/components/summary-charts'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'

type Search = Promise<{ start?: string; end?: string; product?: string; category?: string }>
type TicketRow = { id: number; ticket_code: string; product_id: number; category_id: number; status: string; created_at: string; first_response_at: string | null; resolved_at: string | null; products: { name: string } | null; categories: { name: string } | null }

function safeDate(value: string | undefined, fallback: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback
}
function durationHours(start: string, end: string | null) {
  return end ? Math.max(0, (new Date(end).getTime() - new Date(start).getTime()) / 3600000) : null
}
function formatDuration(hours: number | null) {
  if (hours === null || !Number.isFinite(hours)) return '—'
  if (hours >= 24) return `${(hours / 24).toFixed(1)} h`
  return `${hours.toFixed(1)} jam`
}
function dateLabel(date: string) {
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`))
}

export default async function SummaryPage({ searchParams }: { searchParams: Search }) {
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
  const [{ data: products }, { data: categories }, { data: settings }, ticketsResult] = await Promise.all([
    supabase.from('products').select('id, name').order('name'),
    supabase.from('categories').select('id, name').order('name'),
    supabase.from('dss_settings').select('target_first_response_hours, target_resolution_hours').limit(1).maybeSingle(),
    (async () => {
      let query = supabase.from('tickets').select('id, ticket_code, product_id, category_id, status, created_at, first_response_at, resolved_at, products(name), categories(name)').gte('created_at', `${start}T00:00:00.000Z`).lte('created_at', `${end}T23:59:59.999Z`).order('created_at', { ascending: true }).limit(1000)
      if (productId) query = query.eq('product_id', Number(productId))
      if (categoryId) query = query.eq('category_id', Number(categoryId))
      return query
    })(),
  ])
  const tickets = (ticketsResult.data ?? []) as unknown as TicketRow[]
  const active = tickets.filter((ticket) => ticket.status === 'OPEN' || ticket.status === 'IN_PROGRESS')
  const firstResponses = tickets.map((ticket) => durationHours(ticket.created_at, ticket.first_response_at)).filter((value): value is number => value !== null)
  const resolutions = tickets.map((ticket) => durationHours(ticket.created_at, ticket.resolved_at)).filter((value): value is number => value !== null)
  const avgFirstResponse = firstResponses.length ? firstResponses.reduce((sum, value) => sum + value, 0) / firstResponses.length : null
  const avgResolution = resolutions.length ? resolutions.reduce((sum, value) => sum + value, 0) / resolutions.length : null
  const responseTarget = Number(settings?.target_first_response_hours ?? 1)
  const resolutionTarget = Number(settings?.target_resolution_hours ?? 24)
  const resolved = tickets.filter((ticket) => ticket.resolved_at)
  const meetingTargets = resolved.filter((ticket) => {
    const response = durationHours(ticket.created_at, ticket.first_response_at)
    const resolution = durationHours(ticket.created_at, ticket.resolved_at)
    return response !== null && resolution !== null && response <= responseTarget && resolution <= resolutionTarget
  }).length
  const targetRate = resolved.length ? Math.round((meetingTargets / resolved.length) * 100) : null
  const dayMap = new Map<string, number>()
  for (const ticket of tickets) {
    const key = ticket.created_at.slice(0, 10)
    dayMap.set(key, (dayMap.get(key) ?? 0) + 1)
  }
  const dayCount = Math.max(1, Math.min(366, Math.ceil((new Date(`${end}T12:00:00`).getTime() - new Date(`${start}T12:00:00`).getTime()) / 86400000) + 1))
  const dailyData = Array.from({ length: dayCount }, (_, index) => {
    const day = new Date(`${start}T12:00:00`)
    day.setDate(day.getDate() + index)
    const key = day.toISOString().slice(0, 10)
    return { label: index % 5 === 0 || index === 29 ? dateLabel(key) : '', tickets: dayMap.get(key) ?? 0 }
  })
  const categoryMap = new Map<string, number>()
  for (const ticket of tickets) {
    const name = ticket.categories?.name ?? 'Tanpa kategori'
    categoryMap.set(name, (categoryMap.get(name) ?? 0) + 1)
  }
  const categoryData = Array.from(categoryMap, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
  const topCategory = categoryData[0]
  const activeShare = tickets.length ? Math.round((active.length / tickets.length) * 100) : 0
  const startLabel = dateLabel(start)
  const endLabel = dateLabel(end)

  return <DashboardShell fullName={profile.full_name || user.email || 'Pengguna'} role={profile.role}>
    <div className="page-heading"><div><div className="page-kicker"><span className="heading-kicker-line" />OVERVIEW <span className="kicker-slash">/</span> ANALYTICS</div><h1>Ringkasan</h1><p>Pantau performa dukungan dan tren tiket dalam satu pandangan.</p></div><div className="updated-pill"><span className="status-dot" />Data aktual <span className="updated-separator">·</span> {endLabel}</div></div>
    <form className="filter-bar" action="/ringkasan"><div className="filter-title"><span className="filter-title-icon"><Clock3 size={15} /></span><div><strong>Filter data</strong><small>Atur rentang dan dimensi analisis</small></div></div><div className="filter-fields"><div className="filter-field"><label htmlFor="start">Dari tanggal</label><input id="start" name="start" type="date" defaultValue={start} /></div><span className="filter-date-separator">—</span><div className="filter-field"><label htmlFor="end">Sampai tanggal</label><input id="end" name="end" type="date" defaultValue={end} /></div><div className="filter-field"><label htmlFor="product">Produk</label><select id="product" name="product" defaultValue={productId}><option value="">Semua produk</option>{(products ?? []).map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}</select></div><div className="filter-field"><label htmlFor="category">Kategori</label><select id="category" name="category" defaultValue={categoryId}><option value="">Semua kategori</option>{(categories ?? []).map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></div><button type="submit" className="filter-submit">Terapkan filter <TrendIcon size={14} /></button></div></form>
    <section className="kpi-grid" aria-label="Indikator utama">
      <KpiCard label="Total tiket" value={tickets.length.toLocaleString('id-ID')} note={`Periode ${startLabel} – ${endLabel}`} icon={Inbox} accent="blue" />
      <KpiCard label="Tiket aktif" value={active.length.toLocaleString('id-ID')} note={`${activeShare}% dari seluruh tiket`} icon={TicketCheck} accent="slate" trend={`${tickets.filter((ticket) => ticket.status === 'OPEN').length} open`} />
      <KpiCard label="Rata-rata respons" value={formatDuration(avgFirstResponse)} note={`Target ≤ ${responseTarget} jam`} icon={Clock3} accent="blue" />
      <KpiCard label="Waktu penyelesaian" value={formatDuration(avgResolution)} note={`Target ≤ ${resolutionTarget} jam`} icon={CheckCircle2} accent="slate" />
      <KpiCard label="Sesuai target" value={targetRate === null ? '—' : `${targetRate}%`} note={resolved.length ? `Dari ${resolved.length} tiket selesai` : 'Belum ada tiket selesai'} icon={LifeBuoy} accent={targetRate !== null && targetRate < 70 ? 'red' : 'blue'} />
    </section>
    <section className="dashboard-grid"><article className="panel volume-panel"><div className="panel-heading"><div><p className="panel-eyebrow">TREN TIKET</p><h2>Volume tiket harian</h2><p className="panel-description">Tiket yang dibuat dalam rentang terpilih</p></div><Badge className="subtle-badge">30 hari</Badge></div><div className="chart-legend"><span className="legend-dot" />Tiket masuk <span className="legend-period">{startLabel} — {endLabel}</span></div><div className="volume-chart"><Suspense fallback={<div className="chart-loading" /> }><VolumeChart data={dailyData} /></Suspense></div><div className="panel-footnote"><span>Berbasis tanggal tiket dibuat</span><span>{tickets.length} total tiket</span></div></article>
      <article className="panel insight-panel"><div className="panel-heading"><div><p className="panel-eyebrow">SIGNAL DESK</p><h2>Sorotan periode</h2></div><span className="insight-mark"><ActivityIcon /></span></div><div className="insight-content"><div className="insight-row"><span className="insight-label">Kategori teratas</span><div className="insight-value"><strong>{topCategory?.name ?? 'Belum tersedia'}</strong><span>{topCategory ? `${topCategory.count} tiket · ${tickets.length ? Math.round(topCategory.count / tickets.length * 100) : 0}% volume` : 'Belum ada data pada filter ini'}</span></div></div><div className="insight-divider" /><div className="insight-row"><span className="insight-label">Tiket aktif</span><div className="insight-value"><strong>{active.length} tiket <span className="insight-muted">sedang ditangani</span></strong><span>{tickets.filter((ticket) => ticket.status === 'IN_PROGRESS').length} dalam proses <span className="footer-dot">·</span> {tickets.filter((ticket) => ticket.status === 'OPEN').length} belum dimulai</span></div></div><div className="insight-divider" /><div className="insight-callout"><span className="callout-icon"><ArrowUpRight size={16} /></span><span>{topCategory ? `${topCategory.name} menyumbang volume tertinggi pada periode ini.` : 'Coba ubah filter untuk melihat tren dan kategori tiket.'}</span></div></div></article></section>
    <section className="bottom-grid"><article className="panel category-panel"><div className="panel-heading"><div><p className="panel-eyebrow">KOMPOSISI</p><h2>Tiket berdasarkan kategori</h2><p className="panel-description">Distribusi tiket pada periode terpilih</p></div><span className="panel-count">{categoryData.length} kategori</span></div>{categoryData.length ? <CategoryChart data={categoryData} /> : <div className="chart-empty">Belum ada data kategori pada filter ini.</div>}<div className="panel-footnote"><span>Diurutkan berdasarkan volume tiket</span><span>{categoryData.length} kategori aktif</span></div></article><article className="panel status-panel"><div className="panel-heading"><div><p className="panel-eyebrow">STATUS OPERASIONAL</p><h2>Kondisi antrean</h2><p className="panel-description">Ringkasan status tiket terpilih</p></div><span className="status-panel-icon"><TicketCheck size={17} /></span></div><div className="status-list">{[['OPEN', 'Baru masuk'], ['IN_PROGRESS', 'Dalam proses'], ['ON_HOLD', 'Ditahan'], ['CLOSED', 'Selesai']].map(([status, label]) => { const count = tickets.filter((ticket) => ticket.status === status).length; const percent = tickets.length ? Math.round(count / tickets.length * 100) : 0; return <div className="status-row" key={status}><div className="status-row-label"><span className={`status-bullet status-${status.toLowerCase()}`} /><span>{label}</span><strong>{count}</strong></div><div className="status-track"><span style={{ width: `${percent}%` }} /></div></div>})}</div><div className="status-panel-foot"><span>Persentase dari total tiket pada periode</span><span><ArrowDownRight size={14} />{active.length} aktif</span></div></article></section>
  </DashboardShell>
}

function ActivityIcon() { return <ArrowUpRight size={17} /> }
function KpiCard({ label, value, note, icon: Icon, accent, trend }: { label: string; value: string; note: string; icon: React.ComponentType<{ size?: number }>; accent: string; trend?: string }) {
  return <article className="kpi-card"><div className={`kpi-icon kpi-${accent}`}><Icon size={17} /></div><div className="kpi-main"><span className="kpi-label">{label}</span><strong className="kpi-value">{value}</strong><span className="kpi-note">{note}</span></div>{trend && <span className="kpi-trend">{trend}</span>}</article>
}
