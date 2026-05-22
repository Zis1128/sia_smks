import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, Filter, X,
  CheckCircle2, Clock, AlertCircle,
  Wallet, TrendingUp, ReceiptText, Trash2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface PembayaranItem {
  id: number; kode_pembayaran: string
  siswa: { nama_lengkap: string; nis: string } | null
  tagihan: { jenis_pembayaran: { nama: string } | null; nama_bulan: string; tahun: number } | null
  jumlah: string; jumlah_format: string
  metode: string; metode_label: string
  status: string; status_label: string; status_color: string
  tanggal_bayar: string
  diterima_penerima: { name: string } | null
}
interface Summary {
  total_hari: number; count_hari: number; pending: number; total_bulan: number
}
interface Props {
  pembayaran: PaginatedData<PembayaranItem>
  kelas: { id: number; nama: string }[]
  filters: Record<string, string>
  summary: Summary
}

function formatRp(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

const statusConfig = {
  verified: { label: 'Terverifikasi', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  pending:  { label: 'Menunggu',      color: 'bg-amber-100 text-amber-700', icon: Clock },
  rejected: { label: 'Ditolak',       color: 'bg-red-100 text-red-700',     icon: AlertCircle },
}

export default function PembayaranIndex({ pembayaran, filters, summary }: Props) {
  const [search,     setSearch]     = useState(filters.search ?? '')
  const [filterSt,   setFilterSt]   = useState(filters.status ?? '')
  const [filterMet,  setFilterMet]  = useState(filters.metode ?? '')
  const [filterDate, setFilterDate] = useState(filters.tanggal ?? '')
  const [deleteId,   setDel]        = useState<number | null>(null)

  function applyFilter() {
    router.get('/bendahara/pembayaran', {
      search:   search || undefined,
      status:   filterSt || undefined,
      metode:   filterMet || undefined,
      tanggal:  filterDate || undefined,
    }, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Riwayat Pembayaran">
      <Head title="Riwayat Pembayaran" />

      <PageHeader
        title="Riwayat Pembayaran"
        description="Monitor semua transaksi pembayaran siswa"
        actions={
          <button onClick={() => router.get('/bendahara/pembayaran/buat')}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Input Pembayaran Cash
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          {
            label: 'Pemasukan Hari Ini',
            value: formatRp(summary.total_hari),
            sub: `${summary.count_hari} transaksi`,
            color: 'text-green-600 bg-green-50', icon: TrendingUp,
          },
          {
            label: 'Bulan Ini',
            value: formatRp(summary.total_bulan),
            sub: 'Total terkumpul',
            color: 'text-blue-600 bg-blue-50', icon: Wallet,
          },
          {
            label: 'Menunggu Verifikasi',
            value: String(summary.pending),
            sub: 'Transfer/online',
            color: 'text-amber-600 bg-amber-50', icon: Clock,
          },
          {
            label: 'Riwayat',
            value: String(pembayaran.meta.total),
            sub: 'Total transaksi',
            color: 'text-gray-600 bg-gray-100', icon: ReceiptText,
          },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={cn('text-lg font-bold', s.color.split(' ')[0])}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-36">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilter()}
              placeholder="Kode atau nama siswa..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>
          <input type="date" value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          <select value={filterMet} onChange={e => setFilterMet(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Metode</option>
            <option value="cash">Tunai</option>
            <option value="transfer">Transfer</option>
            <option value="midtrans">Online</option>
          </select>
          <select value={filterSt} onChange={e => setFilterSt(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Status</option>
            <option value="verified">Terverifikasi</option>
            <option value="pending">Menunggu</option>
            <option value="rejected">Ditolak</option>
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.status || filters.metode || filters.tanggal) && (
            <button onClick={() => {
              setSearch(''); setFilterSt(''); setFilterMet(''); setFilterDate('')
              router.get('/bendahara/pembayaran', {}, { preserveState: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Kode</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Tagihan</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jumlah</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Metode</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Tanggal</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pembayaran.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <ReceiptText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada riwayat pembayaran.</p>
                    <button onClick={() => router.get('/bendahara/pembayaran/buat')}
                      className="mt-2 text-sm text-green-600 hover:underline">
                      Input pembayaran pertama
                    </button>
                  </td>
                </tr>
              ) : (
                pembayaran.data.map(item => {
                  const scfg  = statusConfig[item.status as keyof typeof statusConfig]
                  const SIcon = scfg?.icon ?? Clock
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-xs font-mono text-gray-700">{item.kode_pembayaran}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {new Date(item.tanggal_bayar).toLocaleDateString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{item.siswa?.nama_lengkap}</p>
                        <p className="text-xs text-gray-400">{item.siswa?.nis}</p>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="text-xs text-gray-600">
                          {item.tagihan?.jenis_pembayaran?.nama}
                          {item.tagihan?.nama_bulan && ` — ${item.tagihan.nama_bulan}`}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="text-sm font-bold text-gray-900">{item.jumlah_format}</p>
                      </td>
                      <td className="px-4 py-3 text-center hidden sm:table-cell">
                        <span className={cn(
                          'text-xs font-medium px-2.5 py-1 rounded-full',
                          item.metode === 'cash' ? 'bg-green-100 text-green-700' :
                          item.metode === 'transfer' ? 'bg-blue-100 text-blue-700' :
                          'bg-violet-100 text-violet-700'
                        )}>
                          {item.metode_label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg?.color)}>
                          <SIcon className="w-3 h-3" />{scfg?.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-xs text-gray-500">
                        {item.diterima_penerima?.name ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {item.status !== 'verified' && (
                          <button onClick={() => setDel(item.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {pembayaran.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">{pembayaran.meta.from}–{pembayaran.meta.to} dari {pembayaran.meta.total}</p>
            <div className="flex gap-1">
              {pembayaran.links.prev && (
                <button onClick={() => router.get(pembayaran.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {pembayaran.links.next && (
                <button onClick={() => router.get(pembayaran.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDel(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Pembayaran?</h3>
            <p className="text-sm text-gray-500 mb-6">Pembayaran yang sudah terverifikasi tidak bisa dihapus.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/bendahara/pembayaran/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
