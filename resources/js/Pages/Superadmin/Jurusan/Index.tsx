import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, Pencil, Trash2, ToggleLeft,
  ToggleRight, Building2, Users, BookOpen, X, Upload,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface Summary {
  total: number
  aktif: number
  total_kelas: number
  ditampilkan: number
}

interface Jurusan {
  id: number
  kode: string
  nama: string
  deskripsi: string | null
  kompetensi_keahlian: string | null
  foto: string | null
  foto_url: string | null
  is_active: boolean
  kelas_count: number
  kepala_jurusan: { id: number; name: string } | null
  created_at: string
}

interface Props {
  jurusan: PaginatedData<Jurusan>
  filters: { search?: string; status?: string }
  summary: Summary
}

// ─── Badge warna per kode ─────────────────────────────────────────────────────
const jurusanColors: Record<string, string> = {
  MP:  'bg-blue-100 text-blue-700',
  BR:  'bg-green-100 text-green-700',
  AKL: 'bg-violet-100 text-violet-700',
  FKK: 'bg-pink-100 text-pink-700',
  AKC: 'bg-teal-100 text-teal-700',
  TSM: 'bg-amber-100 text-amber-700',
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function JurusanModal({ open, onClose, jurusan }: {
  open: boolean; onClose: () => void; jurusan?: Jurusan | null
}) {
  const isEdit = !!jurusan

  const [form, setForm] = useState({
    kode:                jurusan?.kode                ?? '',
    nama:                jurusan?.nama                ?? '',
    deskripsi:           jurusan?.deskripsi           ?? '',
    kompetensi_keahlian: jurusan?.kompetensi_keahlian ?? '',
    is_active:           jurusan?.is_active           ?? true,
  })
  const [errors,      setErrors]      = useState<Record<string, string>>({})
  const [processing,  setProcessing]  = useState(false)
  const [fotoPreview, setFotoPreview] = useState<string | null>(jurusan?.foto_url ?? null)
  const [fotoFile,    setFotoFile]    = useState<File | null>(null)

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

function handleSubmit(e: React.FormEvent) {
  e.preventDefault()
  setProcessing(true)

  // hapus semua console.log
  
  const url    = isEdit ? `/superadmin/jurusan/${jurusan!.id}` : '/superadmin/jurusan'
  const method = isEdit ? 'patch' : 'post'

  if (!fotoFile) {
    router[method](url, {
      kode:                form.kode,
      nama:                form.nama,
      deskripsi:           form.deskripsi,
      kompetensi_keahlian: form.kompetensi_keahlian,
      is_active:           form.is_active,
    }, {
      preserveScroll: true,
      onError:   err => { setErrors(err); setProcessing(false) },
      onSuccess: () => { setProcessing(false); onClose() },
    })
    return
  }

  const fd = new FormData()
  fd.append('kode',                form.kode)
  fd.append('nama',                form.nama)
  fd.append('deskripsi',           form.deskripsi)
  fd.append('kompetensi_keahlian', form.kompetensi_keahlian)
  fd.append('is_active',           form.is_active ? '1' : '0')
  fd.append('foto',                fotoFile)
  if (isEdit) fd.append('_method', 'PATCH')

  router.post(url, fd, {
    forceFormData: true,
    onError:   err => { setErrors(err); setProcessing(false) },
    onSuccess: () => { setProcessing(false); onClose() },
  })
}

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Jurusan' : 'Tambah Jurusan'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">

          {/* ── Upload Foto ── */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Logo / Foto Jurusan
              <span className="text-xs text-gray-400 font-normal ml-1">(JPG/PNG/SVG, maks 1MB)</span>
            </label>
            <div className="flex items-center gap-4">
              {/* Preview */}
              <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center overflow-hidden flex-shrink-0 bg-gray-50 dark:bg-gray-700">
                {fotoPreview
                  ? <img src={fotoPreview} className="w-full h-full object-cover" alt="Logo" />
                  : <span className={cn('text-sm font-bold', jurusanColors[form.kode] ?? 'text-gray-400')}>
                      {form.kode?.slice(0, 3) || '?'}
                    </span>
                }
              </div>
              {/* Upload */}
              <div className="flex-1">
                <label className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 cursor-pointer hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-sm text-gray-500 hover:text-blue-600">
                  <Upload className="w-4 h-4" />
                  {fotoPreview ? 'Ganti Foto' : 'Upload Foto'}
                  <input type="file" className="hidden" accept="image/*"
                    onChange={e => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      setFotoFile(file)
                      setFotoPreview(URL.createObjectURL(file))
                    }}
                  />
                </label>
                {fotoPreview && (
                  <button type="button"
                    onClick={() => { setFotoPreview(null); setFotoFile(null) }}
                    className="mt-1.5 text-xs text-red-500 hover:underline">
                    Hapus foto
                  </button>
                )}
              </div>
            </div>
            {errors.foto && <p className="mt-1 text-xs text-red-600">{errors.foto}</p>}
          </div>

          {/* Kode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Kode Jurusan <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.kode}
              onChange={e => set('kode', e.target.value.toUpperCase())}
              placeholder="Contoh: AKL" maxLength={10}
              className={cn(
                'w-full h-10 px-3 rounded-lg border text-sm outline-none uppercase',
                errors.kode ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
              )}
            />
            {errors.kode && <p className="mt-1 text-xs text-red-600">{errors.kode}</p>}
          </div>

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Nama Jurusan <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.nama}
              onChange={e => set('nama', e.target.value)}
              placeholder="Contoh: Akuntansi dan Keuangan Lembaga"
              className={cn(
                'w-full h-10 px-3 rounded-lg border text-sm outline-none',
                errors.nama ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
              )}
            />
            {errors.nama && <p className="mt-1 text-xs text-red-600">{errors.nama}</p>}
          </div>

          {/* Kompetensi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Kompetensi Keahlian</label>
            <input type="text" value={form.kompetensi_keahlian}
              onChange={e => set('kompetensi_keahlian', e.target.value)}
              placeholder="Contoh: Akuntansi dan Keuangan Lembaga"
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500"
            />
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Deskripsi</label>
            <textarea value={form.deskripsi} onChange={e => set('deskripsi', e.target.value)}
              placeholder="Deskripsi singkat jurusan..." rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600">
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Status Jurusan</p>
              <p className="text-xs text-gray-500">Jurusan aktif dapat menerima siswa baru</p>
            </div>
            <button type="button" onClick={() => set('is_active', !form.is_active)}
              className={cn('relative w-11 h-6 rounded-full transition-colors', form.is_active ? 'bg-blue-600' : 'bg-gray-300')}>
              <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.is_active && 'translate-x-5')} />
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Batal
            </button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {isEdit ? 'Simpan Perubahan' : 'Tambah Jurusan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────
function DeleteModal({ jurusan, onClose }: { jurusan: Jurusan; onClose: () => void }) {
  const [processing, setProcessing] = useState(false)

  function handleDelete() {
    setProcessing(true)
    router.delete(`/superadmin/jurusan/${jurusan.id}`, {
      onFinish: () => { setProcessing(false); onClose() },
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white text-center mb-2">Hapus Jurusan?</h3>
        <p className="text-sm text-gray-500 text-center mb-6">
          Jurusan <strong>{jurusan.nama}</strong> akan dihapus. Aksi ini tidak dapat dibatalkan.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
          <button onClick={handleDelete} disabled={processing}
            className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
            {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            Hapus
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function JurusanIndex({ jurusan, filters, summary }: Props) {
  const [search,     setSearch]    = useState(filters.search ?? '')
  const [modalOpen,  setModalOpen] = useState(false)
  const [editData,   setEditData]  = useState<Jurusan | null>(null)
  const [deleteData, setDeleteData]= useState<Jurusan | null>(null)

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    router.get('/superadmin/jurusan', { search }, { preserveState: true, replace: true })
  }

  function handleToggleStatus(item: Jurusan) {
    router.patch(`/superadmin/jurusan/${item.id}/toggle-status`, {}, { preserveScroll: true })
  }

  return (
    <AppLayout title="Manajemen Jurusan">
      <Head title="Manajemen Jurusan" />

      <PageHeader
        title="Manajemen Jurusan"
        description={`Kelola ${summary.total} program keahlian SMKS Islam YPI 2`}
        actions={
          <button onClick={() => { setEditData(null); setModalOpen(true) }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Tambah Jurusan
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Jurusan', value: summary.total,       icon: Building2,   color: 'text-blue-600 bg-blue-50' },
          { label: 'Jurusan Aktif', value: summary.aktif,       icon: ToggleRight,  color: 'text-green-600 bg-green-50' },
          { label: 'Total Kelas',   value: summary.total_kelas  ?? 0, icon: BookOpen, color: 'text-violet-600 bg-violet-50' },
          { label: 'Ditampilkan',   value: summary.ditampilkan  ?? 0, icon: Users,   color: 'text-amber-600 bg-amber-50' },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', s.color)}>
              <s.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-700">
          <form onSubmit={handleSearch} className="flex-1 relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Cari jurusan..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </form>
          {filters.search && (
            <button onClick={() => { setSearch(''); router.get('/superadmin/jurusan', {}, { preserveState: true }) }}
              className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-12">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Jurusan</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Kompetensi Keahlian</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Kelas</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {jurusan.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-sm">
                    {filters.search ? 'Jurusan tidak ditemukan.' : 'Belum ada data jurusan.'}
                  </td>
                </tr>
              ) : (
                jurusan.data.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {(jurusan.meta.current_page - 1) * jurusan.meta.per_page + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* ✅ Logo jika ada, inisial jika tidak */}
                        <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 dark:border-gray-700">
                          {item.foto_url
                            ? <img src={item.foto_url} className="w-full h-full object-cover" alt={item.kode} />
                            : <div className={cn('w-full h-full flex items-center justify-center text-xs font-bold', jurusanColors[item.kode] ?? 'bg-gray-100 text-gray-700')}>
                                {item.kode.slice(0, 3)}
                              </div>
                          }
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.nama}</p>
                          {item.kepala_jurusan && (
                            <p className="text-xs text-gray-500">Ka. Jurusan: {item.kepala_jurusan.name}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-gray-600 dark:text-gray-400">{item.kompetensi_keahlian ?? '-'}</p>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{item.kelas_count}</span>
                      <span className="text-xs text-gray-400 ml-1">kelas</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleToggleStatus(item)}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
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
                        <button onClick={() => { setEditData(item); setModalOpen(true) }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteData(item)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {jurusan.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs text-gray-500">
              {jurusan.meta.from}–{jurusan.meta.to} dari {jurusan.meta.total} jurusan
            </p>
            <div className="flex gap-1">
              {jurusan.links.prev && (
                <button onClick={() => router.get(jurusan.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {jurusan.links.next && (
                <button onClick={() => router.get(jurusan.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>

      <JurusanModal
        key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null) }}
        jurusan={editData}
      />
      {deleteData && (
        <DeleteModal jurusan={deleteData} onClose={() => setDeleteData(null)} />
      )}
    </AppLayout>
  )
}