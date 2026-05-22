import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, Pencil, Trash2, X,
  ToggleLeft, ToggleRight, CreditCard,
  Filter, Tag, Wallet,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface JurusanOption { id: number; kode: string; nama: string }
interface TahunOption   { id: number; tahun: string; semester: number }
interface PaymentType {
  id: number; kode: string; nama: string
  kategori: string; kategori_label: string; kategori_color: string
  periode: string; periode_label: string
  jumlah: string; jumlah_format: string
  jurusan: JurusanOption | null
  tahun_akademik: TahunOption
  tingkat: string | null; sasaran: string
  deskripsi: string | null; is_active: boolean
}
interface Summary {
  total: number; aktif: number; spp: number; du: number; lainnya: number
}
interface Props {
  data: PaginatedData<PaymentType>
  jurusan: JurusanOption[]
  tahunAkademik: TahunOption[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  filters: Record<string, string>
  summary: Summary
}

const kategoriConfig = {
  spp:      { label: 'SPP',         color: 'bg-blue-100 text-blue-700',   dot: 'bg-blue-500' },
  du:       { label: 'Dana Ujian',  color: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  seragam:  { label: 'Seragam',     color: 'bg-teal-100 text-teal-700',   dot: 'bg-teal-500' },
  kegiatan: { label: 'Kegiatan',    color: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
  lainnya:  { label: 'Lainnya',     color: 'bg-gray-100 text-gray-600',   dot: 'bg-gray-400' },
}

const periodeConfig = {
  bulanan:  'Bulanan',
  semester: 'Per Semester',
  tahunan:  'Tahunan',
  sekali:   'Sekali Bayar',
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function PaymentModal({ open, onClose, data, jurusan, tahunAkademik, defaultTahunId }: {
  open: boolean; onClose: () => void; data?: PaymentType | null
  jurusan: JurusanOption[]; tahunAkademik: TahunOption[]; defaultTahunId?: string
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    kode:               data?.kode               ?? '',
    nama:               data?.nama               ?? '',
    kategori:           data?.kategori           ?? 'spp',
    periode:            data?.periode            ?? 'bulanan',
    jumlah:             data?.jumlah             ?? '',
    tahun_akademik_id:  data?.tahun_akademik?.id?.toString() ?? defaultTahunId ?? '',
    jurusan_id:         data?.jurusan?.id?.toString() ?? '',
    tingkat:            data?.tingkat             ?? '',
    deskripsi:          data?.deskripsi           ?? '',
    is_active:          data?.is_active ?? true,
  })
  const [errors, setErrors]   = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

  function formatRupiah(val: string): string {
    const num = val.replace(/\D/g, '')
    return num ? parseInt(num).toLocaleString('id-ID') : ''
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const payload = { ...form, jumlah: form.jumlah.toString().replace(/\D/g, '') }
    const url    = isEdit ? `/superadmin/jenis-pembayaran/${data!.id}` : '/superadmin/jenis-pembayaran'
    const method = isEdit ? 'patch' : 'post'
    router[method](url, payload, {
      onError:   err => { setErrors(err); setProc(false) },
      onSuccess: () => { setProc(false); onClose() },
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">
              {isEdit ? 'Edit Jenis Pembayaran' : 'Tambah Jenis Pembayaran'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Kode & Nama */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Kode <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.kode}
                onChange={e => set('kode', e.target.value.toUpperCase())}
                placeholder="SPP-X"
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none font-mono uppercase',
                  errors.kode ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
                )} />
              {errors.kode && <p className="mt-1 text-xs text-red-600">{errors.kode}</p>}
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Nama <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.nama}
                onChange={e => set('nama', e.target.value)}
                placeholder="SPP Kelas X"
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                  errors.nama ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
                )} />
              {errors.nama && <p className="mt-1 text-xs text-red-600">{errors.nama}</p>}
            </div>
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(kategoriConfig) as Array<keyof typeof kategoriConfig>).map(k => (
                <button key={k} type="button" onClick={() => set('kategori', k)}
                  className={cn(
                    'h-9 rounded-lg border text-xs font-medium transition-all',
                    form.kategori === k
                      ? cn('border-transparent', kategoriConfig[k].color)
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  )}>
                  {kategoriConfig[k].label}
                </button>
              ))}
            </div>
          </div>

          {/* Periode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Periode <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(periodeConfig) as Array<keyof typeof periodeConfig>).map(p => (
                <button key={p} type="button" onClick={() => set('periode', p)}
                  className={cn(
                    'h-9 rounded-lg border text-xs font-medium transition-all',
                    form.periode === p
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  )}>
                  {periodeConfig[p]}
                </button>
              ))}
            </div>
          </div>

          {/* Jumlah */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Jumlah <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">Rp</span>
              <input type="text"
                value={formatRupiah(form.jumlah.toString())}
                onChange={e => set('jumlah', e.target.value.replace(/\D/g, ''))}
                placeholder="200.000"
                className={cn('w-full h-10 pl-10 pr-3 rounded-lg border text-sm outline-none',
                  errors.jumlah ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
                )} />
            </div>
            {errors.jumlah && <p className="mt-1 text-xs text-red-600">{errors.jumlah}</p>}
          </div>

          {/* Tahun Akademik */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tahun Akademik <span className="text-red-500">*</span>
            </label>
            <select value={form.tahun_akademik_id} onChange={e => set('tahun_akademik_id', e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              <option value="">-- Pilih --</option>
              {tahunAkademik.map(t => (
                <option key={t.id} value={t.id}>
                  {t.tahun} — Semester {t.semester}
                </option>
              ))}
            </select>
            {errors.tahun_akademik_id && <p className="mt-1 text-xs text-red-600">{errors.tahun_akademik_id}</p>}
          </div>

          {/* Sasaran: Jurusan & Tingkat */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Jurusan
                <span className="text-xs text-gray-400 font-normal ml-1">(kosong = semua)</span>
              </label>
              <select value={form.jurusan_id} onChange={e => set('jurusan_id', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                <option value="">Semua Jurusan</option>
                {jurusan.map(j => <option key={j.id} value={j.id}>{j.kode} – {j.nama}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Tingkat
                <span className="text-xs text-gray-400 font-normal ml-1">(kosong = semua)</span>
              </label>
              <select value={form.tingkat} onChange={e => set('tingkat', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                <option value="">Semua Tingkat</option>
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
            <input type="text" value={form.deskripsi}
              onChange={e => set('deskripsi', e.target.value)}
              placeholder="Keterangan tambahan..."
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>

          {/* Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
            <p className="text-sm font-medium text-gray-700">Status Aktif</p>
            <button type="button" onClick={() => set('is_active', !form.is_active)}
              className={cn('relative w-11 h-6 rounded-full transition-colors', form.is_active ? 'bg-blue-600' : 'bg-gray-300')}>
              <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.is_active && 'translate-x-5')} />
            </button>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {isEdit ? 'Simpan' : 'Tambah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function JenisPembayaranIndex({
  data, jurusan, tahunAkademik, tahunAktif, filters, summary
}: Props) {
  const [search,      setSearch]   = useState(filters.search ?? '')
  const [filterKat,   setFilterKat]= useState(filters.kategori ?? '')
  const [filterTahun, setFilterT]  = useState(filters.tahun_akademik_id ?? String(tahunAktif?.id ?? ''))
  const [modalOpen,   setModal]    = useState(false)
  const [editData,    setEdit]     = useState<PaymentType | null>(null)
  const [deleteId,    setDel]      = useState<number | null>(null)

  function applyFilter() {
    router.get('/superadmin/jenis-pembayaran', {
      search:             search || undefined,
      kategori:           filterKat || undefined,
      tahun_akademik_id:  filterTahun || undefined,
    }, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Jenis Pembayaran">
      <Head title="Jenis Pembayaran" />

      <PageHeader
        title="Jenis Pembayaran"
        description="Kelola SPP, Dana Usaha, dan pembayaran lainnya"
        actions={
          <button onClick={() => { setEdit(null); setModal(true) }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Tambah Jenis
          </button>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total',    value: summary.total,   color: 'text-gray-600 bg-gray-100'   },
          { label: 'Aktif',    value: summary.aktif,   color: 'text-green-600 bg-green-50'  },
          { label: 'SPP',      value: summary.spp,     color: 'text-blue-600 bg-blue-50'    },
          { label: 'Dana Usaha', value: summary.du,    color: 'text-amber-600 bg-amber-50'  },
          { label: 'Lainnya',  value: summary.lainnya, color: 'text-violet-600 bg-violet-50'},
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', s.color)}>
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter bar */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilter()}
              placeholder="Cari kode atau nama..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>
          <select value={filterTahun} onChange={e => setFilterT(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Tahun</option>
            {tahunAkademik.map(t => (
              <option key={t.id} value={t.id}>{t.tahun} Sem {t.semester}</option>
            ))}
          </select>
          <select value={filterKat} onChange={e => setFilterKat(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Kategori</option>
            {Object.entries(kategoriConfig).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.kategori) && (
            <button onClick={() => {
              setSearch(''); setFilterKat('')
              router.get('/superadmin/jenis-pembayaran', { tahun_akademik_id: filterTahun }, { preserveState: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-8">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jenis Pembayaran</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Kategori</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Periode</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jumlah</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Sasaran</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <CreditCard className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada jenis pembayaran.</p>
                  </td>
                </tr>
              ) : (
                data.data.map((item, idx) => {
                  const kcfg = kategoriConfig[item.kategori as keyof typeof kategoriConfig]
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {(data.meta.current_page - 1) * data.meta.per_page + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', kcfg.color)}>
                            <Tag className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{item.nama}</p>
                            <p className="text-xs text-gray-400 font-mono">{item.kode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', kcfg.color)}>
                          {kcfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-gray-600">{item.periode_label}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm font-bold text-gray-900">{item.jumlah_format}</span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-xs text-gray-500">{item.sasaran}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => router.patch(`/superadmin/jenis-pembayaran/${item.id}/toggle`, {}, { preserveScroll: true })}
                          className={cn(
                            'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
                            item.is_active
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                          )}>
                          {item.is_active
                            ? <><ToggleRight className="w-3.5 h-3.5" /> Aktif</>
                            : <><ToggleLeft className="w-3.5 h-3.5" /> Nonaktif</>
                          }
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button onClick={() => { setEdit(item); setModal(true) }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDel(item.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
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

        {data.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {data.meta.from}–{data.meta.to} dari {data.meta.total}
            </p>
            <div className="flex gap-1">
              {data.links.prev && (
                <button onClick={() => router.get(data.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {data.links.next && (
                <button onClick={() => router.get(data.links.next!)}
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
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Jenis Pembayaran?</h3>
            <p className="text-sm text-gray-500 mb-6">Data tidak bisa dihapus jika sudah ada tagihan terkait.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/jenis-pembayaran/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <PaymentModal
      key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
        jurusan={jurusan}
        tahunAkademik={tahunAkademik}
        defaultTahunId={String(tahunAktif?.id ?? '')}
      />
    </AppLayout>
  )
}
