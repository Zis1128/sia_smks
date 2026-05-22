import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import {
  BookOpen, Users, UserCheck, Clock,
  AlertCircle, Calendar, CheckCircle2,
  ChevronDown, ChevronUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  CartesianGrid, Tooltip, Cell,
} from 'recharts'

interface GuruInfo { nama: string; nip: string|null; jabatan: string|null }
interface JadwalItem { id: number; mata_pelajaran: string|null; kelas: string|null; kelas_id: number; jam_mulai: string; jam_selesai: string; ruangan: string|null }
interface AbsensiKelas { kelas_id: number; kelas: string|null; total_siswa: number; hadir: number; alfa: number; sakit: number; izin: number; pct_hadir: number; siswa_alfa: string[] }
interface Absensi5Hari { label: string; hadir: number; tidak: number; pct: number }
interface Summary { total_kelas: number; total_jadwal: number; total_hadir: number; total_siswa: number; pct_hadir: number; hari_ini: string }
interface Props {
  guru: GuruInfo; jadwalHariIni: JadwalItem[]
  jadwalMinggu: Record<string, { mata_pelajaran: string|null; kelas: string|null; jam_mulai: string; jam_selesai: string }[]>
  absensiKelas: AbsensiKelas[]; absensi5Hari: Absensi5Hari[]
  summary: Summary; tanggal: string
}

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']

