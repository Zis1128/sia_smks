import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import {
  Users, UserCheck, AlertCircle, Clock,
  CheckCircle2, X, ReceiptText,
  FileText, ChevronDown, ChevronUp,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  CartesianGrid, Tooltip,
} from 'recharts'

interface KelasInfo   { id: number; nama: string; tingkat: string; jurusan: string|null; kode_jurusan: string|null }
interface GuruInfo    { nama: string; jabatan: string|null }
interface SiswaAbsensi { id: number; nama: string; nis: string; no_hp: string|null; status_absensi: string; jam_masuk: string|null; keterangan: string|null }
interface TagihanItem { nama_siswa: string|null; jenis: string|null; sisa_format: string; is_overdue: boolean; jatuh_tempo: string|null }
interface IzinItem    { id: number; nama: string|null; jenis: string; tanggal: string; keterangan: string|null }
interface Rekap7Hari  { label: string; hadir: number; tidak: number }
interface Summary {
  total_siswa: number; hadir: number; alfa: number; sakit: number; izin: number
  belum_absensi: number; pct_hadir: number; rekap_bulan: Record<string,number>
  tagihan_belum: number; izin_pending: number
}
interface Props {
  guru: GuruInfo; kelas: KelasInfo|null; error?: string
  summary: Summary; siswa: SiswaAbsensi[]
  tagihanBelumLunas: TagihanItem[]; izinPending: IzinItem[]
  rekap7Hari: Rekap7Hari[]; tanggal: string
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  hadir:  { label: 'Hadir',  color: 'text-green-700', bg: 'bg-green-100' },
  alfa:   { label: 'Alfa',   color: 'text-red-700',   bg: 'bg-red-100'   },
  sakit:  { label: 'Sakit',  color: 'text-amber-700', bg: 'bg-amber-100' },
  izin:   { label: 'Izin',   color: 'text-blue-700',  bg: 'bg-blue-100'  },
  belum:  { label: 'Belum',  color: 'text-gray-500',  bg: 'bg-gray-100'  },
}

