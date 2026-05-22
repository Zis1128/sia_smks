import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  TrendingUp, Wallet, FileSpreadsheet,
  FileText, ReceiptText, CheckCircle2,
  Clock, BarChart2, Download,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts'

interface ChartBulan   { bulan: string; total: number; count: number }
interface PerKategori  { kategori: string; label: string; total: number; count: number }
interface PerKelas     { id: number; nama: string; total_tagihan: number; total_bayar: number; sisa: number; pct: number }
interface Transaksi    { kode: string; nama_siswa: string|null; jenis: string|null; jumlah_format: string; metode_label: string; tanggal: string }
interface Summary      { total_tahun: number; total_bulan_ini: number; total_tagihan: number; total_lunas: number; total_belum: number; total_siswa: number }
interface TahunOption  { id: number; tahun: string; semester: number }
interface Props {
  chartBulan: ChartBulan[]; perKategori: PerKategori[]
  perKelas: PerKelas[]; transaksiTerbaru: Transaksi[]; summary: Summary
  kelas: { id: number; nama: string }[]
  tahunAkademik: TahunOption[]; tahunAktif: TahunOption | null
  filters: { tahun?: number; bulan?: number; kelas_id?: number; tahun_akademik_id?: number }
}

const WARNA_KATEGORI: Record<string, string> = {
  spp: '#3b82f6', du: '#f59e0b', seragam: '#14b8a6', kegiatan: '#8b5cf6', lainnya: '#9ca3af',
}

const BULAN_OPTS = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']

function formatRp(val: number): string {
  if (val >= 1_000_000_000) return 'Rp ' + (val / 1_000_000_000).toFixed(1) + 'M'
  if (val >= 1_000_000)     return 'Rp ' + (val / 1_000_000).toFixed(1)     + 'Jt'
  return 'Rp ' + val.toLocaleString('id-ID')
}

function formatRpFull(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
      <p className="font-semibold text-gray-900 mb-1">{label}</p>
      <p className="text-blue-600">{formatRpFull(payload[0]?.value ?? 0)}</p>
      {payload[0]?.payload?.count > 0 && (
        <p className="text-gray-400">{payload[0].payload.count} transaksi</p>
      )}
    </div>
  )
}

