import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, Pencil, Trash2, X,
  Users, School, Wand2, ChevronDown, Filter,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface Jurusan   { id: number; kode: string; nama: string }
interface TahunAkademik { id: number; tahun: string; semester: number }
interface Guru      { id: number; name: string }
interface Kelas {
  id: number; nama: string; tingkat: number; tingkat_label: string
  jurusan_id: number; tahun_akademik_id: number; wali_kelas_id: number | null
  kapasitas: number; is_active: boolean; siswa_count: number
  jurusan: Jurusan; tahun_akademik: TahunAkademik; wali_kelas: Guru | null
}

interface Props {
  kelas: PaginatedData<Kelas>
  jurusan: Jurusan[]
  tahunAkademik: TahunAkademik[]
  guru: Guru[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  filters: Record<string, string>
  summary: {                        // ← tambah
    total:     number
    kelas_x:   number
    kelas_xi:  number
    kelas_xii: number
  }
}

const tingkatColors: Record<number, string> = {
  10: 'bg-blue-100 text-blue-700',
  11: 'bg-violet-100 text-violet-700',
  12: 'bg-amber-100 text-amber-700',
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function KelasModal({ open, onClose, data, jurusan, tahunAkademik, guru, tahunAktifId }: {
  open: boolean; onClose: () => void; data?: Kelas | null
  jurusan: Jurusan[]; tahunAkademik: TahunAkademik[]; guru: Guru[]
  tahunAktifId?: number | null
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    nama:               data?.nama ?? '',
    tingkat:            data?.tingkat?.toString() ?? '10',
    jurusan_id:         data?.jurusan_id?.toString() ?? '',
    tahun_akademik_id:  data?.tahun_akademik_id?.toString() ?? tahunAktifId?.toString() ?? '',
    wali_kelas_id:      data?.wali_kelas_id?.toString() ?? '',
    kapasitas:          data?.kapasitas?.toString() ?? '36',
    is_active:          data?.is_active ?? true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)

  // Auto-generate nama kelas
  function autoNama() {
    if (!form.tingkat || !form.jurusan_id) return
    const j = jurusan.find(j => j.id.toString() === form.jurusan_id)
    if (!j) return
    const map: Record<string, string> = { '10': 'X', '11': 'XI', '12': 'XII' }
    setForm(f => ({ ...f, nama: `${map[f.tingkat]} ${j.kode} 1` }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProcessing(true)
    const url    = isEdit ? `/superadmin/kelas/${data!.id}` : '/superadmin/kelas'
    const method = isEdit ? 'patch' : 'post'
    router[method](url, form, {
      onError:   err => { setErrors(err); setProcessing(false) },
      onSuccess: () => { setProcessing(false); onClose() },
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="text-base font-semibold text-gray-900">
            {isEdit ? 'Edit Kelas' : 'Tambah Kelas'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Tingkat & Jurusan */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Tingkat <span className="text-red-500">*</span>
              </label>
              <select
                value={form.tingkat}
                onChange={e => { setForm({ ...form, tingkat: e.target.value }); }}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white"
              >
                <option value="10">Kelas X</option>
                <option value="11">Kelas XI</option>
                <option value="12">Kelas XII</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Jurusan <span className="text-red-500">*</span>
              </label>
              <select
                value={form.jurusan_id}
                onChange={e => setForm({ ...form, jurusan_id: e.target.value })}
                className={cn(
                  'w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                  errors.jurusan_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500'
                )}
              >
                <option value="">-- Pilih --</option>
                {jurusan.map(j => (
                  <option key={j.id} value={j.id}>{j.kode} – {j.nama}</option>
                ))}
              </select>
              {errors.jurusan_id && <p className="mt-1 text-xs text-red-600">{errors.jurusan_id}</p>}
            </div>
          </div>

          {/* Nama kelas */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-gray-700">
                Nama Kelas <span className="text-red-500">*</span>
              </label>
              <button type="button" onClick={autoNama}
                className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                <Wand2 className="w-3 h-3" /> Auto
              </button>
            </div>
            <input
              type="text"
              value={form.nama}
              onChange={e => setForm({ ...form, nama: e.target.value })}
              placeholder="Contoh: XI AKL 1"
              className={cn(
                'w-full h-10 px-3 rounded-lg border text-sm outline-none transition-all',
                errors.nama ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              )}
            />
            {errors.nama && <p className="mt-1 text-xs text-red-600">{errors.nama}</p>}
          </div>

          {/* Tahun Akademik */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tahun Akademik <span className="text-red-500">*</span>
            </label>
            <select
              value={form.tahun_akademik_id}
              onChange={e => setForm({ ...form, tahun_akademik_id: e.target.value })}
              className={cn(
                'w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                errors.tahun_akademik_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500'
              )}
            >
              <option value="">-- Pilih Tahun --</option>
              {tahunAkademik.map(t => (
                <option key={t.id} value={t.id}>
                  {t.tahun} – Semester {t.semester === 1 ? 'Ganjil' : 'Genap'}
                </option>
              ))}
            </select>
            {errors.tahun_akademik_id && <p className="mt-1 text-xs text-red-600">{errors.tahun_akademik_id}</p>}
          </div>

          {/* Wali Kelas & Kapasitas */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Wali Kelas</label>
              <select
                value={form.wali_kelas_id}
                onChange={e => setForm({ ...form, wali_kelas_id: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white"
              >
                <option value="">-- Belum ditentukan --</option>
                {guru.map(g => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Kapasitas <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={form.kapasitas}
                onChange={e => setForm({ ...form, kapasitas: e.target.value })}
                min="1" max="50"
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Status */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-700">Status Kelas</p>
              <p className="text-xs text-gray-500">Kelas aktif dapat menerima siswa</p>
            </div>
            <button type="button"
              onClick={() => setForm({ ...form, is_active: !form.is_active })}
              className={cn('relative w-11 h-6 rounded-full transition-colors', form.is_active ? 'bg-blue-600' : 'bg-gray-300')}
            >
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
              {isEdit ? 'Simpan' : 'Tambah Kelas'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Generate Modal ───────────────────────────────────────────────────────────
function GenerateModal({ open, onClose, jurusan, tahunAkademik, tahunAktifId }: {
  open: boolean; onClose: () => void
  jurusan: Jurusan[]; tahunAkademik: TahunAkademik[]; tahunAktifId?: number | null
}) {
  const [form, setForm] = useState({
    tahun_akademik_id:  tahunAktifId?.toString() ?? '',
    jurusan_ids:        jurusan.map(j => j.id.toString()),
    jumlah_per_tingkat: '1',
  })
  const [processing, setProcessing] = useState(false)

  function toggleJurusan(id: string) {
    setForm(f => ({
      ...f,
      jurusan_ids: f.jurusan_ids.includes(id)
        ? f.jurusan_ids.filter(j => j !== id)
        : [...f.jurusan_ids, id],
    }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProcessing(true)
    router.post('/superadmin/kelas/generate', form, {
      onSuccess: () => { setProcessing(false); onClose() },
      onFinish:  () => setProcessing(false),
    })
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Generate Kelas Otomatis</h2>
            <p className="text-xs text-gray-500 mt-0.5">Buat kelas X–XII untuk semua jurusan sekaligus</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun Akademik</label>
            <select
              value={form.tahun_akademik_id}
              onChange={e => setForm({ ...form, tahun_akademik_id: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white"
            >
              {tahunAkademik.map(t => (
                <option key={t.id} value={t.id}>
                  {t.tahun} – Sem {t.semester === 1 ? 'Ganjil' : 'Genap'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pilih Jurusan</label>
            <div className="grid grid-cols-2 gap-2">
              {jurusan.map(j => (
                <button
                  key={j.id} type="button"
                  onClick={() => toggleJurusan(j.id.toString())}
                  className={cn(
                    'flex items-center gap-2 p-2.5 rounded-lg border text-sm transition-all text-left',
                    form.jurusan_ids.includes(j.id.toString())
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <span className="font-bold text-xs">{j.kode}</span>
                  <span className="text-xs truncate">{j.nama}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Jumlah Kelas per Tingkat
            </label>
            <div className="flex gap-2">
              {['1', '2', '3'].map(n => (
                <button key={n} type="button"
                  onClick={() => setForm({ ...form, jumlah_per_tingkat: n })}
                  className={cn(
                    'flex-1 h-10 rounded-lg border text-sm font-medium transition-all',
                    form.jumlah_per_tingkat === n
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  )}
                >
                  {n} Kelas
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Akan membuat {form.jurusan_ids.length * 3 * parseInt(form.jumlah_per_tingkat)} kelas total
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Batal
            </button>
            <button type="submit" disabled={processing || form.jurusan_ids.length === 0}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <Wand2 className="w-4 h-4" /> Generate
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function KelasIndex({ kelas, jurusan, tahunAkademik, guru, tahunAktif, filters, summary }: Props) {
  const [search,        setSearch]        = useState(filters.search ?? '')
  const [filterJurusan, setFilterJurusan] = useState(filters.jurusan_id ?? '')
  const [filterTingkat, setFilterTingkat] = useState(filters.tingkat ?? '')
  const [modalOpen,     setModalOpen]     = useState(false)
  const [editData,      setEditData]      = useState<Kelas | null>(null)
  const [deleteId,      setDeleteId]      = useState<number | null>(null)
  const [generateOpen,  setGenerateOpen]  = useState(false)

  function applyFilter() {
    router.get('/superadmin/kelas', {
      search: search || undefined,
      jurusan_id: filterJurusan || undefined,
      tingkat: filterTingkat || undefined,
    }, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Manajemen Kelas">
      <Head title="Manajemen Kelas" />

      <PageHeader
        title="Manajemen Kelas"
        description={tahunAktif ? `Tahun ${tahunAktif.tahun} — Semester ${tahunAktif.semester === 1 ? 'Ganjil' : 'Genap'}` : 'Semua kelas'}
        actions={
          <div className="flex gap-2">
            <button onClick={() => setGenerateOpen(true)}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors">
              <Wand2 className="w-4 h-4" /> Generate
            </button>
            <button onClick={() => { setEditData(null); setModalOpen(true) }}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" /> Tambah Kelas
            </button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Kelas', value: summary.total, color: 'text-blue-600 bg-blue-50', icon: School },
          { label: 'Kelas X',    value: summary.kelas_x, color: 'text-blue-600 bg-blue-50', icon: School },
          { label: 'Kelas XI',   value: summary.kelas_xi, color: 'text-violet-600 bg-violet-50', icon: School },
          { label: 'Kelas XII',  value: summary.kelas_xii, color: 'text-amber-600 bg-amber-50', icon: School },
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

      {/* Filter & Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilter()}
              placeholder="Cari nama kelas..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <select
            value={filterTingkat}
            onChange={e => { setFilterTingkat(e.target.value); }}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white"
          >
            <option value="">Semua Tingkat</option>
            <option value="10">Kelas X</option>
            <option value="11">Kelas XI</option>
            <option value="12">Kelas XII</option>
          </select>
          <select
            value={filterJurusan}
            onChange={e => setFilterJurusan(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white"
          >
            <option value="">Semua Jurusan</option>
            {jurusan.map(j => (
              <option key={j.id} value={j.id}>{j.kode}</option>
            ))}
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.jurusan_id || filters.tingkat) && (
            <button onClick={() => {
              setSearch(''); setFilterJurusan(''); setFilterTingkat('')
              router.get('/superadmin/kelas', {}, { preserveState: true })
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
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Kelas</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Tahun Akademik</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Wali Kelas</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {kelas.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-sm">
                    Belum ada kelas. Gunakan tombol <strong>Generate</strong> untuk membuat kelas otomatis.
                  </td>
                </tr>
              ) : (
                kelas.data.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {(kelas.meta.current_page - 1) * kelas.meta.per_page + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          'w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0',
                          tingkatColors[item.tingkat] ?? 'bg-gray-100 text-gray-700'
                        )}>
                          {item.tingkat === 10 ? 'X' : item.tingkat === 11 ? 'XI' : 'XII'}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{item.nama}</p>
                          <p className="text-xs text-gray-500">{item.jurusan.nama}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-sm text-gray-600">{item.tahun_akademik.tahun}</p>
                      <p className="text-xs text-gray-400">Sem {item.tahun_akademik.semester === 1 ? 'Ganjil' : 'Genap'}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <p className="text-sm text-gray-600">{item.wali_kelas?.name ?? <span className="text-gray-400 italic">Belum ditentukan</span>}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <span className="text-sm font-medium text-gray-900">{item.siswa_count}</span>
                        <span className="text-xs text-gray-400">/{item.kapasitas}</span>
                      </div>
                      <div className="w-16 h-1 bg-gray-100 rounded-full mx-auto mt-1">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{ width: `${Math.min((item.siswa_count / item.kapasitas) * 100, 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => { setEditData(item); setModalOpen(true) }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteId(item.id)}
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

        {/* Pagination */}
        {kelas.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {kelas.meta.from}–{kelas.meta.to} dari {kelas.meta.total} kelas
            </p>
            <div className="flex gap-1">
              {kelas.links.prev && (
                <button onClick={() => router.get(kelas.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {kelas.links.next && (
                <button onClick={() => router.get(kelas.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Kelas?</h3>
            <p className="text-sm text-gray-500 mb-6">Kelas yang masih memiliki siswa tidak dapat dihapus.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/kelas/${deleteId}`, { onSuccess: () => setDeleteId(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <KelasModal
        key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null) }}
        data={editData}
        jurusan={jurusan}
        tahunAkademik={tahunAkademik}
        guru={guru}
        tahunAktifId={tahunAktif?.id}
      />
      <GenerateModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        jurusan={jurusan}
        tahunAkademik={tahunAkademik}
        tahunAktifId={tahunAktif?.id}
      />
    </AppLayout>
  )
}