import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, Pencil, Trash2, X,
  ToggleLeft, ToggleRight, BookOpen, Filter,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface Jurusan { id: number; kode: string; nama: string }
interface MapelItem {
  id: number; kode: string; nama: string
  jenis: 'umum' | 'produktif' | 'mulok'
  jenis_label: string; jenis_color: string
  jurusan_id: number | null
  jurusan: Jurusan | null
  jam_per_minggu: number; kkm: number
  deskripsi: string | null; is_active: boolean
}
interface Summary {
  total: number; umum: number; produktif: number; mulok: number; aktif: number
}
interface Props {
  mapel: PaginatedData<MapelItem>
  jurusan: Jurusan[]
  filters: Record<string, string>
  summary: Summary
}

const jenisConfig = {
  umum:      { label: 'Umum',          color: 'bg-blue-100 text-blue-700' },
  produktif: { label: 'Produktif',     color: 'bg-amber-100 text-amber-700' },
  mulok:     { label: 'Muatan Lokal',  color: 'bg-teal-100 text-teal-700' },
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function MapelModal({ open, onClose, data, jurusan }: {
  open: boolean; onClose: () => void
  data?: MapelItem | null; jurusan: Jurusan[]
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    kode:            data?.kode ?? '',
    nama:            data?.nama ?? '',
    jenis:           data?.jenis ?? 'umum',
    jurusan_id:      data?.jurusan_id?.toString() ?? '',
    jam_per_minggu:  data?.jam_per_minggu?.toString() ?? '2',
    kkm:             data?.kkm?.toString() ?? '75',
    deskripsi:       data?.deskripsi ?? '',
    is_active:       data?.is_active ?? true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const url    = isEdit ? `/superadmin/mapel/${data!.id}` : '/superadmin/mapel'
    const method = isEdit ? 'patch' : 'post'
    router[method](url, form, {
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
          <h2 className="text-base font-semibold text-gray-900">
            {isEdit ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}
          </h2>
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
                placeholder="MTK"
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none uppercase',
                  errors.kode ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                )} />
              {errors.kode && <p className="mt-1 text-xs text-red-600">{errors.kode}</p>}
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Nama <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.nama}
                onChange={e => set('nama', e.target.value)}
                placeholder="Nama mata pelajaran"
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                  errors.nama ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                )} />
              {errors.nama && <p className="mt-1 text-xs text-red-600">{errors.nama}</p>}
            </div>
          </div>

          {/* Jenis */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Jenis <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['umum', 'produktif', 'mulok'] as const).map(j => (
                <button key={j} type="button"
                  onClick={() => { set('jenis', j); if (j === 'umum') set('jurusan_id', '') }}
                  className={cn(
                    'h-10 rounded-lg border text-sm font-medium transition-all',
                    form.jenis === j
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  )}>
                  {jenisConfig[j].label}
                </button>
              ))}
            </div>
          </div>

          {/* Jurusan (hanya untuk produktif/mulok) */}
          {form.jenis !== 'umum' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Jurusan {form.jenis === 'produktif' && <span className="text-red-500">*</span>}
                <span className="text-xs text-gray-400 font-normal ml-1">(kosongkan = semua jurusan)</span>
              </label>
              <select value={form.jurusan_id}
                onChange={e => set('jurusan_id', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                <option value="">-- Semua Jurusan --</option>
                {jurusan.map(j => (
                  <option key={j.id} value={j.id}>{j.kode} – {j.nama}</option>
                ))}
              </select>
            </div>
          )}

          {/* Jam & KKM */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Jam/Minggu <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input type="number" value={form.jam_per_minggu}
                  onChange={e => set('jam_per_minggu', e.target.value)}
                  min="1" max="40"
                  className="w-full h-10 px-3 pr-10 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">JP</span>
              </div>
              {errors.jam_per_minggu && <p className="mt-1 text-xs text-red-600">{errors.jam_per_minggu}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                KKM <span className="text-red-500">*</span>
              </label>
              <input type="number" value={form.kkm}
                onChange={e => set('kkm', e.target.value)}
                min="0" max="100"
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              {errors.kkm && <p className="mt-1 text-xs text-red-600">{errors.kkm}</p>}
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
            <textarea value={form.deskripsi}
              onChange={e => set('deskripsi', e.target.value)}
              rows={2} placeholder="Deskripsi singkat..."
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none" />
          </div>

          {/* Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
            <p className="text-sm font-medium text-gray-700">Status Aktif</p>
            <button type="button"
              onClick={() => set('is_active', !form.is_active)}
              className={cn('relative w-11 h-6 rounded-full transition-colors', form.is_active ? 'bg-blue-600' : 'bg-gray-300')}>
              <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.is_active && 'translate-x-5')} />
            </button>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Batal
            </button>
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
export default function MataPelajaranIndex({ mapel, jurusan, filters, summary }: Props) {
  const [search,      setSearch]    = useState(filters.search ?? '')
  const [filterJenis, setFilterJ]   = useState(filters.jenis ?? '')
  const [filterJur,   setFilterJur] = useState(filters.jurusan_id ?? '')
  const [modalOpen,   setModal]     = useState(false)
  const [editData,    setEdit]      = useState<MapelItem | null>(null)
  const [deleteId,    setDel]       = useState<number | null>(null)

  function applyFilter() {
    router.get('/superadmin/mapel', {
      search:     search || undefined,
      jenis:      filterJenis || undefined,
      jurusan_id: filterJur || undefined,
    }, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Mata Pelajaran">
      <Head title="Mata Pelajaran" />

      <PageHeader
        title="Mata Pelajaran"
        description="Kelola mapel umum, produktif, dan muatan lokal"
        actions={
          <button onClick={() => { setEdit(null); setModal(true) }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Tambah Mapel
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total',      value: summary.total,     color: 'text-gray-600 bg-gray-100' },
          { label: 'Aktif',      value: summary.aktif,     color: 'text-green-600 bg-green-50' },
          { label: 'Umum',       value: summary.umum,      color: 'text-blue-600 bg-blue-50' },
          { label: 'Produktif',  value: summary.produktif, color: 'text-amber-600 bg-amber-50' },
          { label: 'Mulok',      value: summary.mulok,     color: 'text-teal-600 bg-teal-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', s.color)}>
              <BookOpen className="w-4 h-4" />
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
              placeholder="Cari kode atau nama mapel..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
          <select value={filterJenis} onChange={e => setFilterJ(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Jenis</option>
            <option value="umum">Umum</option>
            <option value="produktif">Produktif</option>
            <option value="mulok">Muatan Lokal</option>
          </select>
          <select value={filterJur} onChange={e => setFilterJur(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Jurusan</option>
            <option value="umum">Lintas Jurusan</option>
            {jurusan.map(j => (
              <option key={j.id} value={j.id}>{j.kode}</option>
            ))}
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.jenis || filters.jurusan_id) && (
            <button onClick={() => {
              setSearch(''); setFilterJ(''); setFilterJur('')
              router.get('/superadmin/mapel', {}, { preserveState: true })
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
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-10">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Mata Pelajaran</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Jenis</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Jurusan</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">JP/Minggu</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">KKM</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {mapel.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-gray-400 text-sm">
                    Belum ada mata pelajaran.
                  </td>
                </tr>
              ) : (
                mapel.data.map((item, idx) => {
                  const jcfg = jenisConfig[item.jenis]
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {(mapel.meta.current_page - 1) * mapel.meta.per_page + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'w-9 h-9 rounded-xl flex items-center justify-center text-[10px] font-bold flex-shrink-0',
                            item.jenis === 'produktif' ? 'bg-amber-100 text-amber-700' :
                            item.jenis === 'mulok' ? 'bg-teal-100 text-teal-700' :
                            'bg-blue-100 text-blue-700'
                          )}>
                            {item.kode.slice(0, 4)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{item.nama}</p>
                            <p className="text-xs text-gray-400">{item.kode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', jcfg.color)}>
                          {jcfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-gray-600">
                          {item.jurusan ? item.jurusan.kode : <span className="text-gray-400 italic">Lintas Jurusan</span>}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell">
                        <span className="text-sm font-medium text-gray-900">{item.jam_per_minggu}</span>
                        <span className="text-xs text-gray-400 ml-1">JP</span>
                      </td>
                      <td className="px-4 py-3 text-center hidden lg:table-cell">
                        <span className="text-sm font-medium text-gray-900">{item.kkm}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => router.patch(`/superadmin/mapel/${item.id}/toggle-status`, {}, { preserveScroll: true })}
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

        {/* Pagination */}
        {mapel.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {mapel.meta.from}–{mapel.meta.to} dari {mapel.meta.total} mapel
            </p>
            <div className="flex gap-1">
              {mapel.links.prev && (
                <button onClick={() => router.get(mapel.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {mapel.links.next && (
                <button onClick={() => router.get(mapel.links.next!)}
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
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Mata Pelajaran?</h3>
            <p className="text-sm text-gray-500 mb-6">Data akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/mapel/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <MapelModal
        open={modalOpen}
        key={editData?.id ?? 'new'}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
        jurusan={jurusan}
      />
    </AppLayout>
  )
}