export default function GuruDashboard({
  guru, jadwalHariIni, jadwalMinggu, absensiKelas, absensi5Hari, summary, tanggal
}: Props) {
  const [expandKelas, setExpandKelas] = useState<number|null>(null)
  const [showJadwal,  setShowJadwal]  = useState(false)

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Guru" />

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center text-lg font-bold text-blue-700 flex-shrink-0">
            {guru.nama.charAt(0)}
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Selamat datang, {guru.nama.split(' ')[0]}!</h1>
            <p className="text-sm text-gray-500">{tanggal} {guru.jabatan && `· ${guru.jabatan}`}</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Jadwal Hari Ini', value: summary.total_jadwal, sub: `${summary.total_kelas} kelas diajar`,  color: 'bg-blue-50 text-blue-700',   icon: BookOpen    },
          { label: 'Siswa Diajar',    value: summary.total_siswa,  sub: 'total semua kelas',                   color: 'bg-violet-50 text-violet-700',icon: Users       },
          { label: 'Hadir Hari Ini',  value: summary.total_hadir,  sub: `${summary.pct_hadir}% kehadiran`,     color: summary.pct_hadir >= 80 ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700', icon: UserCheck },
          { label: 'Tidak Hadir',     value: summary.total_siswa - summary.total_hadir, sub: 'alfa/sakit/izin', color: 'bg-red-50 text-red-700',      icon: AlertCircle },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={cn('text-2xl font-bold', s.color.split(' ')[1])}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Jadwal Hari Ini */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-100">
            <Clock className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-semibold text-gray-900">Jadwal {summary.hari_ini}</h3>
            <span className="ml-auto text-xs text-gray-400">{jadwalHariIni.length} jam</span>
          </div>
          {jadwalHariIni.length === 0 ? (
            <div className="text-center py-10">
              <CheckCircle2 className="w-8 h-8 text-green-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">Tidak ada jadwal hari ini</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {jadwalHariIni.map((j, i) => {
                const now      = new Date()
                const [jh, jm] = j.jam_mulai.split(':').map(Number)
                const [sh, sm] = j.jam_selesai.split(':').map(Number)
                const start    = new Date(); start.setHours(jh, jm, 0)
                const end      = new Date(); end.setHours(sh, sm, 0)
                const isNow    = now >= start && now <= end
                const isDone   = now > end

                return (
                  <div key={i} className={cn('flex items-start gap-3 px-5 py-3',
                    isNow && 'bg-blue-50/40'
                  )}>
                    <div className="flex flex-col items-center flex-shrink-0 mt-0.5">
                      <div className={cn('w-2.5 h-2.5 rounded-full',
                        isNow ? 'bg-blue-500 animate-pulse' : isDone ? 'bg-gray-300' : 'bg-gray-200'
                      )} />
                      {i < jadwalHariIni.length - 1 && <div className="w-0.5 h-8 bg-gray-100 mt-1" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-gray-900">{j.mata_pelajaran}</p>
                        {isNow && <span className="text-[10px] bg-blue-500 text-white px-1.5 py-0.5 rounded-full">Sekarang</span>}
                        {isDone && <span className="text-[10px] text-gray-400">Selesai</span>}
                      </div>
                      <p className="text-xs text-gray-500">{j.kelas} {j.ruangan && `· ${j.ruangan}`}</p>
                      <p className="text-xs text-blue-600 font-medium mt-0.5">{j.jam_mulai} – {j.jam_selesai}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Absensi Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-green-600" /> Kehadiran 5 Hari Terakhir
          </h3>
          {absensi5Hari.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-300 text-sm">
              Belum ada data absensi
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={absensi5Hari} barSize={20} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                // ✅ Sesudah
                <Tooltip
                  formatter={(value: any, name: any) => [value, name === 'hadir' ? 'Hadir' : 'Tidak Hadir']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 11 }}
                />
                <Bar dataKey="hadir" name="Hadir"        fill="#22c55e" radius={[3,3,0,0]} />
                <Bar dataKey="tidak" name="Tidak Hadir"  fill="#fca5a5" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Absensi per Kelas */}
      {absensiKelas.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 mb-6">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-violet-600" /> Detail Absensi Hari Ini
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {absensiKelas.map(k => (
              <div key={k.kelas_id}>
                <button
                  onClick={() => setExpandKelas(expandKelas === k.kelas_id ? null : k.kelas_id)}
                  className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50 transition-colors text-left">
                  {/* Kelas info */}
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0',
                    k.pct_hadir >= 80 ? 'bg-green-100 text-green-700' : k.pct_hadir >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  )}>
                    {k.pct_hadir}%
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">{k.kelas}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full',
                          k.pct_hadir >= 80 ? 'bg-green-500' : k.pct_hadir >= 60 ? 'bg-amber-500' : 'bg-red-500'
                        )} style={{ width: `${k.pct_hadir}%` }} />
                      </div>
                    </div>
                  </div>
                  {/* Stats */}
                  <div className="flex items-center gap-3 text-xs flex-shrink-0">
                    <div className="text-center">
                      <p className="font-bold text-green-600">{k.hadir}</p>
                      <p className="text-gray-400">Hadir</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-amber-600">{k.sakit}</p>
                      <p className="text-gray-400">Sakit</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-blue-600">{k.izin}</p>
                      <p className="text-gray-400">Izin</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-red-600">{k.alfa}</p>
                      <p className="text-gray-400">Alfa</p>
                    </div>
                  </div>
                  {expandKelas === k.kelas_id
                    ? <ChevronUp   className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  }
                </button>

                {/* Expand — daftar siswa alfa */}
                {expandKelas === k.kelas_id && k.siswa_alfa.length > 0 && (
                  <div className="px-5 pb-3 bg-red-50/30">
                    <p className="text-xs font-semibold text-red-600 mb-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> Siswa Alfa ({k.alfa}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {k.siswa_alfa.map((nama, i) => (
                        <span key={i} className="text-xs bg-red-100 text-red-700 px-2.5 py-1 rounded-full">
                          {nama}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {expandKelas === k.kelas_id && k.siswa_alfa.length === 0 && (
                  <div className="px-5 pb-3 bg-green-50/30">
                    <p className="text-xs text-green-600 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Semua siswa hadir!
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Jadwal Minggu Ini */}
      <div className="bg-white rounded-xl border border-gray-100">
        <button
          onClick={() => setShowJadwal(!showJadwal)}
          className="w-full flex items-center justify-between px-5 py-4 border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" /> Jadwal Minggu Ini
          </h3>
          {showJadwal ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </button>

        {showJadwal && (
          <div className="p-5">
            {Object.keys(jadwalMinggu).length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Belum ada jadwal minggu ini</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {HARI.filter(h => jadwalMinggu[h]).map(hari => (
                  <div key={hari}>
                    <p className={cn(
                      'text-xs font-bold mb-2 px-2 py-1 rounded-lg inline-block',
                      hari === summary.hari_ini ? 'bg-blue-100 text-blue-700' : 'text-gray-500'
                    )}>
                      {hari} {hari === summary.hari_ini && '(Hari Ini)'}
                    </p>
                    <div className="space-y-2">
                      {(jadwalMinggu[hari] ?? []).map((j, i) => (
                        <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                          <div className="w-1 h-full min-h-6 rounded-full bg-blue-400 flex-shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-gray-900">{j.mata_pelajaran}</p>
                            <p className="text-[10px] text-gray-500">{j.kelas}</p>
                            <p className="text-[10px] text-blue-600 font-medium">{j.jam_mulai} – {j.jam_selesai}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
