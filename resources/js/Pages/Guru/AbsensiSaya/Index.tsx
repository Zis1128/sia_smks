import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, Clock, XCircle, AlertTriangle, FileText, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AbsensiItem {
  id: number; tanggal: string; tanggal_label: string
  jam_masuk: string | null; jam_keluar: string | null
  status: string; keterangan: string | null
}
interface Rekap {
  hadir: number; terlambat: number; izin: number
  sakit: number; alfa: number; total: number
}
interface Props {
  absensi: AbsensiItem[]
  rekap:   Rekap
  filters: { bulan: number; tahun: number }
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  hadir:     { label: 'Hadir',     color: 'bg-green-100 text-green-700',  icon: CheckCircle2  },
  terlambat: { label: 'Terlambat', color: 'bg-amber-100 text-amber-700',  icon: Clock         },
  izin:      { label: 'Izin',      color: 'bg-blue-100 text-blue-700',    icon: FileText      },
  sakit:     { label: 'Sakit',     color: 'bg-violet-100 text-violet-700',icon: AlertTriangle },
  alfa:      { label: 'Alfa',      color: 'bg-red-100 text-red-700',      icon: XCircle       },
}

const BULAN = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember'
]

export default function AbsensiSayaIndex({ absensi, rekap, filters }: Props) {
  const [bulan, setBulan] = useState(String(filters.bulan))
  const [tahun, setTahun] = useState(String(filters.tahun))

  function loadAbsensi() {
    router.get('/guru/absensi', { bulan, tahun }, { preserveState: true, replace: true })
  }

  const persenHadir = rekap.total > 0
    ? Math.round(((rekap.hadir + rekap.terlambat) / rekap.total) * 100)
    : 0

  return (
    <AppLayout title="Absensi Saya">
      <Head title="Absensi Saya" />
      <PageHeader title="Absensi Saya" description="Rekap kehadiran mengajar" />

      {/* Filter */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 mb-6">
        <div className="flex gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Bulan</label>
            <select value={bulan} onChange={e => setBulan(e.target.value)}
              className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700">
              {BULAN.map((b, i) => (
                <option key={i+1} value={i+1}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Tahun</label>
            <select value={tahun} onChange={e => setTahun(e.target.value)}
              className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700">
              {[2024, 2025, 2026].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <button onClick={loadAbsensi}
            className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Tampilkan
          </button>
        </div>
      </div>

      {/* Rekap cards */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Hadir',     value: rekap.hadir,     color: 'bg-green-50 text-green-600'  },
          { label: 'Terlambat', value: rekap.terlambat, color: 'bg-amber-50 text-amber-600'  },
          { label: 'Izin',      value: rekap.izin,      color: 'bg-blue-50 text-blue-600'    },
          { label: 'Sakit',     value: rekap.sakit,     color: 'bg-violet-50 text-violet-600'},
          { label: 'Alfa',      value: rekap.alfa,      color: 'bg-red-50 text-red-600'      },
          { label: '% Hadir',   value: `${persenHadir}%`, color: 'bg-teal-50 text-teal-600' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 text-center">
            <p className={cn('text-2xl font-bold', s.color.split(' ')[1])}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabel absensi */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Tanggal</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jam Masuk</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jam Keluar</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {absensi.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada data absensi bulan ini.</p>
                  </td>
                </tr>
              ) : (
                absensi.map((item, idx) => {
                  const scfg = statusConfig[item.status] ?? statusConfig.alfa
                  const Icon = scfg.icon
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                      <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{item.tanggal_label}</p>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
                          {item.jam_masuk ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="text-sm font-mono text-gray-700 dark:text-gray-300">
                          {item.jam_keluar ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                          <Icon className="w-3 h-3" /> {scfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {item.keterangan ?? '—'}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  )
}