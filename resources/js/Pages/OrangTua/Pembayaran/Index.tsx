import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, Clock, XCircle, GraduationCap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PembayaranItem {
  id: number; kode_pembayaran: string; tagihan: string
  jumlah_format: string; metode: string
  status: string; tanggal_label: string
}
interface Props {
  pembayaran: PembayaranItem[]
  siswa: { nama: string; kelas: string | null } | null
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending:  { label: 'Menunggu',      color: 'bg-amber-100 text-amber-700',  icon: Clock         },
  verified: { label: 'Terverifikasi', color: 'bg-green-100 text-green-700',  icon: CheckCircle2  },
  rejected: { label: 'Ditolak',       color: 'bg-red-100 text-red-700',      icon: XCircle       },
}

const metodeLabel: Record<string, string> = {
  transfer: 'Transfer Bank',
  tunai:    'Tunai',
  online:   'Online',
}

export default function RiwayatPembayaranOrtu({ pembayaran, siswa }: Props) {
  return (
    <AppLayout title="Riwayat Pembayaran">
      <Head title="Riwayat Pembayaran" />
      <PageHeader title="Riwayat Pembayaran" description="Histori pembayaran tagihan anak" />

      {/* Info siswa */}
      {siswa && (
        <div className="bg-blue-600 rounded-xl p-4 mb-6 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold">{siswa.nama}</p>
            <p className="text-blue-200 text-sm">{siswa.kelas}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-white text-lg font-bold">{pembayaran.length}</p>
            <p className="text-blue-200 text-xs">Total Transaksi</p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Kode</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Tagihan</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jumlah</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Metode</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Tanggal</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {pembayaran.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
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
                    <td className="px-4 py-3 text-center text-xs text-gray-500 hidden md:table-cell">
                      {metodeLabel[item.metode] ?? item.metode}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{item.tanggal_label}</td>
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
    </AppLayout>
  )
}