import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import {
  GraduationCap, CheckCircle2, AlertCircle,
  Calendar, Wallet, Clock, BookOpen,
  ChevronRight, TrendingUp, PhoneCall,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface OrangTuaInfo { nama: string; hubungan: string }
interface SiswaInfo    { nama: string; nis: string; kelas: string|null; jurusan: string|null }
interface AbsensiHariIni { status: string; jam_masuk: string|null }
interface Absensi7   { label: string; status: string; color: string }
interface JadwalItem { mata_pelajaran: string|null; guru: string|null; jam_mulai: string; jam_selesai: string }
interface TagihanItem { id: number; jenis: string|null; nama_bulan: string; sisa: number; sisa_format: string; status: string; jatuh_tempo: string|null; is_overdue: boolean }
interface TagihanSummary { total_sisa: number; lunas: number; total: number; belum: number; overdue: number }
interface Props {
  orangTua: OrangTuaInfo; siswa: SiswaInfo
  absensiHariIni: AbsensiHariIni | null
  rekapBulan: Record<string,number>; rekapSemester: Record<string,number>
  pctHadir: number; absensi7Hari: Absensi7[]
  jadwalHariIni: JadwalItem[]; tagihanAktif: TagihanItem[]
  tagihanSummary: TagihanSummary
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tanggal: string; hariIni: string; bulanIni: string; error?: string
}

function formatRp(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

const statusConfig: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  hadir: { label: 'Hadir',        color: 'text-green-700', bg: 'bg-green-100', dot: 'bg-green-500' },
  sakit: { label: 'Sakit',        color: 'text-amber-700', bg: 'bg-amber-100', dot: 'bg-amber-500' },
  izin:  { label: 'Izin',         color: 'text-blue-700',  bg: 'bg-blue-100',  dot: 'bg-blue-500'  },
  alfa:  { label: 'Tidak Hadir',  color: 'text-red-700',   bg: 'bg-red-100',   dot: 'bg-red-500'   },
  belum: { label: 'Belum Absen',  color: 'text-gray-500',  bg: 'bg-gray-100',  dot: 'bg-gray-300'  },
}

export default function OrangTuaDashboard({
  orangTua, siswa, absensiHariIni, rekapBulan, rekapSemester,
  pctHadir, absensi7Hari, jadwalHariIni, tagihanAktif, tagihanSummary,
  tahunAktif, tanggal, hariIni, bulanIni, error,
}: Props) {

  if (error) {
    return (
      <AppLayout title="Dashboard"><Head title="Dashboard" />
        <div className="text-center py-20">
          <GraduationCap className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">{error}</p>
        </div>
      </AppLayout>
    )
  }

  const absensiStatus = absensiHariIni?.status ?? 'belum'
  const absensiInfo   = statusConfig[absensiStatus] ?? statusConfig.belum

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Orang Tua" />

      {/* Header — info anak */}
      <div className="bg-gradient-to-r from-teal-600 to-teal-700 rounded-2xl p-5 mb-6 text-white">
        <p className="text-teal-200 text-xs mb-2">{orangTua.hubungan} dari</p>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold flex-shrink-0">
            {siswa.nama.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{siswa.nama}</h1>
            <p className="text-teal-200 text-sm">{siswa.kelas} · {siswa.jurusan}</p>
            <p className="text-teal-300 text-xs mt-0.5">NIS: {siswa.nis}</p>
          </div>
          {/* Badge absensi hari ini */}
          <div className={cn('px-3 py-2.5 rounded-xl text-center flex-shrink-0 bg-white/10 border border-white/20')}>
            <div className={cn('w-3 h-3 rounded-full mx-auto mb-1', absensiInfo.dot)} />
            <p className="text-xs font-bold text-white">{absensiInfo.label}</p>
            <p className="text-[10px] text-teal-200">Hari ini</p>
            {absensiHariIni?.jam_masuk && (
              <p className="text-[10px] text-teal-200">{absensiHariIni.jam_masuk}</p>
            )}
          </div>
        </div>
        <p className="text-teal-200 text-xs mt-3">{tanggal}</p>
      </div>

      {/* Alert overdue */}
      {tagihanSummary.overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">
              {tagihanSummary.overdue} tagihan melewati jatuh tempo!
            </p>
            <p className="text-xs text-red-600 mt-0.5">Hubungi bendahara sekolah untuk segera melunasinya.</p>
          </div>
          <button onClick={() => router.visit('/orang-tua/tagihan')}
            className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium flex-shrink-0">
            Bayar →
          </button>
        </div>
      )}

      {/* Alert alfa */}
      {absensiStatus === 'alfa' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">
              {siswa.nama.split(' ')[0]} tidak hadir tanpa keterangan hari ini
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              Mohon konfirmasi ke wali kelas jika ada keterangan.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-amber-600">
            <PhoneCall className="w-3.5 h-3.5" /> Hubungi sekolah
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Absensi Panel */}
        <div className="space-y-4">
          {/* Kehadiran semester */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" /> Kehadiran Semester
            </h3>
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-gray-500">Persentase hadir</span>
                <span className={cn('font-bold', pctHadir >= 80 ? 'text-green-600' : 'text-amber-600')}>
                  {pctHadir}%
                </span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={cn('h-full rounded-full', pctHadir >= 80 ? 'bg-green-500' : 'bg-amber-500')}
                  style={{ width: `${pctHadir}%` }} />
              </div>
              {pctHadir < 75 && (
                <p className="text-[10px] text-red-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Kehadiran di bawah minimum 75%!
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'hadir', label: 'Hadir',        color: 'bg-green-50 text-green-700' },
                { key: 'sakit', label: 'Sakit',         color: 'bg-amber-50 text-amber-700' },
                { key: 'izin',  label: 'Izin',          color: 'bg-blue-50 text-blue-700'   },
                { key: 'alfa',  label: 'Tanpa Ket.',    color: 'bg-red-50 text-red-700'     },
              ].map(s => (
                <div key={s.key} className={cn('rounded-xl p-2.5 text-center', s.color)}>
                  <p className="text-xl font-bold">{rekapSemester[s.key] ?? 0}</p>
                  <p className="text-[10px] opacity-80">{s.label}</p>
                </div>
              ))}
            </div>
            <button onClick={() => router.visit('/orang-tua/absensi')}
              className="w-full mt-3 h-8 rounded-lg border border-teal-300 text-teal-600 text-xs font-medium hover:bg-teal-50 transition-colors flex items-center justify-center gap-1">
              Lihat Detail Absensi <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* Riwayat 7 hari */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">7 Hari Terakhir</h3>
            <div className="flex items-center gap-1.5 flex-wrap">
              {absensi7Hari.map((a, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: a.color + '25' }}>
                    <div className="w-3 h-3 rounded-full" style={{ background: a.color }} />
                  </div>
                  <p className="text-[9px] text-gray-400">{a.label.split(' ')[0]}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {Object.entries(statusConfig).filter(([k]) => k !== 'belum').map(([k, v]) => (
                <div key={k} className="flex items-center gap-1 text-[10px] text-gray-500">
                  <div className={cn('w-2 h-2 rounded-full', v.dot)} />
                  {v.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Jadwal Hari Ini */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" /> Jadwal {hariIni}
            </h3>
            <span className="text-xs text-gray-400">{jadwalHariIni.length} pelajaran</span>
          </div>
          {jadwalHariIni.length === 0 ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-8 h-8 text-green-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Tidak ada jadwal hari ini</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {jadwalHariIni.map((j, i) => {
                const now  = new Date()
                const [jh, jm] = j.jam_mulai.split(':').map(Number)
                const [sh, sm] = j.jam_selesai.split(':').map(Number)
                const start = new Date(); start.setHours(jh, jm, 0)
                const end   = new Date(); end.setHours(sh, sm, 0)
                const isNow = now >= start && now <= end
                const isDone= now > end
                return (
                  <div key={i} className={cn('flex items-start gap-3 px-5 py-3', isNow && 'bg-blue-50/40')}>
                    <div className="text-center w-14 flex-shrink-0">
                      <p className={cn('text-xs font-bold', isNow ? 'text-blue-600' : isDone ? 'text-gray-400' : 'text-gray-700')}>
                        {j.jam_mulai}
                      </p>
                      <p className="text-[10px] text-gray-400">{j.jam_selesai}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={cn('text-xs font-semibold truncate', isDone && 'text-gray-400')}>
                          {j.mata_pelajaran}
                        </p>
                        {isNow && <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded-full flex-shrink-0">Sedang berlangsung</span>}
                      </div>
                      <p className={cn('text-[10px] mt-0.5', isDone ? 'text-gray-400' : 'text-gray-500')}>
                        {j.guru}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Tagihan */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-blue-600" /> Tagihan Anak
            </h3>
            <button onClick={() => router.visit('/orang-tua/tagihan')}
              className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Semua <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="p-4">
            {/* Progress lunas */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-500">Tagihan Lunas</span>
              <span className="text-xs font-bold text-green-600">
                {tagihanSummary.lunas}/{tagihanSummary.total}
              </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-green-500 rounded-full"
                style={{ width: tagihanSummary.total > 0 ? `${Math.round((tagihanSummary.lunas/tagihanSummary.total)*100)}%` : '0%' }} />
            </div>

            {tagihanSummary.total_sisa > 0 && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 mb-3">
                <p className="text-xs text-red-600 font-medium">Total Sisa Tagihan</p>
                <p className="text-lg font-bold text-red-700">{formatRp(tagihanSummary.total_sisa)}</p>
              </div>
            )}

            {tagihanAktif.length === 0 ? (
              <div className="text-center py-4">
                <CheckCircle2 className="w-8 h-8 text-green-300 mx-auto mb-1.5" />
                <p className="text-xs text-green-600 font-medium">Semua tagihan lunas! ✓</p>
              </div>
            ) : (
              <div className="space-y-2">
                {tagihanAktif.slice(0, 3).map(t => (
                  <div key={t.id} className={cn(
                    'flex items-center justify-between p-2.5 rounded-xl text-xs border',
                    t.is_overdue ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
                  )}>
                    <div className="min-w-0">
                      <p className={cn('font-semibold truncate', t.is_overdue ? 'text-red-700' : 'text-amber-700')}>
                        {t.jenis} {t.nama_bulan && `— ${t.nama_bulan}`}
                      </p>
                      {t.jatuh_tempo && (
                        <p className={cn('text-[10px] mt-0.5', t.is_overdue ? 'text-red-500' : 'text-amber-500')}>
                          {t.is_overdue ? '⚠ Lewat: ' : 'Tempo: '}{t.jatuh_tempo}
                        </p>
                      )}
                    </div>
                    <p className={cn('font-bold ml-2 flex-shrink-0', t.is_overdue ? 'text-red-700' : 'text-amber-700')}>
                      {t.sisa_format}
                    </p>
                  </div>
                ))}
                {tagihanSummary.belum > 3 && (
                  <p className="text-center text-xs text-gray-400">+{tagihanSummary.belum - 3} tagihan lainnya</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {[
          { label: 'Detail Absensi',  href: '/orang-tua/absensi',  icon: Calendar,     color: 'bg-teal-50 text-teal-700 border-teal-200'   },
          { label: 'Tagihan Anak',    href: '/orang-tua/tagihan',  icon: Wallet,       color: 'bg-blue-50 text-blue-700 border-blue-200'   },
          { label: 'Hubungi Sekolah', href: 'tel:',                icon: PhoneCall,    color: 'bg-green-50 text-green-700 border-green-200' },
        ].map(a => (
          <button key={a.label} onClick={() => router.visit(a.href)}
            className={cn(
              'flex items-center gap-3 p-4 rounded-xl border transition-all hover:scale-[1.02] active:scale-95',
              a.color
            )}>
            <a.icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-semibold">{a.label}</span>
            <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
          </button>
        ))}
      </div>
    </AppLayout>
  )
}
