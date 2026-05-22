import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, XCircle, AlertTriangle, Clock, FileText, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AbsensiItem {
  id: number; tanggal: string; tanggal_label: string
  siswa: string | null; nis: string | null
  jam_masuk: string | null; jam_keluar: string | null
  status: string; keterangan: string | null
}
interface Props {
  kelas:      { id: number; nama: string } | null
  absensi:    AbsensiItem[]
  rekap:      { hadir: number; terlambat: number; izin: number; sakit: number; alfa: number; total: number }
  totalSiswa: number
  filters:    { bulan: number; tahun: number }
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  hadir:     { label: 'Hadir',     color: 'bg-green-100 text-green-700',  icon: CheckCircle2  },
  terlambat: { label: 'Terlambat', color: 'bg-amber-100 text-amber-700',  icon: Clock         },
  izin:      { label: 'Izin',      color: 'bg-blue-100 text-blue-700',    icon: FileText      },
  sakit:     { label: 'Sakit',     color: 'bg-violet-100 text-violet-700',icon: AlertTriangle },
  alfa:      { label: 'Alfa',      color: 'bg-red-100 text-red-700',      icon: XCircle       },
}

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export default function AbsensiKelas({ kelas, absensi, rekap, totalSiswa, filters }: Props) {
  const [bulan, setBulan] = useState(String(filters.bulan))
  const [tahun, setTahun] = useState(String(filters.tahun))

  function load() {
    router.get('/wali-kelas/absensi', { bulan, tahun }, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Absensi Kelas">
      <Head title="Absensi Kelas" />
      <PageHeader
        title={`Absensi Kelas ${kelas?.nama ?? ''}`}
        description="Rekap kehadiran siswa kelas Anda"
      />

      {!kelas ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <p className="text-gray-400">Anda belum ditugaskan sebagai wali kelas.</p>
        </div>
      ) : (
        <>
          {/* Filter */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 mb-6">
            <div className="flex gap-3 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Bulan</label>
                <select value={bulan} onChange={e => setBulan(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700">
                  {BULAN.map((b, i) => <option key={i+1} value={i+1}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Tahun</label>
                <select value={tahun} onChange={e => setTahun(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700">
                  {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <button onClick={load}
                className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Tampilkan
              </button>
            </div>
          </div>

          {/* Rekap */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
            {[
              { label: 'Hadir',     value: rekap.hadir,     color: 'text-green-600'  },
              { label: 'Terlambat', value: rekap.terlambat, color: 'text-amber-600'  },
              { label: 'Izin',      value: rekap.izin,      color: 'text-blue-600'   },
              { label: 'Sakit',     value: rekap.sakit,     color: 'text-violet-600' },
              { label: 'Alfa',      value: rekap.alfa,      color: 'text-red-600'    },
              { label: 'Total Siswa', value: totalSiswa,    color: 'text-gray-600'   },
            ].map(s => (
              <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 text-center">
                <p className={cn('text-2xl font-bold', s.color)}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tabel */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Tanggal</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Masuk</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Keluar</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                  {absensi.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Belum ada data absensi.</td></tr>
                  ) : absensi.map((item, idx) => {
                    const scfg = statusConfig[item.status] ?? statusConfig.alfa
                    const Icon = scfg.icon
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                        <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{item.tanggal_label}</td>
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{item.siswa}</p>
                          <p className="text-xs text-gray-400">{item.nis}</p>
                        </td>
                        <td className="px-4 py-3 text-center text-sm font-mono text-gray-600 dark:text-gray-400">{item.jam_masuk ?? '—'}</td>
                        <td className="px-4 py-3 text-center text-sm font-mono text-gray-600 dark:text-gray-400">{item.jam_keluar ?? '—'}</td>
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
        </>
      )}
    </AppLayout>
  )
}