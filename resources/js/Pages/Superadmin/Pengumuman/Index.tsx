import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Pencil, Trash2, Send, Globe,
  Bell, AlertTriangle, Info, X, Eye, EyeOff,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface PengumumanItem {
  id: number; judul: string; isi: string
  sasaran: string; sasaran_label: string
  prioritas: string; prioritas_label: string; prioritas_color: string
  is_published: boolean; kirim_wa: boolean
  published_at: string | null; expired_at: string | null
  dibuat_oleh: { name: string } | null
}
interface Summary { total: number; published: number; mendesak: number }
interface Props {
  data: PaginatedData<PengumumanItem>
  filters: Record<string, string>; summary: Summary
}

const prioritasIcon = { normal: Info, penting: Bell, mendesak: AlertTriangle }
const sasaranOpts   = [
  { value: 'semua',     label: 'Semua Warga Sekolah' },
  { value: 'siswa',     label: 'Siswa'               },
  { value: 'guru',      label: 'Guru & Staff'         },
  { value: 'orang_tua', label: 'Orang Tua'            },
  { value: 'bendahara', label: 'Bendahara'             },
]

function PengumumanModal({ open, onClose, data }: {
  open: boolean; onClose: () => void; data?: PengumumanItem | null
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    judul:        data?.judul        ?? '',
    isi:          data?.isi          ?? '',
    sasaran:      data?.sasaran      ?? 'semua',
    prioritas:    data?.prioritas    ?? 'normal',
    is_published: data?.is_published ?? false,
    kirim_wa:     data?.kirim_wa     ?? false,
    expired_at:   data?.expired_at   ?? '',
  })
  const [errors, setErrors]   = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const url    = isEdit ? `/superadmin/pengumuman/${data!.id}` : '/superadmin/pengumuman'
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
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            {isEdit ? 'Edit Pengumuman' : 'Buat Pengumuman'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
          {/* Judul */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Judul <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.judul} onChange={e => set('judul', e.target.value)}
              placeholder="Judul pengumuman..."
              className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                errors.judul ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500')} />
            {errors.judul && <p className="mt-1 text-xs text-red-600">{errors.judul}</p>}
          </div>

          {/* Isi */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Isi Pengumuman <span className="text-red-500">*</span>
            </label>
            <textarea value={form.isi} onChange={e => set('isi', e.target.value)}
              rows={5} placeholder="Tulis isi pengumuman di sini..."
              className={cn('w-full px-3 py-2 rounded-lg border text-sm outline-none resize-none',
                errors.isi ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500')} />
            {errors.isi && <p className="mt-1 text-xs text-red-600">{errors.isi}</p>}
          </div>

          {/* Sasaran & Prioritas */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Sasaran</label>
              <select value={form.sasaran} onChange={e => set('sasaran', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                {sasaranOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Prioritas</label>
              <div className="flex gap-2">
                {(['normal','penting','mendesak'] as const).map(p => {
                  const Icon = prioritasIcon[p]
                  return (
                    <button key={p} type="button" onClick={() => set('prioritas', p)}
                      className={cn('flex-1 flex flex-col items-center gap-1 p-2 rounded-lg border text-xs font-medium transition-all',
                        form.prioritas === p ? (p === 'mendesak' ? 'border-red-500 bg-red-50 text-red-700' : p === 'penting' ? 'border-amber-500 bg-amber-50 text-amber-700' : 'border-blue-500 bg-blue-50 text-blue-700') : 'border-gray-300 text-gray-500 hover:bg-gray-50'
                      )}>
                      <Icon className="w-4 h-4" />
                      <span className="capitalize">{p}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Expired */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Berlaku Hingga
              <span className="text-xs text-gray-400 font-normal ml-1">(kosong = tidak ada batas)</span>
            </label>
            <input type="date" value={form.expired_at} onChange={e => set('expired_at', e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>

          {/* Toggle options */}
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div>
                <p className="text-sm font-medium text-gray-700">Publikasikan Sekarang</p>
                <p className="text-xs text-gray-400">Langsung tampil ke pengguna</p>
              </div>
              <button type="button" onClick={() => set('is_published', !form.is_published)}
                className={cn('relative w-11 h-6 rounded-full transition-colors', form.is_published ? 'bg-blue-600' : 'bg-gray-300')}>
                <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.is_published && 'translate-x-5')} />
              </button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-green-50 border border-green-200">
              <div>
                <p className="text-sm font-medium text-gray-700">Broadcast via WhatsApp</p>
                <p className="text-xs text-gray-400">Kirim WA ke semua sasaran</p>
              </div>
              <button type="button" onClick={() => set('kirim_wa', !form.kirim_wa)}
                className={cn('relative w-11 h-6 rounded-full transition-colors', form.kirim_wa ? 'bg-green-600' : 'bg-gray-300')}>
                <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.kirim_wa && 'translate-x-5')} />
              </button>
            </div>
          </div>
        </form>
        <div className="px-6 pb-5 flex gap-3 flex-shrink-0">
          <button type="button" onClick={onClose}
            className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
          <button onClick={handleSubmit} disabled={processing}
            className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
            {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {isEdit ? 'Simpan' : 'Buat Pengumuman'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function PengumumanIndex({ data, filters, summary }: Props) {
  const [search,    setSearch]  = useState(filters.search ?? '')
  const [modalOpen, setModal]   = useState(false)
  const [editData,  setEdit]    = useState<PengumumanItem | null>(null)
  const [deleteId,  setDel]     = useState<number | null>(null)
  const [sending,   setSending] = useState<number | null>(null)

  function handleBroadcast(id: number) {
    if (!confirm('Kirim broadcast WA sekarang?')) return
    setSending(id)
    router.post(`/superadmin/pengumuman/${id}/broadcast`, {}, {
      onFinish: () => setSending(null),
    })
  }

  return (
    <AppLayout title="Pengumuman">
      <Head title="Manajemen Pengumuman" />
      <PageHeader
        title="Pengumuman Sekolah"
        description="Buat dan broadcast pengumuman ke warga sekolah"
        actions={
          <button onClick={() => { setEdit(null); setModal(true) }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Buat Pengumuman
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Total',       value: summary.total,     color: 'bg-gray-50 text-gray-700'   },
          { label: 'Aktif',       value: summary.published, color: 'bg-blue-50 text-blue-700'   },
          { label: 'Mendesak',    value: summary.mendesak,  color: 'bg-red-50 text-red-700'     },
        ].map(s => (
          <div key={s.label} className={cn('rounded-xl p-4 text-center', s.color)}>
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs mt-0.5 opacity-70">{s.label}</p>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {data.data.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <Bell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Belum ada pengumuman.</p>
          </div>
        ) : data.data.map(item => {
          const Icon = prioritasIcon[item.prioritas as keyof typeof prioritasIcon] ?? Info
          return (
            <div key={item.id} className={cn(
              'bg-white rounded-xl border p-5 transition-all',
              item.prioritas === 'mendesak' ? 'border-red-200' : item.prioritas === 'penting' ? 'border-amber-200' : 'border-gray-100'
            )}>
              <div className="flex items-start gap-4">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', item.prioritas_color)}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="text-sm font-bold text-gray-900">{item.judul}</h3>
                    <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full border', item.prioritas_color)}>
                      {item.prioritas_label}
                    </span>
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {item.sasaran_label}
                    </span>
                    {!item.is_published && (
                      <span className="text-[10px] bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">Draft</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">{item.isi}</p>
                  <div className="flex items-center gap-3 text-[10px] text-gray-400">
                    {item.published_at && <span>Dipublikasi: {item.published_at}</span>}
                    {item.expired_at && <span>Berlaku hingga: {item.expired_at}</span>}
                    <span>Oleh: {item.dibuat_oleh?.name}</span>
                  </div>
                </div>
                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  {/* Publish/Unpublish */}
                  {!item.is_published ? (
                    <button onClick={() => router.post(`/superadmin/pengumuman/${item.id}/publish`, {}, { preserveScroll: true })}
                      className="flex items-center gap-1 h-8 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium">
                      <Globe className="w-3.5 h-3.5" /> Publish
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-green-600">
                      <Eye className="w-3.5 h-3.5" /> Aktif
                    </span>
                  )}
                  {/* Broadcast WA */}
                  {item.is_published && (
                    <button onClick={() => handleBroadcast(item.id)}
                      disabled={sending === item.id}
                      className="flex items-center gap-1 h-8 px-2.5 rounded-lg border border-green-300 text-green-700 text-xs font-medium hover:bg-green-50 disabled:opacity-50">
                      {sending === item.id
                        ? <div className="w-3 h-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                        : <Send className="w-3.5 h-3.5" />
                      }
                      WA
                    </button>
                  )}
                  <button onClick={() => { setEdit(item); setModal(true) }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDel(item.id)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {data.meta.last_page > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {data.links.prev && (
            <button onClick={() => router.get(data.links.prev!)}
              className="h-8 px-4 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
          )}
          {data.links.next && (
            <button onClick={() => router.get(data.links.next!)}
              className="h-8 px-4 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
          )}
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDel(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <Trash2 className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold mb-2">Hapus Pengumuman?</h3>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/pengumuman/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <PengumumanModal
        key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
      />
    </AppLayout>
  )
}
