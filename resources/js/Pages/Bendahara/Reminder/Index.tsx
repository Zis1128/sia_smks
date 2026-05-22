import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  MessageCircle, Send, AlertCircle, Clock,
  CheckCircle2, ChevronDown, Zap, Bell,
  Filter, X, PhoneCall,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface KelasOpt { id: number; nama: string }
interface TagihanItem {
  id: number; kode: string
  nama_siswa: string | null; no_hp_ortu: string | null
  jenis: string | null; nama_bulan: string
  sisa_format: string; jatuh_tempo: string | null
  jatuh_tempo_label: string | null; is_overdue: boolean
  sudah_kirim_hari_ini: boolean
}
interface LogItem {
  id: number; no_hp: string; tipe: string; pesan: string
  status: string; created_at: string
  siswa: { nama_lengkap: string } | null
  tagihan: { jenis_pembayaran: { nama: string } | null } | null
}
interface Summary {
  total_hari: number; total_minggu: number
  belum_lunas: number; overdue: number
}
interface Props {
  tagihan: TagihanItem[]
  kelas: KelasOpt[]
  logs: PaginatedData<LogItem>
  filters: Record<string, string>
  summary: Summary
}

const tipeConfig = {
  jatuh_tempo: { label: 'H-3 Jatuh Tempo', color: 'bg-amber-100 text-amber-700' },
  terlambat:   { label: 'Terlambat',        color: 'bg-red-100 text-red-700'    },
  manual:      { label: 'Manual',           color: 'bg-blue-100 text-blue-700'  },
}

