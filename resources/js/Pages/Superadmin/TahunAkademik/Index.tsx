import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Pencil, Trash2, CheckCircle2,
  Calendar, Clock, BookMarked, X, AlertCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface TahunAkademik {
  id: number
  tahun: string
  semester: number
  semester_label: string
  nama_lengkap: string
  tanggal_mulai: string
  tanggal_selesai: string
  tanggal_mulai_label: string
  tanggal_selesai_label: string
  is_aktif: boolean
  status: 'berjalan' | 'mendatang' | 'selesai'
  durasi: string
  keterangan: string | null
}

interface Props {
  tahunAkademik: TahunAkademik[]
  aktif: number | null
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function TahunAkademikModal({
  open, onClose, data: ta,
}: { open: boolean; onClose: () => void; data?: TahunAkademik | null }) {
  const isEdit = !!ta
  const [form, setForm] = useState({
    tahun:           ta?.tahun ?? '',
    semester:        ta?.semester?.toString() ?? '1',
    tanggal_mulai:   ta?.tanggal_mulai ?? '',
    tanggal_selesai: ta?.tanggal_selesai ?? '',
    keterangan:      ta?.keterangan ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProcessing(true)
    const url    = isEdit ? `/superadmin/tahun-akademik/${ta!.id}` : '/superadmin/tahun-akademik'
    const method = isEdit ? 'patch' : 'post'

    router[method](url, form, {
      onError:  (err) => { setErrors(err); setProcessing(false) },
      onSuccess: () => { setProcessing(false); onClose() },
    })
  }

  // Generate pilihan tahun otomatis (3 tahun ke belakang & depan)
  const currentYear = new Date().getFullYear()
  const tahunOptions = Array.from({ length: 6 }, (_, i) => {
    const y = currentYear - 2 + i
    return `${y}/${y + 1}`
  })

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">
            {isEdit ? 'Edit Tahun Akademik' : 'Tambah Tahun Akademik'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Tahun */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Tahun Pelajaran <span className="text-red-500">*</span>
            </label>
            <select
              value={form.tahun}
              onChange={e => setForm({ ...form, tahun: e.target.value })}
              className={cn(
                'w-full h-10 px-3 rounded-lg border text-sm outline-none transition-all bg-white',
                errors.tahun
                  ? 'border-red-400 bg-red-50'
                  : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              )}
            >
              <option value="">-- Pilih Tahun --</option>
              {tahunOptions.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.tahun && <p className="mt-1 text-xs text-red-600">{errors.tahun}</p>}
          </div>

          {/* Semester */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Semester <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: '1', label: 'Semester 1 — Ganjil' },
                { value: '2', label: 'Semester 2 — Genap' },
              ].map(s => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setForm({ ...form, semester: s.value })}
                  className={cn(
                    'h-10 rounded-lg border text-sm font-medium transition-all',
                    form.semester === s.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
            {errors.semester && <p className="mt-1 text-xs text-red-600">{errors.semester}</p>}
          </div>

          {/* Tanggal */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Tanggal Mulai <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.tanggal_mulai}
                onChange={e => setForm({ ...form, tanggal_mulai: e.target.value })}
                className={cn(
                  'w-full h-10 px-3 rounded-lg border text-sm outline-none transition-all',
                  errors.tanggal_mulai
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                )}
              />
              {errors.tanggal_mulai && <p className="mt-1 text-xs text-red-600">{errors.tanggal_mulai}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Tanggal Selesai <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.tanggal_selesai}
                onChange={e => setForm({ ...form, tanggal_selesai: e.target.value })}
                className={cn(
                  'w-full h-10 px-3 rounded-lg border text-sm outline-none transition-all',
                  errors.tanggal_selesai
                    ? 'border-red-400 bg-red-50'
                    : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                )}
              />
              {errors.tanggal_selesai && <p className="mt-1 text-xs text-red-600">{errors.tanggal_selesai}</p>}
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Keterangan</label>
            <input
              type="text"
              value={form.keterangan}
              onChange={e => setForm({ ...form, keterangan: e.target.value })}
              placeholder="Opsional"
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
            />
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

// ─── Status badge ─────────────────────────────────────────────────────────────
const statusConfig = {
  berjalan:  { label: 'Berjalan',  className: 'bg-green-100 text-green-700' },
  mendatang: { label: 'Mendatang', className: 'bg-blue-100 text-blue-700' },
  selesai:   { label: 'Selesai',   className: 'bg-gray-100 text-gray-500' },
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function TahunAkademikIndex({ tahunAkademik, aktif }: Props) {
  const [modalOpen,  setModalOpen]  = useState(false)
  const [editData,   setEditData]   = useState<TahunAkademik | null>(null)
  const [deleteId,   setDeleteId]   = useState<number | null>(null)

  function openEdit(ta: TahunAkademik) {
    setEditData(ta); setModalOpen(true)
  }

  function openCreate() {
    setEditData(null); setModalOpen(true)
  }

  function handleDelete(id: number) {
    router.delete(`/superadmin/tahun-akademik/${id}`, {
      onSuccess: () => setDeleteId(null),
    })
  }

  function handleSetAktif(id: number) {
    router.patch(`/superadmin/tahun-akademik/${id}/set-aktif`, {}, {
      preserveScroll: true,
    })
  }

  // Group by tahun
  const grouped = tahunAkademik.reduce<Record<string, TahunAkademik[]>>((acc, ta) => {
    if (!acc[ta.tahun]) acc[ta.tahun] = []
    acc[ta.tahun].push(ta)
    return acc
  }, {})

  return (
    <AppLayout title="Tahun Akademik">
      <Head title="Tahun Akademik" />

      <PageHeader
        title="Tahun Akademik"
        description="Kelola periode pembelajaran aktif"
        actions={
          <button onClick={openCreate}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors">
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        }
      />

      {/* Info aktif */}
      {tahunAkademik.find(t => t.is_aktif) && (
        <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-200 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-green-800">
              Tahun Akademik Aktif: {tahunAkademik.find(t => t.is_aktif)?.nama_lengkap}
            </p>
            <p className="text-xs text-green-600">
              {tahunAkademik.find(t => t.is_aktif)?.tanggal_mulai_label} —{' '}
              {tahunAkademik.find(t => t.is_aktif)?.tanggal_selesai_label}
            </p>
          </div>
        </div>
      )}

      {/* Grouped cards */}
      <div className="space-y-6">
        {Object.entries(grouped)
          .sort(([a], [b]) => b.localeCompare(a))
          .map(([tahun, items]) => (
          <div key={tahun} className="bg-white rounded-xl border border-gray-100">
            {/* Group header */}
            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-gray-100">
              <BookMarked className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900">
                Tahun Pelajaran {tahun}
              </h3>
            </div>

            {/* Semester cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
              {items
                .sort((a, b) => a.semester - b.semester)
                .map(ta => {
                  const status = statusConfig[ta.status]
                  return (
                    <div
                      key={ta.id}
                      className={cn(
                        'relative rounded-xl border-2 p-4 transition-all',
                        ta.is_aktif
                          ? 'border-green-400 bg-green-50/30'
                          : 'border-gray-100 hover:border-gray-200'
                      )}
                    >
                      {/* Aktif badge */}
                      {ta.is_aktif && (
                        <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          AKTIF
                        </span>
                      )}

                      <div className="flex items-start gap-3">
                        {/* Icon semester */}
                        <div className={cn(
                          'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold',
                          ta.semester === 1
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-violet-100 text-violet-700'
                        )}>
                          S{ta.semester}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold text-gray-900">
                              Semester {ta.semester_label}
                            </p>
                            <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full', status.className)}>
                              {status.label}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Calendar className="w-3.5 h-3.5" />
                              {ta.tanggal_mulai_label} — {ta.tanggal_selesai_label}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                              <Clock className="w-3.5 h-3.5" />
                              Durasi: {ta.durasi}
                            </div>
                            {ta.keterangan && (
                              <p className="text-xs text-gray-400 italic">{ta.keterangan}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                        {!ta.is_aktif && (
                          <button
                            onClick={() => handleSetAktif(ta.id)}
                            className="flex-1 h-8 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Jadikan Aktif
                          </button>
                        )}
                        <button
                          onClick={() => openEdit(ta)}
                          className="h-8 px-3 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        {!ta.is_aktif && (
                          <button
                            onClick={() => setDeleteId(ta.id)}
                            className="h-8 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs flex items-center gap-1.5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
            </div>
          </div>
        ))}

        {tahunAkademik.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <BookMarked className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Belum ada data tahun akademik.</p>
            <button onClick={openCreate}
              className="mt-3 text-sm text-blue-600 hover:underline">
              Tambah sekarang
            </button>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Tahun Akademik?</h3>
            <p className="text-sm text-gray-500 mb-6">Data ini akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
                Batal
              </button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <TahunAkademikModal
        key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditData(null) }}
        data={editData}
      />
    </AppLayout>
  )
}