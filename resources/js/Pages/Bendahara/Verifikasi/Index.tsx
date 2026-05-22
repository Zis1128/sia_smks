import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import {
  CheckCircle2, XCircle, Eye,
  Clock, FileText, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface PembayaranItem {
  id: number; kode_pembayaran: string
  siswa: { nama_lengkap: string; nis: string; kelas: { nama: string } | null } | null
  tagihan: { kode_tagihan: string; jenis_pembayaran: { nama: string } | null; nama_bulan: string; tahun: number } | null
  jumlah: string; jumlah_format: string
  bank_tujuan: string | null; nama_pengirim: string | null
  tanggal_bayar: string; status: string; status_label: string; status_color: string
  bukti_transfer: string | null; bukti_url: string | null
  catatan: string | null; alasan_reject: string | null
}
interface Summary { pending: number; verified: number; rejected: number }
interface Props {
  pembayaran: PaginatedData<PembayaranItem>
  filters: Record<string, string>
  summary: Summary
}

// ─── Modal Tolak ──────────────────────────────────────────────────────────────
function RejectModal({ open, onClose, pembayaran }: {
  open: boolean; onClose: () => void; pembayaran: PembayaranItem | null
}) {
  const [alasan, setAlasan]   = useState('')
  const [processing, setProc] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!pembayaran || !alasan) return
    setProc(true)
    router.patch(`/bendahara/verifikasi/${pembayaran.id}/reject`, { alasan_reject: alasan }, {
      onSuccess: () => { setProc(false); onClose(); setAlasan('') },
      onFinish:  () => setProc(false),
    })
  }

  if (!open || !pembayaran) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Tolak Pembayaran</h2>
            <p className="text-xs text-gray-500">{pembayaran.kode_pembayaran} · {pembayaran.siswa?.nama_lengkap}</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Alasan Penolakan <span className="text-red-500">*</span>
            </label>
            <textarea value={alasan} onChange={e => setAlasan(e.target.value)} rows={3}
              placeholder="Contoh: Bukti transfer tidak jelas, nominal tidak sesuai..."
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-red-400 resize-none dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5">
              Batal
            </button>
            <button type="submit" disabled={processing || !alasan}
              className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Tolak Pembayaran
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Modal Bukti ──────────────────────────────────────────────────────────────
function BuktiModal({ open, onClose, url }: { open: boolean; onClose: () => void; url: string | null }) {
  if (!open || !url) return null
  const isPdf = url.endsWith('.pdf')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Bukti Transfer</h3>
          <div className="flex gap-2">
            <a href={url} target="_blank" rel="noreferrer"
              className="h-8 px-3 rounded-lg bg-blue-600 text-white text-xs font-medium flex items-center gap-1.5 hover:bg-blue-700">
              <FileText className="w-3.5 h-3.5" /> Buka Original
            </a>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
        <div className="overflow-auto flex-1 p-4 bg-gray-50 dark:bg-gray-900">
          {isPdf
            ? <iframe src={url} className="w-full h-96 rounded-lg" />
            : <img src={url} alt="Bukti Transfer" className="max-w-full mx-auto rounded-lg shadow-sm" />
          }
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function VerifikasiIndex({ pembayaran, filters, summary }: Props) {
  const [filterSt,   setFilterSt]  = useState(filters.status ?? '')
  const [rejectData, setRejectData]= useState<PembayaranItem | null>(null)
  const [buktiUrl,   setBuktiUrl]  = useState<string | null>(null)
  const [processing, setProc]      = useState<number | null>(null)

  // ✅ Ganti confirm() dengan ConfirmModal
  const [confirmItem, setConfirmItem] = useState<PembayaranItem | null>(null)
  const [confirming,  setConfirming]  = useState(false)

  function handleVerify(item: PembayaranItem) {
    setConfirmItem(item) // ← buka modal, bukan confirm()
  }

  function doVerify() {
    if (!confirmItem) return
    setConfirming(true)
    router.patch(`/bendahara/verifikasi/${confirmItem.id}/verify`, {}, {
      onSuccess: () => setConfirmItem(null),
      onFinish:  () => { setConfirming(false); setProc(null) },
    })
  }

  return (
    <AppLayout title="Verifikasi Transfer">
      <Head title="Verifikasi Pembayaran Transfer" />

      <PageHeader
        title="Verifikasi Pembayaran Transfer"
        description="Verifikasi bukti transfer yang dikirim siswa"
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Menunggu Verifikasi', value: summary.pending,  color: 'text-amber-600 bg-amber-50', icon: Clock,         urgent: summary.pending > 0 },
          { label: 'Terverifikasi',       value: summary.verified, color: 'text-green-600 bg-green-50', icon: CheckCircle2,  urgent: false },
          { label: 'Ditolak',             value: summary.rejected, color: 'text-red-600 bg-red-50',     icon: XCircle,       urgent: false },
        ].map(s => (
          <div key={s.label} className={cn(
            'bg-white dark:bg-gray-800 rounded-xl border p-4',
            s.urgent ? 'border-amber-200 ring-2 ring-amber-100' : 'border-gray-100 dark:border-gray-700'
          )}>
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
              {s.urgent && s.value > 0 && (
                <span className="ml-auto text-[10px] bg-amber-500 text-white px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                  Perlu Aksi
                </span>
              )}
            </div>
            <p className={cn('text-2xl font-bold', s.color.split(' ')[0])}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100 dark:border-gray-700 items-center">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex-1">
            {!filterSt || filterSt === 'pending' ? 'Menunggu Verifikasi' : 'Riwayat Verifikasi'}
          </h3>
          <div className="flex gap-1.5">
            {(['', 'pending', 'verified', 'rejected'] as const).map(s => (
              <button key={s}
                onClick={() => { setFilterSt(s); router.get('/bendahara/verifikasi', { status: s || undefined }, { preserveState: true }) }}
                className={cn(
                  'h-8 px-3 rounded-lg text-xs font-medium transition-all border',
                  filterSt === s
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-gray-900 dark:border-white'
                    : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
                )}>
                {s === '' ? 'Semua' : s === 'pending' ? 'Menunggu' : s === 'verified' ? 'Terverifikasi' : 'Ditolak'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                {['Kode / Tanggal','Siswa','Tagihan','Jumlah','Bank / Pengirim','Bukti','Status / Aksi'].map((h, i) => (
                  <th key={h} className={cn(
                    'text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3',
                    i === 3 && 'text-right',
                    i === 5 && 'text-center',
                    i === 6 && 'text-center',
                    i === 2 && 'hidden md:table-cell',
                    i === 4 && 'hidden lg:table-cell',
                  )}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {pembayaran.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <CheckCircle2 className="w-10 h-10 text-green-300 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">
                      {!filterSt || filterSt === 'pending'
                        ? 'Tidak ada pembayaran yang menunggu verifikasi.'
                        : 'Tidak ada data.'
                      }
                    </p>
                  </td>
                </tr>
              ) : (
                pembayaran.data.map(item => (
                  <tr key={item.id} className={cn(
                    'transition-colors',
                    item.status === 'pending' ? 'hover:bg-amber-50/30 dark:hover:bg-amber-900/10' : 'hover:bg-gray-50/50 dark:hover:bg-white/5'
                  )}>
                    <td className="px-4 py-3">
                      <p className="text-xs font-mono text-gray-700 dark:text-gray-300">{item.kode_pembayaran}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {new Date(item.tanggal_bayar).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.siswa?.nama_lengkap}</p>
                      <p className="text-xs text-gray-400">{item.siswa?.kelas?.nama}</p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {item.tagihan?.jenis_pembayaran?.nama}
                        {item.tagihan?.nama_bulan && ` — ${item.tagihan.nama_bulan}`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{item.jumlah_format}</p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <p className="text-xs text-gray-700 dark:text-gray-300">{item.bank_tujuan ?? '-'}</p>
                      <p className="text-[10px] text-gray-400">{item.nama_pengirim ?? '-'}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.bukti_url ? (
                        <button onClick={() => setBuktiUrl(item.bukti_url)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-medium hover:bg-blue-100 transition-colors">
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
                      ) : <span className="text-gray-300 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.status === 'pending' ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <button onClick={() => handleVerify(item)}
                            className="flex items-center gap-1 h-8 px-3 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium transition-colors">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verifikasi
                          </button>
                          <button onClick={() => setRejectData(item)}
                            className="flex items-center gap-1 h-8 px-3 rounded-lg border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            <XCircle className="w-3.5 h-3.5" /> Tolak
                          </button>
                        </div>
                      ) : (
                        <div>
                          <span className={cn(
                            'inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full',
                            item.status === 'verified'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          )}>
                            {item.status === 'verified'
                              ? <><CheckCircle2 className="w-3 h-3" /> Terverifikasi</>
                              : <><XCircle className="w-3 h-3" /> Ditolak</>
                            }
                          </span>
                          {item.alasan_reject && (
                            <p className="text-[10px] text-red-500 mt-0.5 max-w-24 mx-auto truncate" title={item.alasan_reject}>
                              {item.alasan_reject}
                            </p>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pembayaran.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs text-gray-500">{pembayaran.meta.from}–{pembayaran.meta.to} dari {pembayaran.meta.total}</p>
            <div className="flex gap-1">
              {pembayaran.links.prev && (
                <button onClick={() => router.get(pembayaran.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5">← Prev</button>
              )}
              {pembayaran.links.next && (
                <button onClick={() => router.get(pembayaran.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ✅ ConfirmModal — ganti confirm() browser */}
      <ConfirmModal
        open={!!confirmItem}
        type="success"
        title="Verifikasi Pembayaran?"
        message={`${confirmItem?.kode_pembayaran}\nSiswa: ${confirmItem?.siswa?.nama_lengkap}\nJumlah: ${confirmItem?.jumlah_format}`}
        confirmLabel="Ya, Verifikasi"
        cancelLabel="Batal"
        loading={confirming}
        onConfirm={doVerify}
        onCancel={() => setConfirmItem(null)}
      />

      <RejectModal open={!!rejectData} onClose={() => setRejectData(null)} pembayaran={rejectData} />
      <BuktiModal  open={!!buktiUrl}   onClose={() => setBuktiUrl(null)}   url={buktiUrl} />
    </AppLayout>
  )
}