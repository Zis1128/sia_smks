import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  MessageCircle, Search, Filter, X,
  CheckCircle2, AlertCircle, Clock,
  RefreshCw, Trash2, Send, Key,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface LogItem {
  id: number; no_hp: string; nama_penerima: string | null
  tipe: string; pesan: string
  status: 'pending' | 'sent' | 'failed'; status_color: string
  provider_response: string | null; sent_at: string | null
  created_at: string
}
interface Summary {
  total: number; sent: number; failed: number; pending: number; today: number
}
interface Props {
  logs: PaginatedData<LogItem>
  filters: Record<string, string>
  summary: Summary
}

const statusConfig = {
  sent:    { label: 'Terkirim', color: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  failed:  { label: 'Gagal',    color: 'bg-red-100 text-red-700',      icon: AlertCircle },
  pending: { label: 'Pending',  color: 'bg-amber-100 text-amber-700',  icon: Clock },
}

const tipeLabel: Record<string, string> = {
  absensi_masuk:   '📥 Masuk',
  absensi_pulang:  '📤 Pulang',
  tagihan:         '💰 Tagihan',
  pengingat_tagihan: '🔔 Pengingat',
  izin_disetujui:  '✅ Izin',
  info:            'ℹ️ Info',
}

// ─── Modal Test Kirim ─────────────────────────────────────────────────────────
function TestModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm]         = useState({ no_hp: '', pesan: 'Halo! Ini adalah pesan test dari SIA SMKS Islam YPI 2 Way Jepara. 👋' })
  const [processing, setProc]   = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    router.post('/superadmin/wa-log/test', form, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
              <Send className="w-4 h-4 text-green-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">Test Kirim WA</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nomor HP <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.no_hp}
              onChange={e => setForm(f => ({ ...f, no_hp: e.target.value }))}
              placeholder="08xxxxxxxxxx"
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Pesan</label>
            <textarea value={form.pesan}
              onChange={e => setForm(f => ({ ...f, pesan: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing || !form.no_hp}
              className="flex-1 h-10 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <Send className="w-4 h-4" /> Kirim Test
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function WaLogIndex({ logs, filters, summary }: Props) {
  const [search,      setSearch]  = useState(filters.search ?? '')
  const [filterSt,    setFilterSt]= useState(filters.status ?? '')
  const [filterTipe,  setFilterT] = useState(filters.tipe ?? '')
  const [filterDate,  setFilterD] = useState(filters.tanggal ?? '')
  const [testOpen,    setTest]    = useState(false)
  const [expanded,    setExpand]  = useState<number | null>(null)

  function applyFilter() {
    router.get('/superadmin/wa-log', {
      search:   search || undefined,
      status:   filterSt || undefined,
      tipe:     filterTipe || undefined,
      tanggal:  filterDate || undefined,
    }, { preserveState: true, replace: true })
  }

  const successRate = summary.total > 0
    ? Math.round((summary.sent / summary.total) * 100)
    : 0

  return (
    <AppLayout title="Log WhatsApp">
      <Head title="Log WhatsApp" />

      <PageHeader
        title="Log WhatsApp"
        description="Monitor pengiriman notifikasi WhatsApp via Fonnte"
        actions={
          <div className="flex gap-2">
            <button onClick={() => router.post('/superadmin/wa-log/clear-old')}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-50">
              <Trash2 className="w-4 h-4" /> Hapus Lama
            </button>
            <button onClick={() => setTest(true)}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium">
              <Send className="w-4 h-4" /> Test Kirim
            </button>
          </div>
        }
      />

      {/* Config reminder */}
      <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200">
        <div className="flex items-start gap-3">
          <Key className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Konfigurasi Fonnte</p>
            <p className="text-xs text-amber-700 mt-0.5">
              Pastikan <code className="bg-amber-100 px-1 rounded">FONNTE_API_KEY</code> dan <code className="bg-amber-100 px-1 rounded">FONNTE_SENDER</code> sudah diisi di file <code className="bg-amber-100 px-1 rounded">.env</code>.
              Daftarkan device WhatsApp di <a href="https://app.fonnte.com" target="_blank" rel="noreferrer" className="underline font-medium">app.fonnte.com</a>.
            </p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total',    value: summary.total,   color: 'text-gray-600 bg-gray-100' },
          { label: 'Hari Ini', value: summary.today,   color: 'text-blue-600 bg-blue-50' },
          { label: 'Terkirim', value: summary.sent,    color: 'text-green-600 bg-green-50' },
          { label: 'Gagal',    value: summary.failed,  color: 'text-red-600 bg-red-50' },
          { label: 'Pending',  value: summary.pending, color: 'text-amber-600 bg-amber-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', s.color)}>
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Success rate */}
      {summary.total > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-900">Tingkat Keberhasilan Pengiriman</p>
            <span className={cn('text-lg font-bold',
              successRate >= 90 ? 'text-green-600' : successRate >= 70 ? 'text-amber-600' : 'text-red-600'
            )}>{successRate}%</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${successRate}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-1.5">{summary.sent} dari {summary.total} pesan berhasil terkirim</p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-36">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilter()}
              placeholder="Cari nomor atau nama..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
          <input type="date" value={filterDate}
            onChange={e => setFilterD(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          <select value={filterTipe} onChange={e => setFilterT(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Tipe</option>
            {Object.entries(tipeLabel).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
          <select value={filterSt} onChange={e => setFilterSt(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Status</option>
            {Object.entries(statusConfig).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.status || filters.tipe || filters.tanggal) && (
            <button onClick={() => {
              setSearch(''); setFilterSt(''); setFilterT(''); setFilterD('')
              router.get('/superadmin/wa-log', {}, { preserveState: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-8">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Penerima</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Tipe</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Pesan</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Waktu</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <MessageCircle className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada log WhatsApp.</p>
                  </td>
                </tr>
              ) : (
                logs.data.map((log, idx) => {
                  const scfg  = statusConfig[log.status]
                  const SIcon = scfg.icon
                  return (
                    <>
                      <tr key={log.id}
                        className={cn('transition-colors cursor-pointer',
                          log.status === 'failed' ? 'bg-red-50/20 hover:bg-red-50/40' : 'hover:bg-gray-50/50'
                        )}
                        onClick={() => setExpand(expanded === log.id ? null : log.id)}>
                        <td className="px-4 py-2.5 text-sm text-gray-400">
                          {(logs.meta.current_page - 1) * logs.meta.per_page + idx + 1}
                        </td>
                        <td className="px-4 py-2.5">
                          <p className="text-sm font-medium text-gray-900">{log.nama_penerima ?? '-'}</p>
                          <p className="text-xs text-gray-400 font-mono">{log.no_hp}</p>
                        </td>
                        <td className="px-4 py-2.5 hidden sm:table-cell">
                          <span className="text-xs text-gray-600">
                            {tipeLabel[log.tipe] ?? log.tipe}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 hidden md:table-cell">
                          <p className="text-xs text-gray-600 line-clamp-2 max-w-56">{log.pesan}</p>
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                            <SIcon className="w-3 h-3" /> {scfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 hidden lg:table-cell text-xs text-gray-500">
                          {new Date(log.created_at).toLocaleString('id-ID', {
                            day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit'
                          })}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center justify-center gap-1">
                            {log.status === 'failed' && (
                              <button
                                onClick={e => { e.stopPropagation(); router.post(`/superadmin/wa-log/${log.id}/resend`, {}, { preserveScroll: true }) }}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                                title="Kirim Ulang">
                                <RefreshCw className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={e => { e.stopPropagation(); router.delete(`/superadmin/wa-log/${log.id}`, { preserveScroll: true }) }}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Hapus">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expanded === log.id && (
                        <tr key={`${log.id}-expand`} className="bg-gray-50/80">
                          <td colSpan={7} className="px-4 py-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div>
                                <p className="text-xs font-semibold text-gray-500 mb-1">ISI PESAN</p>
                                <pre className="text-xs text-gray-700 whitespace-pre-wrap bg-white p-3 rounded-lg border border-gray-200">
                                  {log.pesan}
                                </pre>
                              </div>
                              {log.provider_response && (
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 mb-1">RESPONSE FONNTE</p>
                                  <pre className="text-xs text-gray-600 bg-white p-3 rounded-lg border border-gray-200 overflow-auto max-h-32">
                                    {log.provider_response}
                                  </pre>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {logs.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">{logs.meta.from}–{logs.meta.to} dari {logs.meta.total} log</p>
            <div className="flex gap-1">
              {logs.links.prev && (
                <button onClick={() => router.get(logs.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {logs.links.next && (
                <button onClick={() => router.get(logs.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>

      <TestModal open={testOpen} onClose={() => setTest(false)} />
    </AppLayout>
  )
}
