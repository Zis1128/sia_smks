import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import {
  Users, GraduationCap, BookOpen, School,
  UserCheck, AlertCircle, Clock, BarChart2,
  ClipboardList,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  CartesianGrid, Tooltip, Cell, PieChart, Pie,
} from 'recharts'

interface Summary {
  total_siswa: number; total_guru: number; total_kelas: number; total_mapel: number
  hadir_siswa: number; alfa_siswa: number; pct_siswa: number
  hadir_guru: number; pct_guru: number; jadwal_hari: number
}
interface JadwalItem  { id: number; guru: string|null; mata_pelajaran: string|null; kelas: string|null; jam_mulai: string; jam_selesai: string; ruangan: string|null }
interface AbsensiGuru7 { label: string; hadir: number; tidak: number }
interface KehadiranKelas { nama: string; total: number; hadir: number; alfa: number; pct: number }
interface GuruBelumHadir { id: number; nama_lengkap: string; jabatan: string|null }
interface DistribusiMapel { nama: string; jumlah: number }
interface RekapBulan { hadir: number; sakit: number; izin: number; alfa: number }
interface Props {
  summary: Summary; jadwalHariIni: JadwalItem[]
  absensiGuru7Hari: AbsensiGuru7[]; kehadiranPerKelas: KehadiranKelas[]
  guruBelumHadir: GuruBelumHadir[]; distribusiMapel: DistribusiMapel[]
  rekapBulan: RekapBulan
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tanggal: string; hariIni: string
  links: {
    absensi_siswa: string
    absensi_guru:  string
    jadwal:        string
    kelas:         string
    mapel:         string
    laporan:       string
  }
}

const REKAP_COLORS = ['#22c55e','#f59e0b','#3b82f6','#ef4444']

