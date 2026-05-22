import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Calendar, TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SiswaRekap {
  id: number; nama: string; nis: string
  hadir: number; terlambat: number; izin: number; sakit: number; alfa: number
  total: number; pct_hadir: number
}
interface Props {
  kelas:     { id: number; nama: string } | null
  siswaList: SiswaRekap[]
  filters:   { bulan: number; tahun: number }
}

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

export default function LaporanAbsensi({ kelas, siswaList, filters }: Props) {
  const [bulan, setBulan] = useState(String(filters.bulan))
  const [tahun, setTahun] = useState(String(filters.tahun))

  function load() {
    router.get('/wali-kelas/laporan', { bulan, tahun }, { preserveState: true, replace: true })
  }

  const avgHadir = siswaList.length > 0
    ? Math.round(siswaList.reduce((a, s) => a + s.pct_hadir, 0) / siswaList.length)
    : 0

  return (
    <AppLayout title="Laporan Absensi">
      <Head title="Laporan Absensi" />
      <PageHeader
        title={`Laporan Absensi — ${kelas?.nama ?? ''}`}
        description="Rekap kehadiran per siswa"
      />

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

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
          <p className="text-xs text-gray-500 mb-1">Total Siswa</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{siswaList.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
          <p className="text-xs text-gray-500 mb-1">Rata-rata Kehadiran</p>
          <div className="flex items-center gap-2">
            <p className={cn('text-2xl font-bold', avgHadir >= 75 ? 'text-green-600' : 'text-red-600')}>{avgHadir}%</p>
            {avgHadir >= 75
              ? <TrendingUp className="w-5 h-5 text-green-500" />
              : <TrendingDown className="w-5 h-5 text-red-500" />
            }
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
          <p className="text-xs text-gray-500 mb-1">Di Bawah 75%</p>
          <p className="text-2xl font-bold text-red-600">
            {siswaList.filter(s => s.pct_hadir < 75).length}
          </p>
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Hadir</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Terlambat</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Izin</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Sakit</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Alfa</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">% Hadir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {siswaList.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">Belum ada data.</td></tr>
              ) : siswaList.map((s, idx) => (
                <tr key={s.id} className={cn(
                  'hover:bg-gray-50/50 dark:hover:bg-white/5',
                  s.pct_hadir < 75 && 'bg-red-50/30 dark:bg-red-900/10'
                )}>
                  <td className="px-4 py-3 text-sm text-gray-400">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{s.nama}</p>
                    <p className="text-xs text-gray-400">{s.nis}</p>
                  </td>
                  <td className="px-4 py-3 text-center text-sm font-medium text-green-600">{s.hadir}</td>
                  <td className="px-4 py-3 text-center text-sm font-medium text-amber-600">{s.terlambat}</td>
                  <td className="px-4 py-3 text-center text-sm font-medium text-blue-600">{s.izin}</td>
                  <td className="px-4 py-3 text-center text-sm font-medium text-violet-600">{s.sakit}</td>
                  <td className="px-4 py-3 text-center text-sm font-medium text-red-600">{s.alfa}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={cn(
                      'text-sm font-bold px-2.5 py-1 rounded-full',
                      s.pct_hadir >= 75
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    )}>
                      {s.pct_hadir}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  )
}