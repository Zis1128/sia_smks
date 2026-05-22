import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import {
  GraduationCap, Clock, CheckCircle2, AlertCircle,
  Calendar, Wallet, FileText, ChevronRight, BookOpen,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SiswaInfo  { nama: string; nis: string; kelas: string|null; jurusan: string|null; foto: string|null }
interface JadwalItem { mata_pelajaran: string|null; guru: string|null; jam_mulai: string; jam_selesai: string; ruangan: string|null }
interface AbsensiHariIni { status: string; jam_masuk: string|null }
interface Absensi10 { label: string; status: string; color: string }
interface TagihanItem { id: number; jenis: string|null; nama_bulan: string; sisa_format: string; status: string; jatuh_tempo: string|null; is_overdue: boolean }
interface TagihanSummary { sisa: number; lunas: number; total: number; belum: number; overdue: number }
interface IzinItem { jenis: string; tanggal: string; status: string; keterangan: string|null }
interface Props {
  siswa: SiswaInfo; jadwalHariIni: JadwalItem[]
  absensiHariIni: AbsensiHariIni | null
  rekapBulan: Record<string, number>; rekapSemester: Record<string, number>
  pctHadir: number; absensi10Hari: Absensi10[]
  tagihanAktif: TagihanItem[]; tagihanSummary: TagihanSummary
  izinTerakhir: IzinItem[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tanggal: string; hariIni: string; error?: string
}

function formatRp(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

const statusAbsensi: Record<string, { label: string; color: string; bg: string; icon: typeof CheckCircle2 }> = {
  hadir:  { label: 'Hadir',  color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle2 },
  sakit:  { label: 'Sakit',  color: 'text-amber-700', bg: 'bg-amber-100', icon: AlertCircle  },
  izin:   { label: 'Izin',   color: 'text-blue-700',  bg: 'bg-blue-100',  icon: FileText     },
  alfa:   { label: 'Alfa',   color: 'text-red-700',   bg: 'bg-red-100',   icon: AlertCircle  },
  belum:  { label: 'Belum',  color: 'text-gray-500',  bg: 'bg-gray-100',  icon: Clock        },
}

export default function SiswaDashboard({
  siswa, jadwalHariIni, absensiHariIni, rekapBulan, rekapSemester,
  pctHadir, absensi10Hari, tagihanAktif, tagihanSummary,
  izinTerakhir, tahunAktif, tanggal, hariIni, error,
}: Props) {

  if (error) {
    return (
      <AppLayout title="Dashboard"><Head title="Dashboard" />
        <div className="text-center py-20"><p className="text-red-500">{error}</p></div>
      </AppLayout>
    )
  }

  const absensiStatus = absensiHariIni?.status ?? 'belum'
  const absensiInfo   = statusAbsensi[absensiStatus] ?? statusAbsensi.belum
  const AbsensiIcon   = absensiInfo.icon

  // Jam sekarang untuk highlight jadwal aktif
  const now = new Date()

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Siswa" />

      {/* Header — kartu identitas siswa */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-5 mb-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold flex-shrink-0">
            {siswa.nama.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">Halo, {siswa.nama.split(' ')[0]}! 👋</h1>
            <p className="text-blue-200 text-sm">{siswa.kelas} · {siswa.jurusan}</p>
            <p className="text-blue-300 text-xs mt-0.5">NIS: {siswa.nis}</p>
          </div>
          {/* Status absensi hari ini */}
          <div className={cn('px-3 py-2 rounded-xl text-center flex-shrink-0', absensiInfo.bg)}>
            <AbsensiIcon className={cn('w-5 h-5 mx-auto mb-0.5', absensiInfo.color)} />
            <p className={cn('text-xs font-bold', absensiInfo.color)}>{absensiInfo.label}</p>
            <p className="text-[10px] text-gray-500">Hari ini</p>
          </div>
        </div>
        <p className="text-blue-200 text-xs mt-3">{tanggal}</p>
      </div>

      {/* Alert tagihan overdue */}
      {tagihanSummary.overdue > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">
              {tagihanSummary.overdue} tagihan sudah melewati jatuh tempo!
            </p>
            <p className="text-xs text-red-600 mt-0.5">Segera hubungi bendahara sekolah.</p>
          </div>
          <button onClick={() => router.visit('/siswa/tagihan')}
            className="h-8 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium flex-shrink-0">
            Lihat →
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Jadwal Hari Ini */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" /> Jadwal {hariIni}
            </h3>
            <button onClick={() => router.visit('/siswa/jadwal')}
              className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Semua <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          {jadwalHariIni.length === 0 ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-8 h-8 text-green-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Tidak ada jadwal hari ini 🎉</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {jadwalHariIni.map((j, i) => {
                const [jh, jm] = j.jam_mulai.split(':').map(Number)
                const [sh, sm] = j.jam_selesai.split(':').map(Number)
                const start = new Date(); start.setHours(jh, jm, 0)
                const end   = new Date(); end.setHours(sh, sm, 0)
                const isNow = now >= start && now <= end
                const isDone= now > end
                return (
                  <div key={i} className={cn('flex items-start gap-4 px-5 py-3.5', isNow && 'bg-blue-50/40')}>
                    <div className="text-center w-16 flex-shrink-0">
                      <p className={cn('text-sm font-bold', isNow ? 'text-blue-600' : isDone ? 'text-gray-400' : 'text-gray-700')}>
                        {j.jam_mulai}
                      </p>
                      <p className="text-[10px] text-gray-400">{j.jam_selesai}</p>
                    </div>
                    <div className={cn('w-1 rounded-full flex-shrink-0 self-stretch min-h-8',
                      isNow ? 'bg-blue-500' : isDone ? 'bg-gray-200' : 'bg-gray-300'
                    )} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className={cn('text-sm font-semibold', isDone && 'text-gray-400')}>{j.mata_pelajaran}</p>
                        {isNow && <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded-full animate-pulse">Sekarang</span>}
                      </div>
                      <p className={cn('text-xs mt-0.5', isDone ? 'text-gray-400' : 'text-gray-500')}>
                        {j.guru} {j.ruangan && `· ${j.ruangan}`}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Rekap Absensi */}
        <div className="space-y-4">
          {/* Stats absensi semester */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-teal-600" /> Absensi Semester
            </h3>
            {/* Progress kehadiran */}
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Kehadiran</span>
                <span className={cn('font-bold', pctHadir >= 80 ? 'text-green-600' : 'text-amber-600')}>
                  {pctHadir}%
                </span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={cn('h-full rounded-full', pctHadir >= 80 ? 'bg-green-500' : 'bg-amber-500')}
                  style={{ width: `${pctHadir}%` }} />
              </div>
              {pctHadir < 75 && (
                <p className="text-[10px] text-red-500 mt-1">⚠ Kehadiran di bawah 75%!</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'hadir', label: 'Hadir', color: 'text-green-600 bg-green-50' },
                { key: 'sakit', label: 'Sakit', color: 'text-amber-600 bg-amber-50' },
                { key: 'izin',  label: 'Izin',  color: 'text-blue-600 bg-blue-50'   },
                { key: 'alfa',  label: 'Alfa',  color: 'text-red-600 bg-red-50'     },
              ].map(s => (
                <div key={s.key} className={cn('rounded-xl p-2.5 text-center', s.color)}>
                  <p className="text-lg font-bold">{rekapSemester[s.key] ?? 0}</p>
                  <p className="text-[10px] opacity-80">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tagihan summary */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-blue-600" /> Tagihan
            </h3>
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-gray-500">Sisa Tagihan</p>
                <p className={cn('text-lg font-bold', tagihanSummary.sisa > 0 ? 'text-red-600' : 'text-green-600')}>
                  {tagihanSummary.sisa > 0 ? formatRp(tagihanSummary.sisa) : 'Lunas ✓'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Lunas</p>
                <p className="text-sm font-bold text-green-600">{tagihanSummary.lunas}/{tagihanSummary.total}</p>
              </div>
            </div>
            {tagihanAktif.length > 0 && (
              <div className="space-y-1.5 mb-3">
                {tagihanAktif.slice(0, 2).map(t => (
                  <div key={t.id} className={cn(
                    'flex items-center justify-between p-2 rounded-lg text-xs',
                    t.is_overdue ? 'bg-red-50 border border-red-200' : 'bg-amber-50 border border-amber-200'
                  )}>
                    <span className={cn('font-medium truncate flex-1', t.is_overdue ? 'text-red-700' : 'text-amber-700')}>
                      {t.jenis} {t.nama_bulan && `- ${t.nama_bulan}`}
                    </span>
                    <span className={cn('font-bold ml-2 flex-shrink-0', t.is_overdue ? 'text-red-700' : 'text-amber-700')}>
                      {t.sisa_format}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => router.visit('/siswa/tagihan')}
              className="w-full h-8 rounded-lg border border-blue-300 text-blue-600 text-xs font-medium hover:bg-blue-50 transition-colors flex items-center justify-center gap-1">
              Lihat Semua Tagihan <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Absensi 10 Hari */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-violet-600" /> Kehadiran 10 Hari Terakhir
          </h3>
          <button onClick={() => router.visit('/siswa/absensi')}
            className="text-xs text-blue-600 hover:underline flex items-center gap-1">
            Detail <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="flex items-end gap-1.5 overflow-x-auto pb-1">
          {absensi10Hari.map((a, i) => (
            <div key={i} className="flex flex-col items-center gap-1 flex-shrink-0">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: a.color + '25' }}>
                <div className="w-3 h-3 rounded-full" style={{ background: a.color }} />
              </div>
              <p className="text-[9px] text-gray-400 text-center leading-tight">{a.label}</p>
            </div>
          ))}
          {/* Legend */}
          <div className="ml-3 flex flex-col gap-1 flex-shrink-0">
            {[
              { color: '#22c55e', label: 'H' },
              { color: '#f59e0b', label: 'S' },
              { color: '#3b82f6', label: 'I' },
              { color: '#ef4444', label: 'A' },
              { color: '#e5e7eb', label: '?' },
            ].map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: l.color }} />
                <span className="text-[9px] text-gray-400">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Absensi Saya',  href: '/siswa/absensi',  icon: Calendar,  color: 'bg-teal-50 text-teal-700 border-teal-200'   },
          { label: 'Tagihan',       href: '/siswa/tagihan',  icon: Wallet,    color: 'bg-blue-50 text-blue-700 border-blue-200'   },
          { label: 'Ajukan Izin',   href: '/siswa/izin',     icon: FileText,  color: 'bg-violet-50 text-violet-700 border-violet-200'},
          { label: 'Jadwal',        href: '/siswa/jadwal',   icon: BookOpen,  color: 'bg-amber-50 text-amber-700 border-amber-200'  },
        ].map(a => (
          <button key={a.href} onClick={() => router.visit(a.href)}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl border transition-all hover:scale-[1.02] active:scale-95',
              a.color
            )}>
            <a.icon className="w-6 h-6" />
            <span className="text-xs font-semibold">{a.label}</span>
          </button>
        ))}
      </div>
    </AppLayout>
  )
}
