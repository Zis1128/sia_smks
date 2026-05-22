import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, X, Filter, Pencil,
  Trash2, Zap, ReceiptText, Wallet,
  TrendingUp, AlertCircle, CheckCircle2,
  Clock,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface KelasOption         { id: number; nama: string; jurusan: string }
interface JenisOption         { id: number; kode: string; nama: string; kategori: string; periode: string; jumlah: number }
interface TahunOption         { id: number; tahun: string; semester: number }
interface TagihanItem {
  id: number; kode_tagihan: string
  siswa: { id: number; nama_lengkap: string; nis: string } | null
  jenis_pembayaran: { id: number; nama: string; kategori: string; kategori_label: string } | null
  kelas: { id: number; nama: string; jurusan: { kode: string } | null } | null
  bulan: number | null; nama_bulan: string; tahun: number
  jumlah: string; jumlah_format: string
  jumlah_bayar: string; jumlah_bayar_format: string
  sisa: number; sisa_format: string
  diskon: string; status: string; status_label: string; status_color: string
  jatuh_tempo: string | null; is_overdue: boolean; keterangan: string | null
}
interface Summary {
  total: number; belum_lunas: number; sebagian: number; lunas: number
  total_nominal: number; total_terkumpul: number
}
interface Props {
  tagihan: PaginatedData<TagihanItem>
  kelas: KelasOption[]; jenisPembayaran: JenisOption[]
  tahunAkademik: TahunOption[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  filters: Record<string, string>; summary: Summary
}

const BULAN = ['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des']
const statusConfig = {
  lunas:       { label: 'Lunas',      color: 'bg-green-100 text-green-700', icon: CheckCircle2 },
  sebagian:    { label: 'Sebagian',   color: 'bg-amber-100 text-amber-700', icon: Clock },
  belum_lunas: { label: 'Belum Lunas',color: 'bg-red-100 text-red-700',    icon: AlertCircle },
}

function formatRp(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

// ─── Modal Generate SPP ───────────────────────────────────────────────────────
function GenerateSPPModal({ open, onClose, kelas, tahunAkademik, defaultTahunId }: {
  open: boolean; onClose: () => void
  kelas: KelasOption[]; tahunAkademik: TahunOption[]; defaultTahunId?: string
}) {
  const [form, setForm] = useState({
    bulan: String(new Date().getMonth() + 1),
    tahun: String(new Date().getFullYear()),
    kelas_id: '',
    tahun_akademik_id: defaultTahunId ?? '',
  })
  const [processing, setProc] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    router.post('/superadmin/tagihan/generate-spp', form, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Zap className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">Generate Tagihan SPP</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-700">
            Generate tagihan SPP untuk semua siswa aktif secara massal. Siswa yang sudah memiliki tagihan bulan ini akan dilewati (skip).
          </div>

          {/* Tahun Akademik */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun Akademik</label>
            <select value={form.tahun_akademik_id} onChange={e => setForm(f => ({ ...f, tahun_akademik_id: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              {tahunAkademik.map(t => <option key={t.id} value={t.id}>{t.tahun} — Sem {t.semester}</option>)}
            </select>
          </div>

          {/* Bulan & Tahun */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Bulan <span className="text-red-500">*</span></label>
              <select value={form.bulan} onChange={e => setForm(f => ({ ...f, bulan: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                {BULAN.slice(1).map((b, i) => <option key={i+1} value={i+1}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun <span className="text-red-500">*</span></label>
              <select value={form.tahun} onChange={e => setForm(f => ({ ...f, tahun: e.target.value }))}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                {[2024,2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>

          {/* Kelas (opsional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Kelas <span className="text-xs text-gray-400 font-normal">(kosong = semua kelas)</span>
            </label>
            <select value={form.kelas_id} onChange={e => setForm(f => ({ ...f, kelas_id: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              <option value="">Semua Kelas</option>
              {kelas.map(k => <option key={k.id} value={k.id}>{k.nama} ({k.jurusan})</option>)}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <Zap className="w-4 h-4" /> Generate SPP
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Modal Generate Tagihan Lainnya ───────────────────────────────────────────
function GenerateLainnyaModal({ open, onClose, kelas, jenisPembayaran, tahunAkademik, defaultTahunId }: {
  open: boolean; onClose: () => void
  kelas: KelasOption[]; jenisPembayaran: JenisOption[]
  tahunAkademik: TahunOption[]; defaultTahunId?: string
}) {
  const [form, setForm] = useState({
    jenis_pembayaran_id: '',
    kelas_id: '',
    tahun_akademik_id: defaultTahunId ?? '',
  })
  const [processing, setProc] = useState(false)

  const selectedJenis = jenisPembayaran.find(j => String(j.id) === form.jenis_pembayaran_id)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    router.post('/superadmin/tagihan/generate', form, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <Zap className="w-4 h-4 text-amber-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">Generate Tagihan Lainnya</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Jenis Pembayaran */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Jenis Pembayaran <span className="text-red-500">*</span></label>
            <select value={form.jenis_pembayaran_id} onChange={e => setForm(f => ({ ...f, jenis_pembayaran_id: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              <option value="">-- Pilih --</option>
              {jenisPembayaran.filter(j => j.kategori !== 'spp').map(j => (
                <option key={j.id} value={j.id}>{j.nama} — {formatRp(j.jumlah)}</option>
              ))}
            </select>
          </div>

          {/* Preview nominal */}
          {selectedJenis && (
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600">
              <p className="font-semibold text-gray-800 mb-1">{selectedJenis.nama}</p>
              <p>Nominal: <strong>{formatRp(selectedJenis.jumlah)}</strong></p>
              <p>Periode: <strong>{selectedJenis.periode}</strong></p>
            </div>
          )}

          {/* Tahun Akademik */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun Akademik</label>
            <select value={form.tahun_akademik_id} onChange={e => setForm(f => ({ ...f, tahun_akademik_id: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              {tahunAkademik.map(t => <option key={t.id} value={t.id}>{t.tahun} — Sem {t.semester}</option>)}
            </select>
          </div>

          {/* Kelas */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Kelas <span className="text-xs text-gray-400 font-normal">(kosong = sesuai sasaran jenis)</span>
            </label>
            <select value={form.kelas_id} onChange={e => setForm(f => ({ ...f, kelas_id: e.target.value }))}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              <option value="">Sesuai Sasaran</option>
              {kelas.map(k => <option key={k.id} value={k.id}>{k.nama} ({k.jurusan})</option>)}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing || !form.jenis_pembayaran_id}
              className="flex-1 h-10 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <Zap className="w-4 h-4" /> Generate
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TagihanIndex({
  tagihan, kelas, jenisPembayaran, tahunAkademik, tahunAktif, filters, summary
}: Props) {
  const [search,      setSearch]      = useState(filters.search ?? '')
  const [filterSt,    setFilterSt]    = useState(filters.status ?? '')
  const [filterKelas, setFilterKelas] = useState(filters.kelas_id ?? '')
  const [filterBulan, setFilterBulan] = useState(filters.bulan ?? '')
  const [filterTahun, setFilterTahun] = useState(filters.tahun_akademik_id ?? String(tahunAktif?.id ?? ''))
  const [genSPP,      setGenSPP]      = useState(false)
  const [genLain,     setGenLain]     = useState(false)
  const [deleteId,    setDel]         = useState<number | null>(null)

  function applyFilter() {
    router.get('/superadmin/tagihan', {
      search:             search || undefined,
      status:             filterSt || undefined,
      kelas_id:           filterKelas || undefined,
      bulan:              filterBulan || undefined,
      tahun_akademik_id:  filterTahun || undefined,
    }, { preserveState: true, replace: true })
  }

  const pctTerkumpul = summary.total_nominal > 0
    ? Math.round((summary.total_terkumpul / summary.total_nominal) * 100)
    : 0

  return (
    <AppLayout title="Tagihan">
      <Head title="Tagihan Pembayaran" />

      <PageHeader
        title="Tagihan Pembayaran"
        description="Generate dan kelola tagihan SPP & Dana Ujian siswa"
        actions={
          <div className="flex gap-2">
            <button onClick={() => setGenLain(true)}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-amber-300 text-amber-700 text-sm font-medium hover:bg-amber-50">
              <Zap className="w-4 h-4" /> Generate DU / Lainnya
            </button>
            <button onClick={() => setGenSPP(true)}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
              <Zap className="w-4 h-4" /> Generate SPP
            </button>
          </div>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {[
          { label: 'Total Tagihan', value: summary.total,       color: 'text-gray-600 bg-gray-100', icon: ReceiptText },
          { label: 'Belum Lunas',   value: summary.belum_lunas, color: 'text-red-600 bg-red-50',    icon: AlertCircle },
          { label: 'Sebagian',      value: summary.sebagian,    color: 'text-amber-600 bg-amber-50',icon: Clock },
          { label: 'Lunas',         value: summary.lunas,       color: 'text-green-600 bg-green-50',icon: CheckCircle2 },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', s.color)}>
              <s.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Progress pemasukan */}
      {summary.total_nominal > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-semibold text-gray-900">Pemasukan Terkumpul</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {formatRp(summary.total_terkumpul)} dari {formatRp(summary.total_nominal)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className={cn('w-4 h-4', pctTerkumpul >= 80 ? 'text-green-600' : 'text-amber-600')} />
              <span className={cn('text-lg font-bold', pctTerkumpul >= 80 ? 'text-green-600' : 'text-amber-600')}>
                {pctTerkumpul}%
              </span>
            </div>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full bg-green-500 transition-all duration-500"
              style={{ width: `${pctTerkumpul}%` }} />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-36">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilter()}
              placeholder="Kode atau nama siswa..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>
          <select value={filterKelas} onChange={e => setFilterKelas(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Kelas</option>
            {kelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
          <select value={filterBulan} onChange={e => setFilterBulan(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Bulan</option>
            {BULAN.slice(1).map((b, i) => <option key={i+1} value={i+1}>{b}</option>)}
          </select>
          <select value={filterSt} onChange={e => setFilterSt(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Status</option>
            {Object.entries(statusConfig).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.status || filters.kelas_id || filters.bulan) && (
            <button onClick={() => {
              setSearch(''); setFilterSt(''); setFilterKelas(''); setFilterBulan('')
              router.get('/superadmin/tagihan', { tahun_akademik_id: filterTahun }, { preserveState: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Tagihan</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Jenis</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Bulan</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jumlah</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Sisa</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {tagihan.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <ReceiptText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada tagihan.</p>
                    <button onClick={() => setGenSPP(true)}
                      className="mt-2 text-sm text-blue-600 hover:underline">
                      Generate SPP sekarang
                    </button>
                  </td>
                </tr>
              ) : (
                tagihan.data.map(item => {
                  const scfg = statusConfig[item.status as keyof typeof statusConfig]
                  const SIcon = scfg?.icon ?? AlertCircle
                  return (
                    <tr key={item.id} className={cn(
                      'transition-colors hover:bg-gray-50/50',
                      item.is_overdue && item.status !== 'lunas' && 'bg-red-50/20'
                    )}>
                      <td className="px-4 py-3">
                        <p className="text-xs font-mono text-gray-600">{item.kode_tagihan}</p>
                        {item.jatuh_tempo && (
                          <p className={cn('text-[10px] mt-0.5', item.is_overdue ? 'text-red-500 font-medium' : 'text-gray-400')}>
                            {item.is_overdue ? '⚠ Jatuh tempo ' : 'Tempo: '}
                            {new Date(item.jatuh_tempo).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{item.siswa?.nama_lengkap}</p>
                        <p className="text-xs text-gray-400">{item.kelas?.nama}</p>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="text-xs text-gray-600">{item.jenis_pembayaran?.nama}</p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className="text-sm text-gray-700">
                          {item.bulan ? `${BULAN[item.bulan]} ${item.tahun}` : `${item.tahun}`}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <p className="text-sm font-bold text-gray-900">{item.jumlah_format}</p>
                        {Number(item.jumlah_bayar) > 0 && (
                          <p className="text-xs text-green-600">+{item.jumlah_bayar_format}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right hidden lg:table-cell">
                        <span className={cn('text-sm font-semibold', item.status === 'lunas' ? 'text-green-600' : 'text-red-600')}>
                          {item.status === 'lunas' ? '✓ Lunas' : item.sisa_format}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg?.color)}>
                          <SIcon className="w-3 h-3" />{scfg?.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => setDel(item.id)}
                            disabled={Number(item.jumlah_bayar) > 0}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-30"
                            title={Number(item.jumlah_bayar) > 0 ? 'Tidak bisa dihapus, sudah ada pembayaran' : 'Hapus'}>
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {tagihan.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">{tagihan.meta.from}–{tagihan.meta.to} dari {tagihan.meta.total} tagihan</p>
            <div className="flex gap-1">
              {tagihan.links.prev && (
                <button onClick={() => router.get(tagihan.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {tagihan.links.next && (
                <button onClick={() => router.get(tagihan.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDel(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Tagihan?</h3>
            <p className="text-sm text-gray-500 mb-6">Tagihan yang belum ada pembayaran akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/tagihan/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <GenerateSPPModal open={genSPP} onClose={() => setGenSPP(false)}
        kelas={kelas} tahunAkademik={tahunAkademik} defaultTahunId={String(tahunAktif?.id ?? '')} />
      <GenerateLainnyaModal open={genLain} onClose={() => setGenLain(false)}
        kelas={kelas} jenisPembayaran={jenisPembayaran} tahunAkademik={tahunAkademik} defaultTahunId={String(tahunAktif?.id ?? '')} />
    </AppLayout>
  )
}
