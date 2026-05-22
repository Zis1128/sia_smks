import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, XCircle, Clock, Eye, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IzinItem {
  id: number; siswa: string | null; nis: string | null
  tanggal: string; jenis: string; keterangan: string | null
  status: string; bukti_url: string | null
}
interface Props {
  kelas:   { id: number; nama: string } | null
  izin:    IzinItem[]
  filters: Record<string, string>
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending:  { label: 'Menunggu', color: 'bg-amber-100 text-amber-700'  },
  approved: { label: 'Disetujui', color: 'bg-green-100 text-green-700' },
  rejected: { label: 'Ditolak',  color: 'bg-red-100 text-red-700'     },
}

const jenisConfig: Record<string, string> = {
  izin:  'bg-blue-100 text-blue-700',
  sakit: 'bg-violet-100 text-violet-700',
}

export default function IzinKelas({ kelas, izin, filters }: Props) {
  const [filterStatus, setFilterStatus] = useState(filters.status ?? '')
  const [buktiUrl,     setBuktiUrl]     = useState<string | null>(null)

  function applyFilter(status: string) {
    setFilterStatus(status)
    router.get('/wali-kelas/izin', { status: status || undefined }, { preserveState: true, replace: true })
  }

  function handleApprove(id: number) {
    router.patch(`/guru/wali-kelas/izin/${id}`, { status: 'approved' }, { preserveScroll: true })
  }

  function handleReject(id: number) {
    router.patch(`/guru/wali-kelas/izin/${id}`, { status: 'rejected' }, { preserveScroll: true })
  }

  const pending  = izin.filter(i => i.status === 'pending').length
  const approved = izin.filter(i => i.status === 'approved').length
  const rejected = izin.filter(i => i.status === 'rejected').length

  return (
    <AppLayout title="Izin & Keterangan">
      <Head title="Izin & Keterangan" />
      <PageHeader
        title={`Izin & Keterangan — ${kelas?.nama ?? ''}`}
        description="Kelola pengajuan izin siswa kelas Anda"
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Menunggu',  value: pending,  color: 'text-amber-600 bg-amber-50',  icon: Clock        },
          { label: 'Disetujui', value: approved, color: 'text-green-600 bg-green-50',  icon: CheckCircle2 },
          { label: 'Ditolak',   value: rejected, color: 'text-red-600 bg-red-50',      icon: XCircle      },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', s.color)}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="flex gap-2 p-4 border-b border-gray-100 dark:border-gray-700">
          {[
            { value: '',         label: 'Semua'    },
            { value: 'pending',  label: 'Menunggu' },
            { value: 'approved', label: 'Disetujui'},
            { value: 'rejected', label: 'Ditolak'  },
          ].map(f => (
            <button key={f.value} onClick={() => applyFilter(f.value)}
              className={cn(
                'h-8 px-3 rounded-lg text-xs font-medium transition-all border',
                filterStatus === f.value
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 border-transparent'
                  : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
              )}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Tanggal</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jenis</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Keterangan</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Bukti</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status / Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {izin.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">Belum ada pengajuan izin.</td></tr>
              ) : izin.map((item, idx) => {
                const scfg = statusConfig[item.status] ?? statusConfig.pending
                return (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{item.siswa}</p>
                      <p className="text-xs text-gray-400">{item.nis}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{item.tanggal}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full capitalize', jenisConfig[item.jenis] ?? 'bg-gray-100 text-gray-700')}>
                        {item.jenis}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 hidden md:table-cell max-w-xs truncate">
                      {item.keterangan ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.bukti_url ? (
                        <button onClick={() => setBuktiUrl(item.bukti_url)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-medium hover:bg-blue-100">
                          <Eye className="w-3.5 h-3.5" /> Lihat
                        </button>
                      ) : <span className="text-gray-300 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {item.status === 'pending' ? (
                        <div className="flex items-center justify-center gap-1.5">
                          <button onClick={() => handleApprove(item.id)}
                            className="flex items-center gap-1 h-7 px-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium">
                            <CheckCircle2 className="w-3 h-3" /> Setuju
                          </button>
                          <button onClick={() => handleReject(item.id)}
                            className="flex items-center gap-1 h-7 px-2.5 rounded-lg border border-red-300 text-red-600 text-xs font-medium hover:bg-red-50">
                            <XCircle className="w-3 h-3" /> Tolak
                          </button>
                        </div>
                      ) : (
                        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                          {scfg.label}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Bukti */}
      {buktiUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70" onClick={() => setBuktiUrl(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Bukti Izin</h3>
              <button onClick={() => setBuktiUrl(null)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10">
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <div className="overflow-auto flex-1 p-4 bg-gray-50 dark:bg-gray-900">
              <img src={buktiUrl} alt="Bukti" className="max-w-full mx-auto rounded-lg" />
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}