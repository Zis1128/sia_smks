import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, Clock, XCircle, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface PembayaranItem {
  id: number; kode_pembayaran: string; tagihan: string
  jumlah: number; jumlah_format: string; metode: string
  status: string; tanggal_bayar: string; tanggal_label: string
  bukti_url: string | null
}
interface Props { pembayaran: PembayaranItem[] }

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending:  { label: 'Menunggu',    color: 'bg-amber-100 text-amber-700',  icon: Clock         },
  verified: { label: 'Terverifikasi', color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  rejected: { label: 'Ditolak',    color: 'bg-red-100 text-red-700',      icon: XCircle       },
}

const metodeLabel: Record<string, string> = {
  transfer: 'Transfer Bank',
  tunai:    'Tunai',
  online:   'Online',
}

export default function RiwayatPembayaran({ pembayaran }: Props) {
  const [buktiUrl, setBuktiUrl] = useState<string | null>(null)

  return (
    <AppLayout title="Riwayat Pembayaran">
      <Head title="Riwayat Pembayaran" />
      <PageHeader title="Riwayat Pembayaran" description="Daftar transaksi pembayaran Anda" />

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Kode</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Tagihan</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jumlah</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Metode</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Tanggal</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Bukti</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {pembayaran.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-400 text-sm">
                    Belum ada riwayat pembayaran.
                  </td>
                </tr>
              ) : pembayaran.map((item, idx) => {
                const scfg = statusConfig[item.status] ?? statusConfig.pending
                const Icon = scfg.icon
                return (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600 dark:text-gray-400">{item.kode_pembayaran}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{item.tagihan}</td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-white">{item.jumlah_format}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs text-gray-500">{metodeLabel[item.metode] ?? item.metode}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{item.tanggal_label}</td>
                    <td className="px-4 py-3 text-center">
                      {item.bukti_url ? (
                        <button onClick={() => setBuktiUrl(item.bukti_url)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100">
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
                      ) : <span className="text-gray-300 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                        <Icon className="w-3 h-3" /> {scfg.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal bukti */}
      {buktiUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setBuktiUrl(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Bukti Transfer</h3>
              <button onClick={() => setBuktiUrl(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-900">
              <img src={buktiUrl} alt="Bukti" className="max-w-full mx-auto rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}