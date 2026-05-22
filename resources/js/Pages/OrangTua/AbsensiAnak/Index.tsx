import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { CheckCircle2, XCircle, AlertTriangle, Clock, FileText, Calendar, GraduationCap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AbsensiItem {
  id: number; tanggal: string; tanggal_label: string
  jam_masuk: string | null; jam_keluar: string | null
  status: string; keterangan: string | null
}
interface Props {
  siswa:   { nama: string; nis: string; kelas: string | null } | null
  absensi: AbsensiItem[]
  rekap:   { hadir: number; terlambat: number; izin: number; sakit: number; alfa: number }
  filters: { bulan: number; tahun: number }
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  hadir:     { label: 'Hadir',     color: 'bg-green-100 text-green-700',  icon: CheckCircle2  },
  terlambat: { label: 'Terlambat', color: 'bg-amber-100 text-amber-700',  icon: Clock         },
  izin:      { label: 'Izin',      color: 'bg-blue-100 text-blue-700',    icon: FileText      },
  sakit:     { label: 'Sakit',     color: 'bg-violet-100 text-violet-700',icon: AlertTriangle },
  alfa:      { label: 'Alfa',      color: 'bg-red-100 text-red-700',      icon: XCircle       },
}

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export default function AbsensiAnak({ siswa, absensi, rekap, filters }: Props) {
  const [bulan, setBulan] = useState(String(filters.bulan))
  const [tahun, setTahun] = useState(String(filters.tahun))

  function load() {
    router.get('/orang-tua/absensi', { bulan, tahun }, { preserveState: true, replace: true })
  }

  const total      = Object.values(rekap).reduce((a, b) => a + b, 0)
  const pctHadir   = total > 0 ? Math.round(((rekap.hadir + rekap.terlambat) / total) * 100) : 0

  return (
    <AppLayout title="Absensi Anak">
      <Head title="Absensi Anak" />
      <PageHeader title="Absensi Anak" description="Pantau kehadiran anak di sekolah" />

      {/* Info siswa */}
      {siswa && (
        <div className="bg-blue-600 rounded-xl p-4 mb-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold">{siswa.nama}</p>
            <p className="text-blue-200 text-sm">{siswa.kelas} · NIS: {siswa.nis}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-white text-2xl font-bold">{pctHadir}%</p>
            <p className="text-blue-200 text-xs">Kehadiran bulan ini</p>
          </div>
        </div>
      )}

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
              {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <button onClick={load}
            className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Tampilkan
          </button>
        </div>
      </div>

      {/* Rekap */}
      <div className="grid grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Hadir',     value: rekap.hadir,     color: 'text-green-600 bg-green-50'  },
          { label: 'Terlambat', value: rekap.terlambat, color: 'text-amber-600 bg-amber-50'  },
          { label: 'Izin',      value: rekap.izin,      color: 'text-blue-600 bg-blue-50'    },
          { label: 'Sakit',     value: rekap.sakit,     color: 'text-violet-600 bg-violet-50'},
          { label: 'Alfa',      value: rekap.alfa,      color: 'text-red-600 bg-red-50'      },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 text-center">
            <p className={cn('text-2xl font-bold', s.color.split(' ')[0])}>{s.value}</p>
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
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jam Masuk</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jam Keluar</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {absensi.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada data absensi bulan ini.</p>
                  </td>
                </tr>
              ) : absensi.map((item, idx) => {
                const scfg = statusConfig[item.status] ?? statusConfig.alfa
                const Icon = scfg.icon
                return (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{item.tanggal_label}</td>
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
    </AppLayout>
  )
}