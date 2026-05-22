import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, X, CheckCircle2, XCircle,
  Clock, FileText, Eye, Trash2, Filter,
  Calendar, Upload,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface KelasOption { id: number; nama: string; jurusan: string }
interface SiswaOption { id: number; nama_lengkap: string; nis: string; kelas_id: number | null }
interface IzinItem {
  id: number
  siswa: { id: number; nama_lengkap: string; nis: string } | null
  kelas: { id: number; nama: string; jurusan: { kode: string } | null } | null
  tanggal_mulai: string; tanggal_selesai: string
  jenis: 'izin' | 'sakit'; jenis_color: string
  keterangan: string; surat_file: string | null; surat_url: string | null
  status: 'pending' | 'disetujui' | 'ditolak'; status_color: string
  dibuat_oleh: { id: number; name: string } | null
  diproses_oleh: { id: number; name: string } | null
  catatan_wali: string | null; diproses_at: string | null
  durasi: number; created_at: string
}
interface Summary { total: number; pending: number; disetujui: number; ditolak: number }
interface Props {
  izin: PaginatedData<IzinItem>
  kelas: KelasOption[]; siswa: SiswaOption[]
  filters: Record<string, string>; summary: Summary
}

const statusConfig = {
  pending:   { label: 'Menunggu',  color: 'bg-amber-100 text-amber-700',  icon: Clock },
  disetujui: { label: 'Disetujui', color: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  ditolak:   { label: 'Ditolak',   color: 'bg-red-100 text-red-700',      icon: XCircle },
}
const jenisConfig = {
  izin:  { label: 'Izin',  color: 'bg-blue-100 text-blue-700' },
  sakit: { label: 'Sakit', color: 'bg-violet-100 text-violet-700' },
}

// ─── Modal Tambah Izin ────────────────────────────────────────────────────────
function TambahIzinModal({ open, onClose, siswa }: {
  open: boolean; onClose: () => void; siswa: SiswaOption[]
}) {
  const [form, setForm] = useState({
    siswa_id: '', tanggal_mulai: '', tanggal_selesai: '',
    jenis: 'izin', keterangan: '',
  })
  const [surat, setSurat]     = useState<File | null>(null)
  const [errors, setErrors]   = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (surat) fd.append('surat_file', surat)

    router.post('/superadmin/izin-absensi', fd as any, {
      onError:   err => { setErrors(err); setProc(false) },
      onSuccess: () => { setProc(false); onClose() },
      forceFormData: true,
    })
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="text-base font-semibold text-gray-900">Buat Pengajuan Izin/Sakit</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Siswa */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Siswa <span className="text-red-500">*</span></label>
            <select value={form.siswa_id} onChange={e => set('siswa_id', e.target.value)}
              className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                errors.siswa_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')}>
              <option value="">-- Pilih Siswa --</option>
              {siswa.map(s => (
                <option key={s.id} value={s.id}>{s.nama_lengkap} ({s.nis})</option>
              ))}
            </select>
            {errors.siswa_id && <p className="mt-1 text-xs text-red-600">{errors.siswa_id}</p>}
          </div>

          {/* Jenis */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Jenis</label>
            <div className="grid grid-cols-2 gap-2">
              {(['izin','sakit'] as const).map(j => (
                <button key={j} type="button" onClick={() => set('jenis', j)}
                  className={cn('h-10 rounded-lg border text-sm font-medium transition-all',
                    form.jenis === j
                      ? cn('border-transparent', jenisConfig[j].color)
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  )}>{jenisConfig[j].label}</button>
              ))}
            </div>
          </div>

          {/* Tanggal */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tanggal Mulai <span className="text-red-500">*</span></label>
              <input type="date" value={form.tanggal_mulai} onChange={e => set('tanggal_mulai', e.target.value)}
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                  errors.tanggal_mulai ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')} />
              {errors.tanggal_mulai && <p className="mt-1 text-xs text-red-600">{errors.tanggal_mulai}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tanggal Selesai <span className="text-red-500">*</span></label>
              <input type="date" value={form.tanggal_selesai} onChange={e => set('tanggal_selesai', e.target.value)}
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                  errors.tanggal_selesai ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')} />
              {errors.tanggal_selesai && <p className="mt-1 text-xs text-red-600">{errors.tanggal_selesai}</p>}
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Keterangan <span className="text-red-500">*</span></label>
            <textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)}
              rows={3} placeholder="Alasan izin/sakit..."
              className={cn('w-full px-3 py-2 rounded-lg border text-sm outline-none resize-none',
                errors.keterangan ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100')} />
            {errors.keterangan && <p className="mt-1 text-xs text-red-600">{errors.keterangan}</p>}
          </div>

          {/* Upload surat */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Surat Keterangan <span className="text-xs text-gray-400 font-normal">(PDF/Gambar, max 2MB)</span></label>
            <div className={cn(
              'border-2 border-dashed rounded-xl p-4 text-center cursor-pointer hover:border-blue-400 transition-colors',
              surat ? 'border-blue-400 bg-blue-50' : 'border-gray-300'
            )} onClick={() => document.getElementById('surat-upload')?.click()}>
              <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1" />
              <p className="text-sm text-gray-500">
                {surat ? <span className="text-blue-600 font-medium">{surat.name}</span> : 'Klik untuk upload surat'}
              </p>
              <input id="surat-upload" type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden"
                onChange={e => setSurat(e.target.files?.[0] ?? null)} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Ajukan Izin
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Modal Approve/Reject ─────────────────────────────────────────────────────
function ApprovalModal({ open, onClose, izin, action }: {
  open: boolean; onClose: () => void
  izin: IzinItem | null; action: 'approve' | 'reject'
}) {
  const [catatan, setCatatan] = useState('')
  const [processing, setProc] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!izin) return
    setProc(true)
    const url = action === 'approve'
      ? `/superadmin/izin-absensi/${izin.id}/approve`
      : `/superadmin/izin-absensi/${izin.id}/reject`

    router.patch(url, { catatan_wali: catatan }, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  if (!open || !izin) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className={cn('flex items-center gap-3 px-6 py-4 border-b border-gray-100')}>
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center',
            action === 'approve' ? 'bg-green-100' : 'bg-red-100'
          )}>
            {action === 'approve'
              ? <CheckCircle2 className="w-4 h-4 text-green-600" />
              : <XCircle className="w-4 h-4 text-red-600" />
            }
          </div>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {action === 'approve' ? 'Setujui Izin' : 'Tolak Izin'}
            </h2>
            <p className="text-xs text-gray-500">{izin.siswa?.nama_lengkap}</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Info izin */}
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-gray-600">
                {new Date(izin.tanggal_mulai).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}
                {izin.tanggal_mulai !== izin.tanggal_selesai && (
                  <> — {new Date(izin.tanggal_selesai).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}</>
                )}
                <span className="ml-1 text-gray-400">({izin.durasi} hari)</span>
              </span>
            </div>
            <p className="text-xs text-gray-600 pl-5">{izin.keterangan}</p>
          </div>

          {action === 'approve' && (
            <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700">
              <strong>Catatan:</strong> Menyetujui izin ini akan otomatis mengubah status absensi siswa menjadi <strong>{izin.jenis}</strong> untuk semua tanggal yang dipilih.
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Catatan Wali Kelas {action === 'reject' && <span className="text-red-500">*</span>}
            </label>
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)}
              rows={2} placeholder={action === 'reject' ? 'Alasan penolakan...' : 'Catatan opsional...'}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing || (action === 'reject' && !catatan)}
              className={cn(
                'flex-1 h-10 rounded-lg text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2',
                action === 'approve' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
              )}>
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {action === 'approve' ? 'Setujui' : 'Tolak'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function IzinAbsensiIndex({ izin, kelas, siswa, filters, summary }: Props) {
  const [search,       setSearch]      = useState(filters.search ?? '')
  const [filterStatus, setFilterSt]    = useState(filters.status ?? '')
  const [filterKelas,  setFilterKelas] = useState(filters.kelas_id ?? '')
  const [filterJenis,  setFilterJenis] = useState(filters.jenis ?? '')
  const [tambahOpen,   setTambah]      = useState(false)
  const [approvalIzin, setApproval]    = useState<IzinItem | null>(null)
  const [approvalAct,  setAct]         = useState<'approve'|'reject'>('approve')
  const [deleteId,     setDel]         = useState<number | null>(null)

  function applyFilter() {
    router.get('/superadmin/izin-absensi', {
      search:    search || undefined,
      status:    filterStatus || undefined,
      kelas_id:  filterKelas || undefined,
      jenis:     filterJenis || undefined,
    }, { preserveState: true, replace: true })
  }

  function openApproval(item: IzinItem, action: 'approve'|'reject') {
    setApproval(item); setAct(action)
  }

  return (
    <AppLayout title="Izin Absensi">
      <Head title="Izin Absensi" />

      <PageHeader
        title="Izin & Keterangan Absensi"
        description="Kelola pengajuan izin dan sakit siswa"
        actions={
          <button onClick={() => setTambah(true)}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Buat Izin
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total',     value: summary.total,     color: 'text-gray-600 bg-gray-100',   icon: FileText },
          { label: 'Menunggu',  value: summary.pending,   color: 'text-amber-600 bg-amber-50',  icon: Clock },
          { label: 'Disetujui', value: summary.disetujui, color: 'text-green-600 bg-green-50',  icon: CheckCircle2 },
          { label: 'Ditolak',   value: summary.ditolak,   color: 'text-red-600 bg-red-50',      icon: XCircle },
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

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && applyFilter()}
              placeholder="Cari nama siswa..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
          <select value={filterStatus} onChange={e => setFilterSt(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Status</option>
            {Object.entries(statusConfig).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select value={filterJenis} onChange={e => setFilterJenis(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Jenis</option>
            <option value="izin">Izin</option>
            <option value="sakit">Sakit</option>
          </select>
          <select value={filterKelas} onChange={e => setFilterKelas(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Kelas</option>
            {kelas.map(k => <option key={k.id} value={k.id}>{k.nama} ({k.jurusan})</option>)}
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.search || filters.status || filters.kelas_id || filters.jenis) && (
            <button onClick={() => {
              setSearch(''); setFilterSt(''); setFilterKelas(''); setFilterJenis('')
              router.get('/superadmin/izin-absensi', {}, { preserveState: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-8">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Jenis</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Tanggal</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Keterangan</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {izin.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                    Belum ada pengajuan izin.
                  </td>
                </tr>
              ) : (
                izin.data.map((item, idx) => {
                  const scfg  = statusConfig[item.status]
                  const jcfg  = jenisConfig[item.jenis]
                  const SIcon = scfg.icon
                  return (
                    <tr key={item.id} className={cn('transition-colors hover:bg-gray-50/50',
                      item.status === 'pending' && 'bg-amber-50/20'
                    )}>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {(izin.meta.current_page - 1) * izin.meta.per_page + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{item.siswa?.nama_lengkap}</p>
                        <p className="text-xs text-gray-400">{item.kelas?.nama}</p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', jcfg.color)}>
                          {jcfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <div className="flex items-center gap-1.5 text-sm text-gray-700">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {new Date(item.tanggal_mulai).toLocaleDateString('id-ID',{day:'2-digit',month:'short'})}
                          {item.tanggal_mulai !== item.tanggal_selesai && (
                            <> — {new Date(item.tanggal_selesai).toLocaleDateString('id-ID',{day:'2-digit',month:'short'})}</>
                          )}
                          <span className="text-xs text-gray-400">({item.durasi}h)</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <p className="text-xs text-gray-600 line-clamp-2 max-w-48">{item.keterangan}</p>
                        {item.surat_url && (
                          <a href={item.surat_url} target="_blank" rel="noreferrer"
                            className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1">
                            <FileText className="w-3 h-3" /> Lihat Surat
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                          <SIcon className="w-3 h-3" /> {scfg.label}
                        </span>
                        {item.catatan_wali && (
                          <p className="text-[10px] text-gray-400 mt-0.5 max-w-24 mx-auto truncate">{item.catatan_wali}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {item.status === 'pending' && (
                            <>
                              <button onClick={() => openApproval(item, 'approve')}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors" title="Setujui">
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => openApproval(item, 'reject')}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Tolak">
                                <XCircle className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          <button onClick={() => setDel(item.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors" title="Hapus">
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

        {izin.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">{izin.meta.from}–{izin.meta.to} dari {izin.meta.total}</p>
            <div className="flex gap-1">
              {izin.links.prev && (
                <button onClick={() => router.get(izin.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {izin.links.next && (
                <button onClick={() => router.get(izin.links.next!)}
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
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Pengajuan?</h3>
            <p className="text-sm text-gray-500 mb-6">Data izin akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/izin-absensi/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <TambahIzinModal open={tambahOpen} onClose={() => setTambah(false)} siswa={siswa} />
      <ApprovalModal
        open={!!approvalIzin}
        onClose={() => setApproval(null)}
        izin={approvalIzin}
        action={approvalAct}
      />
    </AppLayout>
  )
}
