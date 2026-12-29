import { Badge } from '@/components/ui/badge'
import { ChevronRight, Clock3 } from 'lucide-react'

type ContributionMap = Record<string, number>
type PriorityItem = {
  id: number
  code: string
  product: string
  category: string
  status: string
  urgency: string
  createdAt: string
  score: number
  label: string
  contributions: ContributionMap
}

const criterionNames: Record<string, string> = {
  C1: 'Umur tiket',
  C2: 'Urgensi',
  C3: 'Menunggu respons',
  C4: 'Dibuka ulang',
  C5: 'Kekritisan produk',
}
const labelNames: Record<string, string> = { CRITICAL: 'Kritis', HIGH: 'Tinggi', MEDIUM: 'Sedang', LOW: 'Rendah' }

function ageLabel(date: string) {
  const hours = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 3600000))
  return hours < 24 ? `${hours} jam` : `${Math.floor(hours / 24)} hari`
}

export function PriorityList({ items }: { items: PriorityItem[] }) {
  if (!items.length) return <div className="empty-state"><span className="empty-icon"><Clock3 size={20} /></span><strong>Belum ada tiket prioritas</strong><p>Skor yang tersimpan belum memiliki tiket aktif pada filter ini.</p></div>

  return <div className="priority-list-wrap"><div className="priority-list-head"><span>DAFTAR TIKET AKTIF</span><span>{items.length} tiket dengan skor tersimpan</span></div><div className="priority-list">{items.map((item, index) => <details className="priority-item" key={item.id}><summary className="priority-summary"><span className="priority-rank">{String(index + 1).padStart(2, '0')}</span><span className="ticket-code">{item.code}</span><span className="priority-product"><strong>{item.product}</strong><small>{item.category}</small></span><span className="priority-age"><Clock3 size={13} />{ageLabel(item.createdAt)}</span><span className="priority-urgency">{item.urgency === 'HIGH' ? 'Tinggi' : item.urgency === 'MEDIUM' ? 'Sedang' : 'Rendah'}</span><span className="priority-score">{item.score.toFixed(2)}</span><Badge className={`priority-badge badge-${item.label.toLowerCase()}`}>{labelNames[item.label] ?? item.label}</Badge><span className="priority-expand"><ChevronRight size={16} /></span></summary><div className="contribution-panel"><div className="contribution-title"><span>Kontribusi kriteria</span><span>Skor akhir <strong>{item.score.toFixed(4)}</strong></span></div><div className="contribution-grid">{Object.entries(criterionNames).map(([key, name]) => <div className="contribution-cell" key={key}><span>{key}</span><span>{name}</span><strong>{(item.contributions[key] ?? 0).toFixed(4)}</strong></div>)}</div><div className="contribution-note">Setiap nilai merupakan kontribusi berbobot yang tersimpan untuk tiket ini.</div></div></details>)}</div></div>
}