export default function WaliKelasPage({
  guru, kelas, error, summary, siswa, tagihanBelumLunas, izinPending, rekap7Hari, tanggal
}: Props) {
  const [search,      setSearch]    = useState('')
  const [filterStatus,setFilter]    = useState('')
  const [showSiswa,   setShowSiswa] = useState(true)
  const [showTagihan, setShowTag]   = useState(false)
  const [approvingId, setApprov]    = useState<number|null>(null)

  if (error || !kelas) {
    return (
      <AppLayout title="Wali Kelas">
        <Head title="Wali Kelas" />
        <div className="text-center py-20">
          <Users className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">{error ?? 'Kelas tidak ditemukan.'}</p>
          <p className="text-gray-400 text-xs mt-1">Hubungi admin untuk mengatur penugasan wali kelas.</p>
        </div>
      </AppLayout>
    )
  }

  const filtered = siswa.filter(s => {
    if (search && !s.nama.toLowerCase().includes(search.toLowerCase()) && !s.nis.includes(search)) return false
    if (filterStatus && s.status_absensi !== filterStatus) return false
    return true
  })

  function handleApprove(id: number, action: 'approve'|'reject') {
    setApprov(id)
    router.patch(`/guru/wali-kelas/izin/${id}`, { action }, {
      onFinish: () => setApprov(null),
    })
  }

  return (
    <AppLayout title="Wali Kelas">
      <Head title={`Wali Kelas — ${kelas.nama}`} />

      {/* Header Kelas */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-5 mb-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-xs mb-1">Wali Kelas · {guru.nama}</p>
            <h1 className="text-2xl font-bold">{kelas.nama}</h1>
            <p className="text-blue-200 text-sm mt-1">{kelas.jurusan} · Tingkat {kelas.tingkat}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{summary.total_siswa}</p>
            <p className="text-blue-200 text-xs">Total Siswa</p>
          </div>
        </div>
        <p className="text-blue-200 text-xs mt-3">{tanggal}</p>
      </div>

      {/* Alert izin pending */}
      {izinPending.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-800 mb-2">
                {izinPending.length} izin menunggu persetujuan Anda
              </p>
              <div className="space-y-2">
                {izinPending.map(iz => (
                  <div key={iz.id} className="flex items-center justify-between bg-white rounded-lg p-2.5 border border-amber-200">
                    <div>
                      <p className="text-xs font-semibold text-gray-900">{iz.nama}</p>
                      <p className="text-[10px] text-gray-500">{iz.jenis} · {iz.tanggal} {iz.keterangan && `· ${iz.keterangan}`}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleApprove(iz.id, 'approve')}
                        disabled={approvingId === iz.id}
                        className="h-7 px-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium disabled:opacity-50 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Setujui
                      </button>
                      <button
                        onClick={() => handleApprove(iz.id, 'reject')}
                        disabled={approvingId === iz.id}
                        className="h-7 px-2.5 rounded-lg border border-red-300 text-red-600 text-xs font-medium hover:bg-red-50 disabled:opacity-50 flex items-center gap-1">
                        <X className="w-3 h-3" /> Tolak
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary Absensi Hari Ini */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
        {[
          { label: 'Hadir',  val: summary.hadir,         color: 'bg-green-50 text-green-700 border-green-200' },
          { label: 'Alfa',   val: summary.alfa,           color: 'bg-red-50 text-red-700 border-red-200'       },
          { label: 'Sakit',  val: summary.sakit,          color: 'bg-amber-50 text-amber-700 border-amber-200' },
          { label: 'Izin',   val: summary.izin,           color: 'bg-blue-50 text-blue-700 border-blue-200'    },
          { label: 'Belum',  val: summary.belum_absensi,  color: 'bg-gray-50 text-gray-600 border-gray-200'    },
          { label: 'Pct',    val: `${summary.pct_hadir}%`,color: summary.pct_hadir >= 80 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200' },
        ].map(s => (
          <div key={s.label} className={cn('rounded-xl border p-3 text-center', s.color)}>
            <p className="text-lg font-bold">{s.val}</p>
            <p className="text-[10px] mt-0.5 opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Chart 7 Hari */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Kehadiran 7 Hari Terakhir</h3>
          {rekap7Hari.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-gray-300 text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={rekap7Hari} barSize={18} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 11 }} />
                <Bar dataKey="hadir" name="Hadir"      fill="#22c55e" radius={[3,3,0,0]} />
                <Bar dataKey="tidak" name="Tdk Hadir"  fill="#fca5a5" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Tagihan Belum Lunas */}
        <div className="bg-white rounded-xl border border-gray-100">
          <button onClick={() => setShowTag(!showTagihan)}
            className="w-full flex items-center justify-between px-5 py-3.5 border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <ReceiptText className="w-4 h-4 text-red-500" />
              Tagihan Belum Lunas
              {summary.tagihan_belum > 0 && (
                <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">
                  {summary.tagihan_belum}
                </span>
              )}
            </h3>
            {showTagihan ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
          </button>

          {showTagihan && (
            tagihanBelumLunas.length === 0 ? (
              <div className="text-center py-6">
                <CheckCircle2 className="w-7 h-7 text-green-300 mx-auto mb-1.5" />
                <p className="text-xs text-gray-400">Semua tagihan lunas!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {tagihanBelumLunas.map((t, i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                    <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', t.is_overdue ? 'bg-red-500' : 'bg-amber-400')} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{t.nama_siswa}</p>
                      <p className="text-[10px] text-gray-400 truncate">{t.jenis}</p>
                    </div>
                    <p className={cn('text-xs font-bold flex-shrink-0', t.is_overdue ? 'text-red-600' : 'text-amber-600')}>
                      {t.sisa_format}
                    </p>
                  </div>
                ))}
                {summary.tagihan_belum > 5 && (
                  <p className="text-center text-xs text-gray-400 py-2">+{summary.tagihan_belum - 5} lainnya</p>
                )}
              </div>
            )
          )}
        </div>
      </div>

      {/* Daftar Siswa */}
      <div className="bg-white rounded-xl border border-gray-100">
        <button onClick={() => setShowSiswa(!showSiswa)}
          className="w-full flex items-center justify-between px-5 py-4 border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            Daftar Siswa
            <span className="text-xs text-gray-400 font-normal">({siswa.length})</span>
          </h3>
          {showSiswa ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>

        {showSiswa && (
          <>
            {/* Filter */}
            <div className="flex flex-wrap gap-2 p-4 border-b border-gray-50">
              <div className="relative flex-1 min-w-36">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Cari nama atau NIS..."
                  className="w-full h-8 pl-8 pr-3 rounded-lg border border-gray-300 text-xs outline-none focus:border-blue-500" />
              </div>
              <div className="flex gap-1">
                {['', 'hadir', 'alfa', 'sakit', 'izin', 'belum'].map(s => (
                  <button key={s} onClick={() => setFilter(s)}
                    className={cn(
                      'h-8 px-3 rounded-lg text-xs font-medium transition-colors border',
                      filterStatus === s
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    )}>
                    {s === '' ? 'Semua' : statusConfig[s]?.label ?? s}
                  </button>
                ))}
              </div>
            </div>

            {/* Tabel siswa */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-50">
                    <th className="text-left text-xs font-semibold text-gray-500 px-5 py-2.5">#</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-2.5">Nama</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-2.5 hidden sm:table-cell">NIS</th>
                    <th className="text-center text-xs font-semibold text-gray-500 px-4 py-2.5">Status Hari Ini</th>
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-2.5 hidden md:table-cell">Jam Masuk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-8 text-gray-400 text-sm">Tidak ada siswa ditemukan.</td></tr>
                  ) : (
                    filtered.map((s, i) => {
                      const sc = statusConfig[s.status_absensi] ?? statusConfig.belum
                      return (
                        <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-5 py-2.5 text-xs text-gray-400">{i + 1}</td>
                          <td className="px-4 py-2.5">
                            <p className="text-sm font-medium text-gray-900">{s.nama}</p>
                            {s.keterangan && <p className="text-[10px] text-gray-400 italic">{s.keterangan}</p>}
                          </td>
                          <td className="px-4 py-2.5 hidden sm:table-cell text-xs text-gray-500">{s.nis}</td>
                          <td className="px-4 py-2.5 text-center">
                            <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', sc.bg, sc.color)}>
                              {sc.label}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 hidden md:table-cell text-xs text-gray-500">
                            {s.jam_masuk ?? '—'}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  )
}
