import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import {
  Wallet, TrendingUp, TrendingDown, Clock,
  CheckCircle2, AlertCircle, ReceiptText,
  ArrowRight, Zap, MessageCircle, CreditCard,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer,
  CartesianGrid, Tooltip, PieChart, Pie, Cell,
} from 'recharts'

interface Summary {
  pemasukan_hari: number; transaksi_hari: number
  pemasukan_bulan: number; pemasukan_bulan_lalu: number; pct_vs_bulan_lalu: number
  pending_verif: number; tagihan_belum: number
  total_tagihan: number; total_terbayar: number; pct_terkumpul: number
  reminder_hari: number
}
interface Pemasukan14  { label: string; total: number }
interface PerMetode    { metode: string; label: string; total: number; count: number; color: string }
interface ProgressKat  { kategori: string; label: string; total: number; terbayar: number; sisa: number; pct: number; count: number }
interface Transaksi    { kode: string; nama: string|null; jenis: string|null; jumlah: string; metode: string; metode_raw: string; tanggal: string }
interface PendingItem  { id: number; kode: string; nama: string|null; jumlah: string; tanggal: string }
interface Props {
  summary: Summary; pemasukan14Hari: Pemasukan14[]
  perMetode: PerMetode[]; progressKategori: ProgressKat[]
  transaksiTerbaru: Transaksi[]; pendingDetail: PendingItem[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tanggal: string; bulanIni: string
}

function formatRp(val: number): string {
  if (val >= 1_000_000_000) return 'Rp ' + (val/1_000_000_000).toFixed(1) + 'M'
  if (val >= 1_000_000)     return 'Rp ' + (val/1_000_000).toFixed(1) + 'Jt'
  return 'Rp ' + val.toLocaleString('id-ID')
}

const KATEGORI_COLOR: Record<string, string> = {
  spp: '#3b82f6', du: '#f59e0b', seragam: '#14b8a6', kegiatan: '#8b5cf6', lainnya: '#9ca3af'
}

const METODE_COLOR: Record<string, string> = {
  cash: '#22c55e', transfer: '#3b82f6', midtrans: '#8b5cf6'
}

export default function BendaharaDashboard({
  summary, pemasukan14Hari, perMetode, progressKategori,
  transaksiTerbaru, pendingDetail, tahunAktif, tanggal, bulanIni,
}: Props) {

  return (
    <AppLayout title="Dashboard Bendahara">
      <Head title="Dashboard Bendahara" />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard Bendahara</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {tanggal}{tahunAktif && ` · T.A ${tahunAktif.tahun} Sem ${tahunAktif.semester}`}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => router.visit('/bendahara/pembayaran/buat')}
            className="h-9 px-3 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium flex items-center gap-2">
            <Wallet className="w-4 h-4" /> Input Cash
          </button>
          <button onClick={() => router.visit('/bendahara/laporan-keuangan')}
            className="h-9 px-3 rounded-lg border border-gray-300 text-gray-600 text-sm hover:bg-gray-50 flex items-center gap-2">
            <ReceiptText className="w-4 h-4" /> Laporan
          </button>
        </div>
      </div>

      {/* Alert pending verifikasi */}
      {summary.pending_verif > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">
              {summary.pending_verif} bukti transfer menunggu verifikasi
            </p>
            {pendingDetail.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-1.5">
                {pendingDetail.map(p => (
                  <span key={p.id} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                    {p.nama} — {p.jumlah}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => router.visit('/bendahara/verifikasi')}
            className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors flex-shrink-0">
            <Zap className="w-3.5 h-3.5" /> Verifikasi Sekarang
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {/* Pemasukan hari ini */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-green-50 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 text-green-600" />
            </div>
            <span className="text-xs text-gray-500">Hari Ini</span>
          </div>
          <p className="text-xl font-bold text-green-700">{formatRp(summary.pemasukan_hari)}</p>
          <p className="text-xs text-gray-400 mt-0.5">{summary.transaksi_hari} transaksi</p>
        </div>

        {/* Pemasukan bulan ini */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <span className="text-xs text-gray-500">{bulanIni}</span>
          </div>
          <p className="text-xl font-bold text-blue-700">{formatRp(summary.pemasukan_bulan)}</p>
          <div className="flex items-center gap-1 mt-0.5">
            {summary.pct_vs_bulan_lalu >= 0
              ? <TrendingUp  className="w-3 h-3 text-green-500" />
              : <TrendingDown className="w-3 h-3 text-red-500" />
            }
            <p className={cn('text-xs', summary.pct_vs_bulan_lalu >= 0 ? 'text-green-600' : 'text-red-500')}>
              {summary.pct_vs_bulan_lalu >= 0 ? '+' : ''}{summary.pct_vs_bulan_lalu}% vs bulan lalu
            </p>
          </div>
        </div>

        {/* Progress terkumpul */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center',
              summary.pct_terkumpul >= 80 ? 'bg-teal-50' : 'bg-amber-50'
            )}>
              <CheckCircle2 className={cn('w-3.5 h-3.5', summary.pct_terkumpul >= 80 ? 'text-teal-600' : 'text-amber-600')} />
            </div>
            <span className="text-xs text-gray-500">Terkumpul</span>
          </div>
          <p className={cn('text-xl font-bold', summary.pct_terkumpul >= 80 ? 'text-teal-700' : 'text-amber-700')}>
            {summary.pct_terkumpul}%
          </p>
          <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={cn('h-full rounded-full', summary.pct_terkumpul >= 80 ? 'bg-teal-500' : 'bg-amber-500')}
              style={{ width: `${summary.pct_terkumpul}%` }} />
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">{formatRp(summary.total_terbayar)} / {formatRp(summary.total_tagihan)}</p>
        </div>

        {/* Tagihan belum lunas */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            </div>
            <span className="text-xs text-gray-500">Belum Lunas</span>
          </div>
          <p className="text-xl font-bold text-red-700">{summary.tagihan_belum}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <p className="text-xs text-gray-400">tagihan belum selesai</p>
            {summary.reminder_hari > 0 && (
              <span className="text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full">
                {summary.reminder_hari} reminder terkirim
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Area Chart 14 Hari */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-600" /> Pemasukan 14 Hari Terakhir
          </h3>
          {pemasukan14Hari.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-300 text-sm">Belum ada data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={pemasukan14Hari}>
                <defs>
                  <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v => formatRp(v)} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip
                  formatter={(v: any) => [formatRp(Number(v)), 'Pemasukan']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 11 }}
                />
                <Area type="monotone" dataKey="total" stroke="#22c55e" strokeWidth={2}
                  fill="url(#gradGreen)" dot={{ r: 3, fill: '#22c55e' }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart per Metode */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-violet-600" /> Per Metode {bulanIni}
          </h3>
          {perMetode.length === 0 ? (
            <div className="flex items-center justify-center h-44 text-gray-300 text-sm">Belum ada transaksi</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={perMetode} dataKey="total" nameKey="label"
                    cx="50%" cy="50%" outerRadius={65} innerRadius={35}>
                    {perMetode.map((m, i) => (
                      <Cell key={i} fill={m.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => formatRp(Number(v))}
                    contentStyle={{ borderRadius: 8, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {perMetode.map(m => (
                  <div key={m.metode} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: m.color }} />
                      <span className="text-gray-600">{m.label}</span>
                      <span className="text-gray-400">({m.count}x)</span>
                    </div>
                    <span className="font-semibold text-gray-900">{formatRp(m.total)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Progress Tagihan + Transaksi Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Progress per Kategori */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-blue-600" /> Progress Tagihan per Kategori
          </h3>
          {progressKategori.length === 0 ? (
            <div className="text-center py-8 text-gray-300 text-sm">Belum ada tagihan</div>
          ) : (
            <div className="space-y-4">
              {progressKategori.map(k => (
                <div key={k.kategori}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: KATEGORI_COLOR[k.kategori] ?? '#9ca3af' }} />
                      <span className="text-xs font-medium text-gray-700">{k.label}</span>
                      <span className="text-[10px] text-gray-400">({k.count})</span>
                    </div>
                    <span className={cn('text-xs font-bold', k.pct >= 80 ? 'text-green-600' : k.pct >= 50 ? 'text-blue-600' : 'text-amber-600')}>
                      {k.pct}%
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${k.pct}%`, background: KATEGORI_COLOR[k.kategori] ?? '#9ca3af' }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                    <span>{formatRp(k.terbayar)} terkumpul</span>
                    <span>sisa {formatRp(k.sisa)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick actions */}
          <div className="mt-5 pt-4 border-t border-gray-100 flex gap-2">
            <button onClick={() => router.visit('/bendahara/reminder')}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50 transition-colors">
              <MessageCircle className="w-3.5 h-3.5" /> Kirim Reminder
            </button>
            <button onClick={() => router.visit('/superadmin/tagihan')}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg border border-blue-300 text-xs text-blue-600 hover:bg-blue-50 transition-colors">
              <ReceiptText className="w-3.5 h-3.5" /> Kelola Tagihan
            </button>
          </div>
        </div>

        {/* Transaksi Terbaru */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Transaksi Terbaru</h3>
            <button onClick={() => router.visit('/bendahara/pembayaran')}
              className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              Lihat semua <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          {transaksiTerbaru.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada transaksi</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {transaksiTerbaru.map((t, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: (METODE_COLOR[t.metode_raw] ?? '#9ca3af') + '20' }}>
                    <Wallet className="w-3.5 h-3.5" style={{ color: METODE_COLOR[t.metode_raw] ?? '#9ca3af' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">{t.nama}</p>
                    <p className="text-[10px] text-gray-400 truncate">{t.jenis} · {t.tanggal}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold text-green-700">{t.jumlah}</p>
                    <p className="text-[10px] text-gray-400">{t.metode}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