export default function LaporanKeuanganIndex({
  chartBulan, perKategori, perKelas, transaksiTerbaru, summary,
  kelas, tahunAkademik, tahunAktif, filters,
}: Props) {
  const [tahun,   setTahun]   = useState(String(filters.tahun   ?? new Date().getFullYear()))
  const [bulan,   setBulan]   = useState(String(filters.bulan   ?? ''))
  const [kelasId, setKelasId] = useState(String(filters.kelas_id ?? ''))
  const [tahunId, setTahunId] = useState(String(filters.tahun_akademik_id ?? tahunAktif?.id ?? ''))

  function applyFilter() {
    router.get('/bendahara/laporan-keuangan', {
      tahun:              tahun || undefined,
      bulan:              bulan || undefined,
      kelas_id:           kelasId || undefined,
      tahun_akademik_id:  tahunId || undefined,
    }, { preserveState: true, replace: true })
  }

  function buildExportUrl(format: 'excel' | 'pdf') {
    const params = new URLSearchParams({
      tahun, ...(bulan && { bulan }),
      ...(kelasId && { kelas_id: kelasId }),
      ...(tahunId && { tahun_akademik_id: tahunId }),
    })
    return `/bendahara/laporan-keuangan/export-${format}?${params}`
  }

  const totalTahun      = chartBulan.reduce((s, b) => s + b.total, 0)
  const pctTerkumpul    = summary.total_tagihan > 0
    ? Math.round((summary.total_tagihan - summary.total_belum * 0) / summary.total_tagihan * 100)
    : 0
  const pctLunas = (summary.total_lunas + summary.total_belum) > 0
    ? Math.round((summary.total_lunas / (summary.total_lunas + summary.total_belum)) * 100)
    : 0

  return (
    <AppLayout title="Laporan Keuangan">
      <Head title="Laporan Keuangan" />

      <PageHeader
        title="Laporan Keuangan"
        description="Rekap pemasukan pembayaran siswa"
        actions={
          <div className="flex gap-2">
            <a href={buildExportUrl('excel')}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-green-300 text-green-700 text-sm font-medium hover:bg-green-50 transition-colors">
              <FileSpreadsheet className="w-4 h-4" /> Excel
            </a>
            <a href={buildExportUrl('pdf')}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50 transition-colors">
              <FileText className="w-4 h-4" /> PDF
            </a>
          </div>
        }
      />

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Tahun</label>
          <select value={tahun} onChange={e => setTahun(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Bulan</label>
          <select value={bulan} onChange={e => setBulan(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Bulan</option>
            {BULAN_OPTS.slice(1).map((b, i) => <option key={i+1} value={i+1}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Tahun Akademik</label>
          <select value={tahunId} onChange={e => setTahunId(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua</option>
            {tahunAkademik.map(t => <option key={t.id} value={t.id}>{t.tahun} Sem {t.semester}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Kelas</label>
          <select value={kelasId} onChange={e => setKelasId(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Kelas</option>
            {kelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        </div>
        <button onClick={applyFilter}
          className="h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-1.5">
          <BarChart2 className="w-4 h-4" /> Tampilkan
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: `Total ${tahun}`,    value: formatRp(totalTahun),         sub: `${chartBulan.reduce((s,b)=>s+b.count,0)} transaksi`,    color: 'text-blue-700 bg-blue-50',   icon: TrendingUp  },
          { label: 'Bulan Ini',         value: formatRp(summary.total_bulan_ini), sub: 'Pemasukan berjalan',                            color: 'text-green-700 bg-green-50', icon: Wallet      },
          { label: 'Tagihan Lunas',     value: `${pctLunas}%`,               sub: `${summary.total_lunas} dari ${summary.total_lunas+summary.total_belum}`,     color: 'text-teal-700 bg-teal-50',   icon: CheckCircle2},
          { label: 'Belum Lunas',       value: String(summary.total_belum),  sub: 'tagihan perlu dikejar',                             color: 'text-red-700 bg-red-50',     icon: Clock       },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', s.color)}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={cn('text-xl font-bold', s.color.split(' ')[0])}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Bar Chart Bulanan */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-blue-600" /> Pemasukan per Bulan {tahun}
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartBulan} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="bulan" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={v => formatRp(v)} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                {chartBulan.map((_, i) => (
                  <Cell key={i} fill={_.total > 0 ? '#3b82f6' : '#e5e7eb'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart Kategori */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Per Kategori</h3>
          {perKategori.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-300">
              <p className="text-sm">Belum ada data</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={perKategori} dataKey="total" nameKey="label"
                    cx="50%" cy="50%" outerRadius={70} innerRadius={40}>
                    {perKategori.map((k, i) => (
                      <Cell key={i} fill={WARNA_KATEGORI[k.kategori] ?? '#9ca3af'} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => formatRpFull(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {perKategori.map(k => (
                  <div key={k.kategori} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-sm" style={{ background: WARNA_KATEGORI[k.kategori] ?? '#9ca3af' }} />
                      <span className="text-gray-600">{k.label}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{formatRp(k.total)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Per Kelas + Transaksi Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Per Kelas */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Pemasukan per Kelas</h3>
          </div>
          {perKelas.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada data</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {perKelas.map(k => (
                <div key={k.id} className="px-5 py-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-900">{k.nama}</span>
                    <div className="text-right">
                      <span className="text-sm font-bold text-blue-700">{formatRp(k.total_bayar)}</span>
                      <span className="text-xs text-gray-400 ml-1">/ {formatRp(k.total_tagihan)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all',
                        k.pct >= 80 ? 'bg-green-500' : k.pct >= 50 ? 'bg-blue-500' : 'bg-amber-500'
                      )} style={{ width: `${k.pct}%` }} />
                    </div>
                    <span className={cn('text-xs font-bold w-8 text-right',
                      k.pct >= 80 ? 'text-green-600' : k.pct >= 50 ? 'text-blue-600' : 'text-amber-600'
                    )}>{k.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Transaksi Terbaru */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900">Transaksi Terbaru</h3>
            <span className="text-xs text-gray-400">10 terakhir</span>
          </div>
          {transaksiTerbaru.length === 0 ? (
            <div className="text-center py-10 text-gray-300 text-sm">Belum ada transaksi</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {transaksiTerbaru.map((t, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <ReceiptText className="w-3.5 h-3.5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-900 truncate">{t.nama_siswa}</p>
                    <p className="text-[10px] text-gray-400 truncate">{t.jenis} • {t.tanggal}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs font-bold text-green-700">{t.jumlah_format}</p>
                    <p className={cn('text-[10px]',
                      t.metode_label === 'Tunai' ? 'text-green-500' :
                      t.metode_label === 'Transfer Bank' ? 'text-blue-500' : 'text-violet-500'
                    )}>{t.metode_label}</p>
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