// ─── Preview Pesan Modal ──────────────────────────────────────────────────────
function PreviewModal({ open, onClose, tagihan }: {
  open: boolean; onClose: () => void; tagihan: TagihanItem | null
}) {
  if (!open || !tagihan) return null
  const pesan = `📢 *INFORMASI TAGIHAN*\n\nYth. Orang Tua/Wali *${tagihan.nama_siswa}*,\n\nBerikut tagihan yang belum diselesaikan:\n\n📋 Jenis : ${tagihan.jenis} ${tagihan.nama_bulan ? `— ${tagihan.nama_bulan}` : ''}\n💰 Sisa  : *${tagihan.sisa_format}*\n🔑 Kode  : ${tagihan.kode}\n\nSilakan segera melakukan pembayaran.\n📍 SMKS Islam YPI 2 Way Jepara\n_Pesan otomatis, tidak perlu dibalas._`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">Preview Pesan WA</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>
        <div className="p-5">
          <div className="bg-green-50 rounded-2xl rounded-tl-none p-3 text-xs text-gray-800 whitespace-pre-wrap leading-relaxed border border-green-200">
            {pesan}
          </div>
          <p className="text-[10px] text-gray-400 mt-2 text-center">
            Akan dikirim ke: {tagihan.no_hp_ortu || 'No. HP belum diisi'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function ReminderIndex({ tagihan, kelas, logs, filters, summary }: Props) {
  const [selectedKelas,   setSelectedKelas]   = useState(filters.kelas_id ?? '')
  const [selectedIds,     setSelectedIds]     = useState<number[]>([])
  const [previewTagihan,  setPreviewTagihan]  = useState<TagihanItem | null>(null)
  const [filterTipe,      setFilterTipe]      = useState(filters.tipe ?? '')
  const [processing,      setProcessing]      = useState<string | null>(null)

  function loadKelas(kelasId: string) {
    setSelectedKelas(kelasId)
    setSelectedIds([])
    router.get('/bendahara/reminder', { kelas_id: kelasId || undefined }, {
      preserveState: true, replace: true,
    })
  }

  function toggleSelect(id: number) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  function selectAll() {
    const ids = tagihan.filter(t => !t.sudah_kirim_hari_ini).map(t => t.id)
    setSelectedIds(ids.length === selectedIds.length ? [] : ids)
  }

  function sendManual() {
    if (!selectedIds.length) return
    setProcessing('manual')
    router.post('/bendahara/reminder/manual', { tagihan_ids: selectedIds }, {
      onSuccess: () => { setSelectedIds([]); setProcessing(null) },
      onFinish:  () => setProcessing(null),
    })
  }

  function sendKelas() {
    if (!selectedKelas) return
    if (!confirm('Kirim reminder ke semua tagihan belum lunas di kelas ini?')) return
    setProcessing('kelas')
    router.post('/bendahara/reminder/kelas', { kelas_id: selectedKelas }, {
      onSuccess: () => setProcessing(null),
      onFinish:  () => setProcessing(null),
    })
  }

  function sendJatuhTempo() {
    if (!confirm('Kirim reminder H-3 jatuh tempo ke semua tagihan?')) return
    setProcessing('jatuh_tempo')
    router.post('/bendahara/reminder/jatuh-tempo', {}, {
      onSuccess: () => setProcessing(null),
      onFinish:  () => setProcessing(null),
    })
  }

  function sendTerlambat() {
    if (!confirm('Kirim reminder ke semua tagihan yang sudah terlambat?')) return
    setProcessing('terlambat')
    router.post('/bendahara/reminder/terlambat', {}, {
      onSuccess: () => setProcessing(null),
      onFinish:  () => setProcessing(null),
    })
  }

  return (
    <AppLayout title="Reminder Tagihan">
      <Head title="Reminder Tagihan WA" />

      <PageHeader
        title="Reminder Tagihan WA"
        description="Kirim pengingat pembayaran otomatis via WhatsApp"
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Terkirim Hari Ini', value: summary.total_hari,  color: 'text-green-600 bg-green-50',  icon: CheckCircle2 },
          { label: 'Minggu Ini',        value: summary.total_minggu,color: 'text-blue-600 bg-blue-50',    icon: MessageCircle },
          { label: 'Belum Lunas',       value: summary.belum_lunas, color: 'text-amber-600 bg-amber-50',  icon: Clock },
          { label: 'Terlambat',         value: summary.overdue,     color: 'text-red-600 bg-red-50',      icon: AlertCircle },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={cn('text-2xl font-bold', s.color.split(' ')[0])}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Kiri — Kirim Reminder */}
        <div className="lg:col-span-2 space-y-4">

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" /> Kirim Otomatis
            </h3>
            <div className="space-y-2">
              <button onClick={sendJatuhTempo} disabled={!!processing}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 transition-colors disabled:opacity-50">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-amber-600" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-amber-800">Reminder H-3 Jatuh Tempo</p>
                    <p className="text-xs text-amber-600">Tagihan jatuh tempo 3 hari lagi</p>
                  </div>
                </div>
                {processing === 'jatuh_tempo'
                  ? <div className="w-4 h-4 border-2 border-amber-400 border-t-amber-700 rounded-full animate-spin" />
                  : <Send className="w-4 h-4 text-amber-500" />
                }
              </button>

              <button onClick={sendTerlambat} disabled={!!processing}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-red-800">Reminder Terlambat</p>
                    <p className="text-xs text-red-600">Sudah lewat jatuh tempo</p>
                  </div>
                </div>
                {processing === 'terlambat'
                  ? <div className="w-4 h-4 border-2 border-red-400 border-t-red-700 rounded-full animate-spin" />
                  : <Send className="w-4 h-4 text-red-500" />
                }
              </button>
            </div>
          </div>

          {/* Reminder per kelas */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-blue-500" /> Per Kelas
            </h3>
            <select value={selectedKelas} onChange={e => loadKelas(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white mb-3">
              <option value="">-- Pilih Kelas --</option>
              {kelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
            </select>

            {selectedKelas && (
              <button onClick={sendKelas} disabled={!!processing}
                className="w-full h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                {processing === 'kelas'
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Send className="w-4 h-4" />
                }
                Kirim ke Semua ({tagihan.length} tagihan)
              </button>
            )}
          </div>

          {/* Jadwal otomatis info */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 text-xs text-gray-600 space-y-2">
            <p className="font-semibold text-gray-700 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" /> Jadwal Otomatis
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                <span>Setiap hari kerja jam <strong>08:00</strong> — H-3 jatuh tempo</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                <span>Setiap Senin jam <strong>09:00</strong> — tagihan terlambat</span>
              </div>
            </div>
            <p className="text-gray-400 pt-1">Pastikan scheduler berjalan: <code className="bg-gray-200 px-1 rounded">php artisan schedule:work</code></p>
          </div>
        </div>

        {/* Kanan — Daftar tagihan & kirim pilihan */}
        <div className="lg:col-span-3 space-y-4">

          {/* Daftar tagihan pilihan */}
          {tagihan.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <input type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === tagihan.filter(t => !t.sudah_kirim_hari_ini).length}
                    onChange={selectAll}
                    className="w-4 h-4 rounded accent-blue-600" />
                  <h3 className="text-sm font-semibold text-gray-900">
                    Tagihan Belum Lunas
                    <span className="ml-2 text-xs font-normal text-gray-400">({tagihan.length})</span>
                  </h3>
                </div>
                {selectedIds.length > 0 && (
                  <button onClick={sendManual} disabled={!!processing}
                    className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium disabled:opacity-50">
                    {processing === 'manual'
                      ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <Send className="w-3 h-3" />
                    }
                    Kirim ke {selectedIds.length} dipilih
                  </button>
                )}
              </div>

              <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
                {tagihan.map(item => (
                  <div key={item.id} className={cn(
                    'flex items-center gap-3 px-4 py-3',
                    item.sudah_kirim_hari_ini ? 'opacity-50' : 'hover:bg-gray-50/50'
                  )}>
                    <input type="checkbox"
                      checked={selectedIds.includes(item.id)}
                      onChange={() => toggleSelect(item.id)}
                      disabled={item.sudah_kirim_hari_ini}
                      className="w-4 h-4 rounded accent-blue-600 flex-shrink-0" />

                    <div className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0',
                      item.is_overdue ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    )}>
                      {item.is_overdue ? '!' : '◉'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{item.nama_siswa}</p>
                      <p className="text-xs text-gray-400 truncate">
                        {item.jenis} {item.nama_bulan && `— ${item.nama_bulan}`}
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className={cn('text-xs font-bold', item.is_overdue ? 'text-red-600' : 'text-gray-900')}>
                        {item.sisa_format}
                      </p>
                      
                      {item.no_hp_ortu
                        ? <p className="text-[10px] text-green-600 flex items-center gap-1 justify-end">
                            <PhoneCall className="w-2.5 h-2.5" /> {item.no_hp_ortu}
                          </p>
                        : <p className="text-[10px] text-amber-500">
                            ⚠ No. HP belum diisi
                          </p>
                      }
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {item.sudah_kirim_hari_ini && (
                        <span className="text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full">Terkirim</span>
                      )}
                      <button onClick={() => setPreviewTagihan(item)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Preview pesan">
                        <MessageCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedKelas && tagihan.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-green-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm font-medium">Semua tagihan di kelas ini sudah lunas!</p>
            </div>
          )}

          {/* Riwayat log */}
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">Riwayat Pengiriman</h3>
              <select value={filterTipe} onChange={e => {
                setFilterTipe(e.target.value)
                router.get('/bendahara/reminder', { kelas_id: selectedKelas || undefined, tipe: e.target.value || undefined }, { preserveState: true })
              }} className="h-8 px-2.5 rounded-lg border border-gray-300 text-xs outline-none focus:border-blue-500 bg-white">
                <option value="">Semua Tipe</option>
                {Object.entries(tipeConfig).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>

            {logs.data.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">Belum ada riwayat pengiriman.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {logs.data.map(log => {
                  const tcfg = tipeConfig[log.tipe as keyof typeof tipeConfig]
                  return (
                    <div key={log.id} className="flex items-start gap-3 px-4 py-3">
                      <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
                        log.status === 'sent' ? 'bg-green-100' : 'bg-red-100'
                      )}>
                        {log.status === 'sent'
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                          : <AlertCircle  className="w-3.5 h-3.5 text-red-600" />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-semibold text-gray-900">{log.siswa?.nama_lengkap}</p>
                          <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full font-medium', tcfg?.color ?? 'bg-gray-100 text-gray-600')}>
                            {tcfg?.label ?? log.tipe}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {log.no_hp} • {new Date(log.created_at).toLocaleString('id-ID', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' })}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {logs.meta.last_page > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <p className="text-xs text-gray-500">{logs.meta.from}–{logs.meta.to} dari {logs.meta.total}</p>
                <div className="flex gap-1">
                  {logs.links.prev && (
                    <button onClick={() => router.get(logs.links.prev!)}
                      className="h-7 px-2.5 rounded border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
                  )}
                  {logs.links.next && (
                    <button onClick={() => router.get(logs.links.next!)}
                      className="h-7 px-2.5 rounded border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <PreviewModal open={!!previewTagihan} onClose={() => setPreviewTagihan(null)} tagihan={previewTagihan} />
    </AppLayout>
  )
}
