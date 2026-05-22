import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import {
  Users, GraduationCap, Wallet, ReceiptText,
  CheckCircle2, AlertCircle, Clock, TrendingUp,
  School, UserCheck, Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, AreaChart, Area, Legend,
} from 'recharts'

interface Summary {
  total_siswa: number; total_guru: number
  hadir_hari_ini: number; alfa_hari_ini: number
  pemasukan_bulan: number; tagihan_belum: number
  pending_verif: number; total_kelas: number
}
interface AbsensiHari  { label: string; hadir: number; sakit: number; izin: number; alfa: number }
interface PemasukanBulan { label: string; total: number }
interface ProgressTagihan { kategori: string; label: string; total: number; terbayar: number; pct: number; count: number }
interface KehadiranKelas { nama: string; total_siswa: number; hadir: number; tidak_hadir: number; pct: number }
interface Transaksi { nama: string|null; jenis: string|null; jumlah: string; metode: string; tanggal: string; color: string }
interface SiswaBaru { nama: string; nis: string; kelas: string|null }
interface Props {
  summary: Summary; absensi7Hari: AbsensiHari[]
  pemasukan6Bulan: PemasukanBulan[]; progressTagihan: ProgressTagihan[]
  kehadiranKelas: KehadiranKelas[]; transaksiTerbaru: Transaksi[]
  siswaTerbaru: SiswaBaru[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tanggal: string
}

function formatRp(val: number): string {
  if (val >= 1_000_000_000) return 'Rp ' + (val/1_000_000_000).toFixed(1) + 'M'
  if (val >= 1_000_000)     return 'Rp ' + (val/1_000_000).toFixed(1) + 'Jt'
  return 'Rp ' + val.toLocaleString('id-ID')
}

const ABSENSI_COLORS = { hadir: '#22c55e', sakit: '#f59e0b', izin: '#3b82f6', alfa: '#ef4444' }
const KATEGORI_COLOR: Record<string, string> = { spp: '#3b82f6', du: '#f59e0b', seragam: '#14b8a6', kegiatan: '#8b5cf6', lainnya: '#9ca3af' }
const METODE_COLOR:   Record<string, string> = { green: '#22c55e', blue: '#3b82f6', violet: '#8b5cf6' }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs min-w-28">
      <p className="font-semibold text-gray-800 mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-1.5 mb-0.5">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-500 capitalize">{p.name}:</span>
          <span className="font-medium text-gray-800">
            {typeof p.value === 'number' && p.value > 10000 ? formatRp(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function SuperadminDashboard({
  summary, absensi7Hari, pemasukan6Bulan, progressTagihan,
  kehadiranKelas, transaksiTerbaru, siswaTerbaru, tahunAktif, tanggal,
}: Props) {

  const pctHadir = summary.total_siswa > 0
    ? Math.round((summary.hadir_hari_ini / summary.total_siswa) * 100) : 0

  return (
    <AppLayout title="Dashboard">
      <Head title="Dashboard Superadmin" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">{tanggal} · {tahunAktif ? `T.A ${tahunAktif.tahun} Sem ${tahunAktif.semester}` : 'Belum ada tahun aktif'}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => router.visit('/superadmin/tagihan')}
            className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 text-gray-600 text-sm hover:bg-gray-50 transition-colors">
            <ReceiptText className="w-4 h-4" /> Tagihan
          </button>
          <button onClick={() => router.visit('/bendahara/laporan-keuangan')}
            className="flex items-center gap-2 h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors">
            <TrendingUp className="w-4 h-4" /> Laporan
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Siswa',     value: summary.total_siswa,     sub: `${summary.total_kelas} kelas aktif`,        color: 'bg-blue-50 text-blue-700',   icon: GraduationCap },
          { label: 'Hadir Hari Ini',  value: `${summary.hadir_hari_ini} (${pctHadir}%)`, sub: `${summary.alfa_hari_ini} alfa`,   color: pctHadir >= 80 ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700', icon: UserCheck },
          { label: 'Pemasukan Bulan', value: formatRp(summary.pemasukan_bulan), sub: 'bulan ini',                       color: 'bg-teal-50 text-teal-700',   icon: Wallet },
          { label: 'Tagihan Belum',   value: summary.tagihan_belum,   sub: `${summary.pending_verif} menunggu verif`,   color: summary.tagihan_belum > 0 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700', icon: AlertCircle },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center', s.color)}>
                <s.icon className="w-4 h-4" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={cn('text-2xl font-bold', s.color.split(' ')[1])}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      {summary.pending_verif > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-800">
                {summary.pending_verif} bukti transfer menunggu verifikasi
              </p>
              <p className="text-xs text-amber-600">Segera verifikasi agar status siswa terupdate</p>
            </div>
          </div>
          <button onClick={() => router.visit('/bendahara/verifikasi')}
            className="flex items-center gap-1.5 h-8 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors">
            <Zap className="w-3.5 h-3.5" /> Verifikasi
          </button>
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Absensi 7 Hari */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-green-600" /> Absensi 7 Hari Terakhir
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={absensi7Hari} barSize={12} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="hadir" stackId="a" fill={ABSENSI_COLORS.hadir} radius={[0,0,0,0]} name="Hadir" />
              <Bar dataKey="sakit" stackId="a" fill={ABSENSI_COLORS.sakit} name="Sakit" />
              <Bar dataKey="izin"  stackId="a" fill={ABSENSI_COLORS.izin}  name="Izin" />
              <Bar dataKey="alfa"  stackId="a" fill={ABSENSI_COLORS.alfa}  radius={[3,3,0,0]} name="Alfa" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pemasukan 6 Bulan */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-teal-600" /> Pemasukan 6 Bulan
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={pemasukan6Bulan}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => formatRp(v)} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="total" stroke="#14b8a6" strokeWidth={2} fill="url(#grad)" name="Pemasukan" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Progress Tagihan + Kehadiran Kelas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Progress Tagihan per Kategori */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-blue-600" /> Progress Tagihan
          </h3>
          {progressTagihan.length === 0 ? (
            <div className="text-center py-8 text-gray-300 text-sm">Belum ada tagihan</div>
          ) : (
            <div className="space-y-4">
              {progressTagihan.map(t => (
                <div key={t.kategori}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: KATEGORI_COLOR[t.kategori] ?? '#9ca3af' }} />
                      <span className="text-xs font-medium text-gray-700">{t.label}</span>
                      <span className="text-[10px] text-gray-400">({t.count} tagihan)</span>
                    </div>
                    <span className={cn('text-xs font-bold', t.pct >= 80 ? 'text-green-600' : t.pct >= 50 ? 'text-blue-600' : 'text-amber-600')}>
                      {t.pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${t.pct}%`, background: KATEGORI_COLOR[t.kategori] ?? '#9ca3af' }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                    <span>Terbayar: {formatRp(t.terbayar)}</span>
                    <span>Total: {formatRp(t.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kehadiran per Kelas Hari Ini */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <School className="w-4 h-4 text-violet-600" /> Kehadiran per Kelas
            </h3>
            <span className="text-xs text-gray-400">hari ini</span>
          </div>
          {kehadiranKelas.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada data absensi hari ini</div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-64 overflow-y-auto">
              {kehadiranKelas.map(k => (
                <div key={k.nama} className="flex items-center gap-3 px-5 py-2.5">
                  <div className={cn(
                    'w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0',
                    k.pct >= 80 ? 'bg-green-100 text-green-700' : k.pct >= 60 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  )}>
                    {k.pct}%
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-gray-900">{k.nama}</p>
                      <p className="text-[10px] text-gray-400">{k.hadir}/{k.total_siswa} hadir</p>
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
      </div>

      {/* Transaksi Terbaru + Siswa Baru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Transaksi Terbaru */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Transaksi Terbaru</h3>
            <button onClick={() => router.visit('/bendahara/pembayaran')}
              className="text-xs text-blue-600 hover:underline">Lihat semua</button>
          </div>
          {transaksiTerbaru.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada transaksi</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {transaksiTerbaru.map((t, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: METODE_COLOR[t.color] + '20', color: METODE_COLOR[t.color] }}>
                    <Wallet className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{t.nama}</p>
                    <p className="text-[10px] text-gray-400 truncate">{t.jenis} · {t.tanggal}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-gray-900">{t.jumlah}</p>
                    <p className="text-[10px] text-gray-400">{t.metode}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Siswa Terbaru */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Siswa Terbaru</h3>
            <button onClick={() => router.visit('/superadmin/users')}
              className="text-xs text-blue-600 hover:underline">Kelola user</button>
          </div>
          {siswaTerbaru.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada siswa</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {siswaTerbaru.map((s, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold text-violet-700 flex-shrink-0">
                    {s.nama.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-900 truncate">{s.nama}</p>
                    <p className="text-[10px] text-gray-400">NIS: {s.nis}</p>
                  </div>
                  <span className="text-[10px] bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">
                    {s.kelas ?? '-'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
