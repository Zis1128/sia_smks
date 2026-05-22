import { Head } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  FileSpreadsheet, FileText, Filter, Eye,
  Download, CheckCircle2, Clock, FileX,
  Heart, AlertCircle, Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface KelasOption  { id: number; nama: string; jurusan: string }
interface TahunOption  { id: number; tahun: string; semester: number }
interface Props {
  kelas: KelasOption[]
  tahunAkademik: TahunOption[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
}

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

const statusColors: Record<string, string> = {
  hadir:     'bg-green-100 text-green-700',
  terlambat: 'bg-amber-100 text-amber-700',
  izin:      'bg-blue-100 text-blue-700',
  sakit:     'bg-violet-100 text-violet-700',
  alfa:      'bg-red-100 text-red-700',
}

interface PreviewRowHarian {
  nama: string; nis: string; tanggal: string; hari: string
  jam_masuk: string; jam_keluar: string; status: string; status_label: string
}
interface PreviewRowRekap {
  nama: string; nis: string; hadir: number; terlambat: number
  izin: number; sakit: number; alfa: number; total: number; pct: number
}

export default function LaporanAbsensiIndex({ kelas, tahunAkademik, tahunAktif }: Props) {
  const [form, setForm] = useState({
    kelas_id: '',
    bulan:    String(new Date().getMonth() + 1),
    tahun:    String(new Date().getFullYear()),
    tipe:     'rekap' as 'harian' | 'rekap',
  })
  const [preview,     setPreview]     = useState<{ records: any[]; kelas: string; jurusan: string; total: number } | null>(null)
  const [loadingPrev, setLoadingPrev] = useState(false)
  const [downloading, setDownloading] = useState<string | null>(null)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function handlePreview() {
    if (!form.kelas_id) return
    setLoadingPrev(true)
    try {
      const params = new URLSearchParams(form)
      const res = await fetch(`/superadmin/laporan-absensi/preview?${params}`)
      const data = await res.json()
      setPreview(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingPrev(false)
    }
  }

  function handleExport(format: 'excel' | 'pdf') {
    if (!form.kelas_id) return
    setDownloading(format)
    const params = new URLSearchParams(form)
    const url = format === 'excel'
      ? `/superadmin/laporan-absensi/export-excel?${params}`
      : `/superadmin/laporan-absensi/export-pdf?${params}`

    const link = document.createElement('a')
    link.href = url
    link.click()
    setTimeout(() => setDownloading(null), 2000)
  }

  const selectedKelas = kelas.find(k => String(k.id) === form.kelas_id)

  return (
    <AppLayout title="Laporan Absensi">
      <Head title="Laporan Absensi" />

      <PageHeader
        title="Laporan Absensi"
        description="Export laporan absensi siswa ke PDF atau Excel"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel kiri — form */}
        <div className="space-y-4">

          {/* Form filter */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600" /> Parameter Laporan
            </h3>

            <div className="space-y-3">
              {/* Kelas */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Kelas</label>
                <select value={form.kelas_id} onChange={e => set('kelas_id', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                  <option value="">-- Pilih Kelas --</option>
                  {kelas.map(k => (
                    <option key={k.id} value={k.id}>{k.nama} — {k.jurusan}</option>
                  ))}
                </select>
              </div>

              {/* Bulan & Tahun */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Bulan</label>
                  <select value={form.bulan} onChange={e => set('bulan', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                    {BULAN.map((b, i) => <option key={i} value={i+1}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Tahun</label>
                  <select value={form.tahun} onChange={e => set('tahun', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                    {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>

              {/* Tipe laporan */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Tipe Laporan</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['harian', 'rekap'] as const).map(t => (
                    <button key={t} type="button" onClick={() => set('tipe', t)}
                      className={cn(
                        'h-9 rounded-lg border text-xs font-medium transition-all capitalize',
                        form.tipe === t
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                      )}>
                      {t === 'harian' ? '📋 Harian' : '📊 Rekap'}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-gray-400 mt-1.5">
                  {form.tipe === 'harian'
                    ? 'Daftar absensi per hari per siswa'
                    : 'Rekap jumlah hadir/alfa per siswa dalam sebulan'
                  }
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2 mt-5">
              <button onClick={handlePreview} disabled={!form.kelas_id || loadingPrev}
                className="w-full h-10 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2 transition-colors">
                {loadingPrev
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <Eye className="w-4 h-4" />
                }
                Preview Data
              </button>
              <button onClick={() => handleExport('excel')} disabled={!form.kelas_id || !!downloading}
                className="w-full h-10 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2 transition-colors">
                {downloading === 'excel'
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <FileSpreadsheet className="w-4 h-4" />
                }
                Export Excel (.xlsx)
              </button>
              <button onClick={() => handleExport('pdf')} disabled={!form.kelas_id || !!downloading}
                className="w-full h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium disabled:opacity-40 flex items-center justify-center gap-2 transition-colors">
                {downloading === 'pdf'
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : <FileText className="w-4 h-4" />
                }
                Export PDF
              </button>
            </div>
          </div>

          {/* Info format */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h4 className="text-xs font-semibold text-gray-700 mb-3">Format Export</h4>
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-xs text-gray-600">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Excel (.xlsx)</p>
                  <p className="text-gray-400">Bisa diedit, filter, sort. Cocok untuk pengolahan data lanjutan.</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-xs text-gray-600">
                <FileText className="w-3.5 h-3.5 text-red-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">PDF</p>
                  <p className="text-gray-400">Format cetak siap print dengan tanda tangan wali kelas.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel kanan — preview */}
        <div className="lg:col-span-2">
          {preview ? (
            <div className="bg-white rounded-xl border border-gray-100">
              {/* Header preview */}
              <div className="px-5 py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      Preview — Kelas {preview.kelas}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {preview.jurusan} | {BULAN[Number(form.bulan) - 1]} {form.tahun} |
                      {form.tipe === 'harian' ? ' Laporan Harian' : ' Rekap Bulanan'} |
                      {preview.total} baris
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleExport('excel')}
                      className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
                      <Download className="w-3.5 h-3.5" /> Excel
                    </button>
                    <button onClick={() => handleExport('pdf')}
                      className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium">
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabel preview */}
              <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                {form.tipe === 'harian' ? (
                  <table className="w-full">
                    <thead className="sticky top-0">
                      <tr className="border-b border-gray-100 bg-gray-50">
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">NIS</th>
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">Nama</th>
                        <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">Tanggal</th>
                        <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">Masuk</th>
                        <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">Keluar</th>
                        <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {(preview.records as PreviewRowHarian[]).map((row, i) => (
                        <tr key={i} className="hover:bg-gray-50/50">
                          <td className="px-4 py-2 text-xs text-gray-500 font-mono">{row.nis}</td>
                          <td className="px-4 py-2 text-xs font-medium text-gray-900">{row.nama}</td>
                          <td className="px-4 py-2 text-xs text-center text-gray-600">
                            <span className="text-gray-400">{row.hari}</span> {row.tanggal}
                          </td>
                          <td className="px-4 py-2 text-xs text-center font-mono text-gray-900">{row.jam_masuk}</td>
                          <td className="px-4 py-2 text-xs text-center font-mono text-gray-900">{row.jam_keluar}</td>
                          <td className="px-4 py-2 text-center">
                            <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', statusColors[row.status] ?? 'bg-gray-100 text-gray-600')}>
                              {row.status_label}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full">
                    <thead className="sticky top-0">
                      <tr className="border-b border-gray-100 bg-gray-50">
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">NIS</th>
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">Nama</th>
                        <th className="text-center text-xs font-semibold text-green-600 uppercase px-3 py-2.5">H</th>
                        <th className="text-center text-xs font-semibold text-amber-600 uppercase px-3 py-2.5">T</th>
                        <th className="text-center text-xs font-semibold text-blue-600 uppercase px-3 py-2.5">I</th>
                        <th className="text-center text-xs font-semibold text-violet-600 uppercase px-3 py-2.5">S</th>
                        <th className="text-center text-xs font-semibold text-red-600 uppercase px-3 py-2.5">A</th>
                        <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-2.5">%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {(preview.records as PreviewRowRekap[]).map((row, i) => {
                        const pct   = row.pct
                        const color = pct >= 90 ? 'text-green-600' : pct >= 75 ? 'text-amber-600' : 'text-red-600'
                        return (
                          <tr key={i} className="hover:bg-gray-50/50">
                            <td className="px-4 py-2 text-xs text-gray-500 font-mono">{row.nis}</td>
                            <td className="px-4 py-2 text-xs font-medium text-gray-900">{row.nama}</td>
                            <td className="px-3 py-2 text-center text-xs font-semibold text-green-700">{row.hadir}</td>
                            <td className="px-3 py-2 text-center text-xs font-semibold text-amber-700">{row.terlambat}</td>
                            <td className="px-3 py-2 text-center text-xs font-semibold text-blue-700">{row.izin}</td>
                            <td className="px-3 py-2 text-center text-xs font-semibold text-violet-700">{row.sakit}</td>
                            <td className="px-3 py-2 text-center text-xs font-semibold text-red-700">{row.alfa}</td>
                            <td className="px-4 py-2 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                  <div className="h-full rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                                </div>
                                <span className={cn('text-xs font-bold', color)}>{pct}%</span>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {preview.records.length === 0 && (
                <div className="text-center py-10 text-gray-400 text-sm">
                  Tidak ada data absensi untuk parameter yang dipilih.
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 h-full min-h-80 flex flex-col items-center justify-center text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-blue-400" />
              </div>
              <p className="text-gray-500 text-sm font-medium mb-1">Belum ada preview</p>
              <p className="text-gray-400 text-xs mb-4">
                Pilih kelas, bulan, tahun, dan tipe laporan,<br />lalu klik <strong>Preview Data</strong>
              </p>
              <div className="flex flex-wrap justify-center gap-3 text-xs text-gray-400">
                {[
                  { icon: CheckCircle2, label: 'Hadir', color: 'text-green-500' },
                  { icon: Clock,        label: 'Terlambat', color: 'text-amber-500' },
                  { icon: FileX,        label: 'Izin', color: 'text-blue-500' },
                  { icon: Heart,        label: 'Sakit', color: 'text-violet-500' },
                  { icon: AlertCircle,  label: 'Alfa', color: 'text-red-500' },
                ].map(({ icon: Icon, label, color }) => (
                  <div key={label} className="flex items-center gap-1">
                    <Icon className={cn('w-3.5 h-3.5', color)} />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