export default function WakaDashboard({
  summary, jadwalHariIni, absensiGuru7Hari, kehadiranPerKelas,
  guruBelumHadir, distribusiMapel, rekapBulan, tahunAktif, tanggal, hariIni, links,
}: Props) {

  const rekapData = [
    { name: 'Hadir', value: rekapBulan.hadir },
    { name: 'Sakit', value: rekapBulan.sakit },
    { name: 'Izin',  value: rekapBulan.izin  },
    { name: 'Alfa',  value: rekapBulan.alfa  },
  ]

  return (
    <AppLayout title="Dashboard Waka Kurikulum">
      <Head title="Dashboard Waka Kurikulum" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Waka Kurikulum</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {tanggal}{tahunAktif && ` · T.A ${tahunAktif.tahun} Sem ${tahunAktif.semester}`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => router.visit(links.absensi_siswa)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-gray-600 text-sm hover:bg-gray-50 flex items-center gap-2">
            <ClipboardList className="w-4 h-4" /> Absensi
          </button>
          <button onClick={() => router.visit(links.jadwal)}
            className="h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4" /> Jadwal
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Total Siswa', value: summary.total_siswa, sub: `${summary.total_kelas} kelas`, color: 'bg-blue-50 text-blue-700', icon: GraduationCap },
          { label: 'Total Guru',  value: summary.total_guru,  sub: `${summary.total_mapel} mapel`, color: 'bg-violet-50 text-violet-700', icon: Users },
          { label: 'Hadir Siswa', value: summary.hadir_siswa, sub: `${summary.pct_siswa}% hari ini`, color: summary.pct_siswa >= 80 ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700', icon: UserCheck },
          { label: 'Hadir Guru',  value: summary.hadir_guru,  sub: `${summary.pct_guru}% hari ini`,  color: summary.pct_guru  >= 80 ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700', icon: UserCheck },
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

      {/* Alert alfa */}
      {summary.alfa_siswa > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700 flex-1">
            <strong>{summary.alfa_siswa} siswa</strong> tidak hadir tanpa keterangan hari ini.
          </p>
          <button onClick={() => router.visit('/superadmin/absensi-siswa')}
            className="text-xs text-red-600 hover:underline font-medium">Lihat →</button>
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-600" /> Kehadiran Guru 7 Hari Terakhir
          </h3>
          {absensiGuru7Hari.length === 0 ? (
            <div className="flex items-center justify-center h-44 text-gray-300 text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={absensiGuru7Hari} barSize={20} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="hadir" name="Hadir"       fill="#22c55e" radius={[3,3,0,0]} />
                <Bar dataKey="tidak" name="Tidak Hadir" fill="#fca5a5" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-600" /> Absensi Siswa Bulan Ini
          </h3>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={rekapData} dataKey="value" nameKey="name"
                cx="50%" cy="50%" outerRadius={58} innerRadius={32}>
                {rekapData.map((_, i) => <Cell key={i} fill={REKAP_COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 8, fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {rekapData.map((r, i) => (
              <div key={r.name} className="flex items-center gap-1.5 text-xs">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ background: REKAP_COLORS[i] }} />
                <span className="text-gray-500">{r.name}:</span>
                <span className="font-bold text-gray-800">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <School className="w-4 h-4 text-teal-600" /> Kehadiran per Kelas Hari Ini
            </h3>
            <span className="text-xs text-gray-400">{hariIni}</span>
          </div>
          {kehadiranPerKelas.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada data absensi</div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
              {kehadiranPerKelas.map(k => (
                <div key={k.nama} className="flex items-center gap-3 px-5 py-2.5">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0',
                    k.pct >= 80 ? 'bg-green-100 text-green-700' : k.pct >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  )}>{k.pct}%</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-gray-900">{k.nama}</p>
                      <div className="flex gap-2 text-[10px]">
                        <span className="text-green-600">{k.hadir} hadir</span>
                        {k.alfa > 0 && <span className="text-red-500">{k.alfa} alfa</span>}
                        <span className="text-gray-400">/{k.total}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full',
                        k.pct >= 80 ? 'bg-green-500' : k.pct >= 60 ? 'bg-amber-500' : 'bg-red-500'
                      )} style={{ width: `${k.pct}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-semibold text-gray-900">Guru Belum Hadir</h3>
            {guruBelumHadir.length > 0 && (
              <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full ml-auto">
                {guruBelumHadir.length}
              </span>
            )}
          </div>
          {guruBelumHadir.length === 0 ? (
            <div className="text-center py-8">
              <UserCheck className="w-8 h-8 text-green-300 mx-auto mb-2" />
              <p className="text-xs text-green-600">Semua guru sudah hadir!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
              {guruBelumHadir.map(g => (
                <div key={g.id} className="flex items-center gap-3 px-5 py-2.5">
                  <div className="w-7 h-7 rounded-full bg-red-100 flex items-center justify-center text-xs font-bold text-red-700 flex-shrink-0">
                    {g.nama_lengkap.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{g.nama_lengkap}</p>
                    <p className="text-[10px] text-gray-400">{g.jabatan ?? '-'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Jadwal + Distribusi Mapel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" /> Jadwal {hariIni}
            </h3>
            <span className="text-xs text-gray-400">{summary.jadwal_hari} sesi</span>
          </div>
          {jadwalHariIni.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Tidak ada jadwal hari ini</div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
              {jadwalHariIni.map((j, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-2.5">
                  <div className="text-center w-14 flex-shrink-0">
                    <p className="text-xs font-bold text-blue-600">{j.jam_mulai}</p>
                    <p className="text-[10px] text-gray-400">{j.jam_selesai}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">{j.mata_pelajaran}</p>
                    <p className="text-[10px] text-gray-500 truncate">{j.kelas} · {j.guru}</p>
                  </div>
                  {j.ruangan && (
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full flex-shrink-0">{j.ruangan}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-600" /> Distribusi Mata Pelajaran
          </h3>
          {distribusiMapel.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada jadwal</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={distribusiMapel} layout="vertical" barSize={14}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="nama" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="jumlah" name="Sesi" radius={[0,3,3,0]}>
                  {distribusiMapel.map((_, i) => (
                    <Cell key={i} fill={`hsl(${220 + i * 18}, 70%, 58%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
