import { Head, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Search, X, Users, GraduationCap, UserCheck, UserX, AlertTriangle,
  Download, FileText, Pencil, Eye, Trash2, Phone, MapPin, Save,
  ChevronDown, ChevronUp, Plus, LayoutList, FileSpreadsheet,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface OrangTuaItem {
  id: number; nama: string; hubungan: string
  no_hp_wa: string | null; pekerjaan: string | null; alamat: string | null
}
interface SiswaItem {
  id: number; nis: string; nisn: string | null; nama_lengkap: string
  jenis_kelamin: string | null; tanggal_lahir: string | null; tempat_lahir: string | null
  alamat: string | null; no_hp: string | null; no_hp_ortu: string | null
  nama_ayah: string | null; nama_ibu: string | null
  rfid_uid: string | null; device_pin: string | null; foto_url: string | null
  status: string; kelas: { id: number; nama: string } | null
  jurusan: { id: number; nama: string; kode: string } | null
  user: { id: number; email: string } | null
  orang_tua: OrangTuaItem[]
}
interface KelasOpt   { id: number; nama: string; tingkat: number }
interface JurusanOpt { id: number; kode: string; nama: string }
interface Summary { total: number; aktif: number; nonaktif: number; lulus: number; no_kelas: number }
interface Props {
  siswaList:   PaginatedData<SiswaItem>
  kelasList:   KelasOpt[]
  jurusanList: JurusanOpt[]
  filters:     Record<string, string>
  summary:     Summary
}

const statusColor: Record<string, string> = {
  aktif:    'bg-green-100 text-green-700',
  nonaktif: 'bg-gray-100 text-gray-500',
  lulus:    'bg-blue-100 text-blue-700',
  keluar:   'bg-red-100 text-red-600',
}

// ─── Detail / Edit Modal ──────────────────────────────────────────────────────
function SiswaModal({ siswa, onClose, kelasList, jurusanList }: {
  siswa: SiswaItem; onClose: () => void
  kelasList: KelasOpt[]; jurusanList: JurusanOpt[]
}) {
  const [mode, setMode]         = useState<'detail' | 'edit'>('detail')
  const [processing, setProc]   = useState(false)
  const [tab, setTab]           = useState<'profil' | 'ortu' | 'akun'>('profil')

  const [form, setForm] = useState({
    nama_lengkap:  siswa.nama_lengkap,
    nis:           siswa.nis,
    nisn:          siswa.nisn ?? '',
    kelas_id:      String(siswa.kelas?.id ?? ''),
    jurusan_id:    String(siswa.jurusan?.id ?? ''),
    jenis_kelamin: siswa.jenis_kelamin ?? '',
    tanggal_lahir: siswa.tanggal_lahir ?? '',
    tempat_lahir:  siswa.tempat_lahir  ?? '',
    alamat:        siswa.alamat        ?? '',
    no_hp:         siswa.no_hp         ?? '',
    nama_ayah:     siswa.nama_ayah     ?? '',
    nama_ibu:      siswa.nama_ibu      ?? '',
    no_hp_ortu:    siswa.no_hp_ortu    ?? '',
    status:        siswa.status,
    ortu:          siswa.orang_tua.map(o => ({ ...o })) as OrangTuaItem[],
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  function addOrtu() {
    setForm(f => ({
      ...f,
      ortu: [...f.ortu, { id: 0, nama: '', hubungan: 'ayah', no_hp_wa: '', pekerjaan: '', alamat: '' }]
    }))
  }

  function updateOrtu(idx: number, k: string, v: string) {
    setForm(f => {
      const ortu = [...f.ortu]
      ortu[idx]  = { ...ortu[idx], [k]: v }
      return { ...f, ortu }
    })
  }

  function removeOrtu(idx: number) {
    setForm(f => ({ ...f, ortu: f.ortu.filter((_, i) => i !== idx) }))
  }

  function handleSave() {
    setProc(true)
    router.patch(`/superadmin/siswa/${siswa.id}`, form as any, {
      onSuccess: () => { setProc(false); setMode('detail') },
      onFinish:  () => setProc(false),
    })
  }

  const inp = 'w-full h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white'
  const sel = inp + ' bg-white dark:bg-gray-700'

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-t-3xl sm:rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
            style={{ background: siswa.jenis_kelamin === 'P' ? '#db2777' : '#3b82f6' }}>
            {siswa.nama_lengkap.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-semibold text-gray-900 dark:text-white truncate">{siswa.nama_lengkap}</p>
            <p className="text-xs text-gray-400">{siswa.nis} · {siswa.kelas?.nama ?? 'Belum ada kelas'}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn('text-xs font-medium px-2 py-1 rounded-full', statusColor[siswa.status] ?? 'bg-gray-100 text-gray-600')}>
              {siswa.status}
            </span>
            {mode === 'detail' ? (
              <button onClick={() => setMode('edit')}
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium">
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
            ) : (
              <button onClick={() => setMode('detail')}
                className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">
                Batal
              </button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-6 pt-3 flex-shrink-0">
          {(['profil','ortu','akun'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn('px-4 py-2 rounded-lg text-xs font-medium transition-colors capitalize',
                tab === t ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400'
              )}>
              {t === 'profil' ? 'Data Diri' : t === 'ortu' ? 'Orang Tua' : 'Akun'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">

          {/* ── Tab Profil ── */}
          {tab === 'profil' && (
            mode === 'detail' ? (
              <div className="space-y-4">
                {/* Biodata grid */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'NIS',          value: siswa.nis         },
                    { label: 'NISN',         value: siswa.nisn        },
                    { label: 'Jenis Kelamin',value: siswa.jenis_kelamin === 'L' ? 'Laki-laki' : siswa.jenis_kelamin === 'P' ? 'Perempuan' : '-' },
                    { label: 'Kelas',        value: siswa.kelas?.nama },
                    { label: 'Jurusan',      value: siswa.jurusan?.nama },
                    { label: 'Tempat Lahir', value: siswa.tempat_lahir },
                    { label: 'Tanggal Lahir',value: siswa.tanggal_lahir ? new Date(siswa.tanggal_lahir).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}) : null },
                    { label: 'No. HP',       value: siswa.no_hp       },
                    { label: 'No. HP Ortu',  value: siswa.no_hp_ortu  },
                    { label: 'Nama Ayah',    value: siswa.nama_ayah   },
                    { label: 'Nama Ibu',     value: siswa.nama_ibu    },
                    { label: 'Device PIN',   value: siswa.device_pin  },
                    { label: 'RFID UID',     value: siswa.rfid_uid    },
                  ].map(f => (
                    <div key={f.label} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                      <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">{f.label}</p>
                      <p className="text-sm text-gray-900 dark:text-white font-medium">{f.value ?? <span className="text-gray-300">—</span>}</p>
                    </div>
                  ))}
                </div>
                {siswa.alamat && (
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                    <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mb-0.5">Alamat</p>
                    <p className="text-sm text-gray-900 dark:text-white">{siswa.alamat}</p>
                  </div>
                )}
              </div>
            ) : (
              // Edit mode
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Nama Lengkap *</label>
                    <input type="text" value={form.nama_lengkap} onChange={e => set('nama_lengkap', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
                    <select value={form.status} onChange={e => set('status', e.target.value)} className={sel}>
                      <option value="aktif">Aktif</option>
                      <option value="nonaktif">Nonaktif</option>
                      <option value="lulus">Lulus</option>
                      <option value="keluar">Keluar</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">NIS</label>
                    <input type="text" value={form.nis} onChange={e => set('nis', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">NISN</label>
                    <input type="text" value={form.nisn} onChange={e => set('nisn', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Kelas</label>
                    <select value={form.kelas_id} onChange={e => set('kelas_id', e.target.value)} className={sel}>
                      <option value="">-- Pilih Kelas --</option>
                      {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Jenis Kelamin</label>
                    <select value={form.jenis_kelamin} onChange={e => set('jenis_kelamin', e.target.value)} className={sel}>
                      <option value="">-- Pilih --</option>
                      <option value="L">Laki-laki</option>
                      <option value="P">Perempuan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tempat Lahir</label>
                    <input type="text" value={form.tempat_lahir} onChange={e => set('tempat_lahir', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tanggal Lahir</label>
                    <input type="date" value={form.tanggal_lahir} onChange={e => set('tanggal_lahir', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">No. HP Siswa</label>
                    <input type="text" value={form.no_hp} onChange={e => set('no_hp', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">No. HP Ortu</label>
                    <input type="text" value={form.no_hp_ortu} onChange={e => set('no_hp_ortu', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Nama Ayah</label>
                    <input type="text" value={form.nama_ayah} onChange={e => set('nama_ayah', e.target.value)} className={inp} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Nama Ibu</label>
                    <input type="text" value={form.nama_ibu} onChange={e => set('nama_ibu', e.target.value)} className={inp} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Alamat</label>
                  <textarea value={form.alamat} onChange={e => set('alamat', e.target.value)} rows={2}
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 resize-none dark:bg-gray-700 dark:text-white" />
                </div>
              </div>
            )
          )}

          {/* ── Tab Orang Tua ── */}
          {tab === 'ortu' && (
            <div className="space-y-3">
              {mode === 'detail' ? (
                siswa.orang_tua.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Belum ada data orang tua terdaftar.</p>
                    {(siswa.nama_ayah || siswa.nama_ibu) && (
                      <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-left">
                        <p className="text-xs font-medium text-amber-700 mb-2">Data dari profil siswa:</p>
                        {siswa.nama_ayah && <p className="text-xs text-amber-600">Ayah: {siswa.nama_ayah}</p>}
                        {siswa.nama_ibu && <p className="text-xs text-amber-600">Ibu: {siswa.nama_ibu}</p>}
                        {siswa.no_hp_ortu && <p className="text-xs text-amber-600">No. HP: {siswa.no_hp_ortu}</p>}
                      </div>
                    )}
                  </div>
                ) : (
                  siswa.orang_tua.map((o, i) => (
                    <div key={o.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                          <span className="text-blue-700 dark:text-blue-300 text-xs font-bold">
                            {o.hubungan === 'ayah' ? 'Ayah' : o.hubungan === 'ibu' ? 'Ibu' : 'Wali'}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{o.nama}</p>
                          <p className="text-xs text-gray-400 capitalize">{o.hubungan}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-gray-400">No. WA</span>
                          <p className="font-medium text-gray-800 dark:text-gray-200 flex items-center gap-1">
                            <Phone className="w-3 h-3" /> {o.no_hp_wa ?? '—'}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-400">Pekerjaan</span>
                          <p className="font-medium text-gray-800 dark:text-gray-200">{o.pekerjaan ?? '—'}</p>
                        </div>
                        {o.alamat && (
                          <div className="col-span-2">
                            <span className="text-gray-400">Alamat</span>
                            <p className="font-medium text-gray-800 dark:text-gray-200 flex items-start gap-1">
                              <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" /> {o.alamat}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )
              ) : (
                // Edit mode orang tua
                <>
                  {form.ortu.map((o, idx) => (
                    <div key={idx} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">Orang Tua {idx + 1}</p>
                        <button onClick={() => removeOrtu(idx)}
                          className="text-red-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Nama</label>
                          <input type="text" value={o.nama} onChange={e => updateOrtu(idx, 'nama', e.target.value)} className={inp} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Hubungan</label>
                          <select value={o.hubungan} onChange={e => updateOrtu(idx, 'hubungan', e.target.value)} className={sel}>
                            <option value="ayah">Ayah</option>
                            <option value="ibu">Ibu</option>
                            <option value="wali">Wali</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">No. WA</label>
                          <input type="text" value={o.no_hp_wa ?? ''} onChange={e => updateOrtu(idx, 'no_hp_wa', e.target.value)} className={inp} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-gray-500 mb-1">Pekerjaan</label>
                          <input type="text" value={o.pekerjaan ?? ''} onChange={e => updateOrtu(idx, 'pekerjaan', e.target.value)} className={inp} />
                        </div>
                        <div className="col-span-2">
                          <label className="block text-[10px] text-gray-500 mb-1">Alamat</label>
                          <input type="text" value={o.alamat ?? ''} onChange={e => updateOrtu(idx, 'alamat', e.target.value)} className={inp} />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={addOrtu}
                    className="w-full h-9 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 text-xs text-gray-500 hover:border-blue-400 hover:text-blue-600 flex items-center justify-center gap-2 transition-colors">
                    <Plus className="w-3.5 h-3.5" /> Tambah Orang Tua
                  </button>
                </>
              )}
            </div>
          )}

          {/* ── Tab Akun ── */}
          {tab === 'akun' && (
            <div className="space-y-3">
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-3">
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Email Login</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{siswa.user?.email ?? '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">Device PIN (Fingerprint)</p>
                  <p className="text-sm font-mono font-medium text-gray-900 dark:text-white">{siswa.device_pin ?? '—'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-0.5">RFID UID</p>
                  <p className="text-sm font-mono font-medium text-gray-900 dark:text-white">{siswa.rfid_uid ?? '—'}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer — save button */}
        {mode === 'edit' && (
          <div className="px-6 pb-5 pt-3 border-t border-gray-100 dark:border-gray-700 flex-shrink-0 flex gap-3">
            <button onClick={() => setMode('detail')}
              className="flex-1 h-10 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              Batal
            </button>
            <button onClick={handleSave} disabled={processing}
              className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Save className="w-4 h-4" />
              }
              Simpan Perubahan
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SiswaIndex({ siswaList, kelasList, jurusanList, filters, summary }: Props) {
  const [search,     setSearch]     = useState(filters.search      ?? '')
  const [kelasId,    setKelasId]    = useState(filters.kelas_id    ?? '')
  const [jurusanId,  setJurusanId]  = useState(filters.jurusan_id  ?? '')
  const [status,     setStatus]     = useState(filters.status      ?? '')
  const [perPage,    setPerPage]    = useState(Number(filters.per_page ?? 15))
  const [detail,     setDetail]     = useState<SiswaItem | null>(null)
  const [showExport, setShowExport] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function navigate(extra: Record<string, any> = {}) {
    router.get('/superadmin/siswa', {
      search:      search     || undefined,
      kelas_id:    kelasId    || undefined,
      jurusan_id:  jurusanId  || undefined,
      status:      status     || undefined,
      per_page:    perPage,
      ...extra,
    }, { preserveState: true, replace: true })
  }

  function handleSearch(val: string) {
    setSearch(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => navigate({ search: val || undefined }), 400)
  }

  function buildExportUrl(format: string) {
    const params = new URLSearchParams()
    if (kelasId)   params.set('kelas_id', kelasId)
    if (jurusanId) params.set('jurusan_id', jurusanId)
    if (status)    params.set('status', status)
    return `/superadmin/siswa/export-${format}?${params.toString()}`
  }

  const hasFilter = !!(search || kelasId || jurusanId || status)

  return (
    <AppLayout title="Data Siswa">
      <Head title="Data Siswa" />

      <PageHeader
        title="Data Siswa"
        description="Kelola data siswa beserta informasi orang tua"
        actions={
          <div className="flex items-center gap-2">
            {/* Export dropdown */}
            <div className="relative">
              <button onClick={() => setShowExport(v => !v)}
                className="flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                <Download className="w-4 h-4" /> Download
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {showExport && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowExport(false)} />
                  <div className="absolute right-0 top-10 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 w-48">
                    <a href={buildExportUrl('excel')} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <FileSpreadsheet className="w-4 h-4 text-green-600" /> Export Excel (CSV)
                    </a>
                    <a href={buildExportUrl('pdf')} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <FileText className="w-4 h-4 text-red-600" /> Export PDF
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total Siswa',  value: summary.total,    color: 'bg-gray-100 text-gray-600',     icon: Users         },
          { label: 'Aktif',        value: summary.aktif,    color: 'bg-green-100 text-green-700',   icon: UserCheck     },
          { label: 'Non Aktif',    value: summary.nonaktif, color: 'bg-gray-100 text-gray-500',     icon: UserX         },
          { label: 'Lulus',        value: summary.lulus,    color: 'bg-blue-100 text-blue-700',     icon: GraduationCap },
          { label: 'Tanpa Kelas',  value: summary.no_kelas, color: 'bg-amber-100 text-amber-700',   icon: AlertTriangle },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', s.color)}>
              <s.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white leading-none">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50">

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-gray-100 dark:border-gray-700/50">
          {/* Search */}
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => handleSearch(e.target.value)}
              placeholder="Cari nama, NIS, NISN..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
          </div>

          {/* Filter Kelas */}
          <select value={kelasId} onChange={e => { setKelasId(e.target.value); navigate({ kelas_id: e.target.value || undefined }) }}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none bg-white dark:bg-gray-700 dark:text-white focus:border-blue-500">
            <option value="">Semua Kelas</option>
            {kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>

          {/* Filter Jurusan */}
          <select value={jurusanId} onChange={e => { setJurusanId(e.target.value); navigate({ jurusan_id: e.target.value || undefined }) }}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none bg-white dark:bg-gray-700 dark:text-white focus:border-blue-500">
            <option value="">Semua Jurusan</option>
            {jurusanList.map(j => <option key={j.id} value={j.id}>{j.kode} - {j.nama}</option>)}
          </select>

          {/* Filter Status */}
          <select value={status} onChange={e => { setStatus(e.target.value); navigate({ status: e.target.value || undefined }) }}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none bg-white dark:bg-gray-700 dark:text-white focus:border-blue-500">
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Non Aktif</option>
            <option value="lulus">Lulus</option>
            <option value="keluar">Keluar</option>
          </select>

          {/* Per-page */}
          <div className="flex items-center gap-1.5 border border-gray-300 dark:border-gray-600 rounded-lg px-2 h-9 bg-white dark:bg-gray-700">
            <LayoutList className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); navigate({ per_page: Number(e.target.value) }) }}
              className="text-sm outline-none bg-transparent text-gray-700 dark:text-gray-200 cursor-pointer">
              {[15,25,50,100].map(n => <option key={n} value={n}>{n}/hal</option>)}
            </select>
          </div>

          {hasFilter && (
            <button onClick={() => {
              setSearch(''); setKelasId(''); setJurusanId(''); setStatus(''); setPerPage(15)
              router.get('/superadmin/siswa', {}, { preserveState: true, replace: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-10">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Nama Siswa</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Kelas</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Orang Tua</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">No. WA Ortu</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {siswaList.data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                    Tidak ada data siswa ditemukan.
                  </td>
                </tr>
              ) : siswaList.data.map((s, idx) => {
                const ortuUtama = s.orang_tua[0] ?? null
                const namaOrtu  = ortuUtama?.nama ?? s.nama_ayah ?? s.nama_ibu ?? null
                const noWaOrtu  = ortuUtama?.no_hp_wa ?? s.no_hp_ortu ?? null
                const hubOrtu   = ortuUtama?.hubungan ?? (s.nama_ayah ? 'ayah' : s.nama_ibu ? 'ibu' : null)

                return (
                  <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {(siswaList.meta.current_page - 1) * siswaList.meta.per_page + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ background: s.jenis_kelamin === 'P' ? '#db2777' : '#3b82f6' }}>
                          {s.nama_lengkap.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{s.nama_lengkap}</p>
                          <p className="text-xs text-gray-400">NIS: {s.nis}{s.nisn ? ` · NISN: ${s.nisn}` : ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {s.kelas ? (
                        <div>
                          <p className="text-sm text-gray-800 dark:text-gray-200 font-medium">{s.kelas.nama}</p>
                          <p className="text-xs text-gray-400">{s.jurusan?.kode}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-medium">⚠ Tanpa kelas</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {namaOrtu ? (
                        <div>
                          <p className="text-sm text-gray-800 dark:text-gray-200">{namaOrtu}</p>
                          <p className="text-xs text-gray-400 capitalize">{hubOrtu ?? '—'}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Belum ada</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {noWaOrtu ? (
                        <span className="flex items-center gap-1 text-xs text-gray-700 dark:text-gray-300">
                          <Phone className="w-3 h-3 text-green-500" /> {noWaOrtu}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 italic">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', statusColor[s.status] ?? 'bg-gray-100 text-gray-600')}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setDetail(s)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors" title="Detail">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDetail(s)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors" title="Edit">
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-700/50">
          <p className="text-xs text-gray-500">
            <span className="font-medium text-gray-700 dark:text-gray-300">{siswaList.meta.from}–{siswaList.meta.to}</span> dari{' '}
            <span className="font-medium text-gray-700 dark:text-gray-300">{siswaList.meta.total}</span> siswa
          </p>
          {siswaList.meta.last_page > 1 && (
            <div className="flex items-center gap-1">
              {siswaList.links.prev && (
                <button onClick={() => router.get(siswaList.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">← Prev</button>
              )}
              <span className="px-3 text-xs text-gray-500">{siswaList.meta.current_page} / {siswaList.meta.last_page}</span>
              {siswaList.links.next && (
                <button onClick={() => router.get(siswaList.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">Next →</button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Detail / Edit Modal */}
      {detail && (
        <SiswaModal
          siswa={detail}
          onClose={() => setDetail(null)}
          kelasList={kelasList}
          jurusanList={jurusanList}
        />
      )}
    </AppLayout>
  )
}