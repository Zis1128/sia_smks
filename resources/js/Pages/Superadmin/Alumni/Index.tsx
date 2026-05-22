import { Head, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Search, X, Users, Briefcase, GraduationCap, TrendingUp,
  Download, FileText, Pencil, Trash2, FileSpreadsheet,
  ChevronDown, LayoutList, Plus, Save, Upload, Phone,
  MapPin, Building, BookOpen, HelpCircle, AlertTriangle,
  CheckSquare,
  Square,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface AlumniItem {
  id: number; siswa_id: number
  nama_lengkap: string; nis: string
  foto_url: string | null; jenis_kelamin: string | null
  tahun_lulus: string; nomor_ijazah: string | null
  status: string; nama_instansi: string | null
  bidang: string | null; kota: string | null
  kontak_terkini: string | null; keterangan: string | null
  jurusan: { id: number; nama: string; kode: string } | null
  kelas_terakhir: string | null
}
interface JurusanOpt { id: number; kode: string; nama: string }
interface Summary {
  total: number; bekerja: number; kuliah: number
  wirausaha: number; tidak_diketahui: number
}
interface PerTahun { tahun: string; total: number }
interface Props {
  alumniList:  PaginatedData<AlumniItem>
  jurusanList: JurusanOpt[]
  tahunList:   string[]
  filters:     Record<string, string>
  summary:     Summary
  perTahun:    PerTahun[]
  kelasList: { id: number; nama: string; tingkat: number }[]
}

const statusCfg: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  bekerja:          { label: 'Bekerja',         color: 'text-green-700',  bg: 'bg-green-100',  icon: Briefcase    },
  kuliah:           { label: 'Kuliah',           color: 'text-blue-700',   bg: 'bg-blue-100',   icon: GraduationCap},
  wirausaha:        { label: 'Wirausaha',        color: 'text-amber-700',  bg: 'bg-amber-100',  icon: TrendingUp   },
  tidak_diketahui:  { label: 'Tidak Diketahui',  color: 'text-gray-600',   bg: 'bg-gray-100',   icon: HelpCircle   },
}

// ─── Edit Modal ───────────────────────────────────────────────────────────────
function EditModal({ alumni, onClose }: { alumni: AlumniItem; onClose: () => void }) {
  const [form, setForm] = useState({
    tahun_lulus:    alumni.tahun_lulus,
    nomor_ijazah:   alumni.nomor_ijazah  ?? '',
    status:         alumni.status,
    nama_instansi:  alumni.nama_instansi ?? '',
    bidang:         alumni.bidang        ?? '',
    kota:           alumni.kota          ?? '',
    kontak_terkini: alumni.kontak_terkini?? '',
    keterangan:     alumni.keterangan    ?? '',
  })
  const [processing, setProc] = useState(false)
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))
  const inp = 'w-full h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white'

  function handleSave() {
    setProc(true)
    router.patch(`/superadmin/alumni/${alumni.id}`, form, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  const sc = statusCfg[form.status]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-bold flex-shrink-0"
            style={{ background: alumni.jenis_kelamin === 'P' ? '#db2777' : '#3b82f6' }}>
            {alumni.nama_lengkap.charAt(0)}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{alumni.nama_lengkap}</p>
            <p className="text-xs text-gray-400">{alumni.nis} · {alumni.jurusan?.kode} · Lulus {alumni.tahun_lulus}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

          {/* Status besar */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide mb-2">Status Alumni</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(statusCfg).map(([key, cfg]) => (
                <button key={key} type="button" onClick={() => set('status', key)}
                  className={cn(
                    'flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-left',
                    form.status === key
                      ? `${cfg.bg} border-current ${cfg.color}`
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300'
                  )}>
                  <cfg.icon className="w-4 h-4 flex-shrink-0" />
                  <span className="text-xs font-semibold">{cfg.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tahun Lulus</label>
              <input type="text" value={form.tahun_lulus} onChange={e => set('tahun_lulus', e.target.value)} className={inp} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">No. Ijazah</label>
              <input type="text" value={form.nomor_ijazah} onChange={e => set('nomor_ijazah', e.target.value)} className={inp} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              {form.status === 'kuliah' ? 'Nama Perguruan Tinggi' : form.status === 'bekerja' ? 'Nama Perusahaan' : 'Instansi'}
            </label>
            <input type="text" value={form.nama_instansi} onChange={e => set('nama_instansi', e.target.value)}
              placeholder={form.status === 'kuliah' ? 'Universitas...' : form.status === 'bekerja' ? 'PT. ...' : ''}
              className={inp} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                {form.status === 'kuliah' ? 'Program Studi' : 'Posisi/Bidang'}
              </label>
              <input type="text" value={form.bidang} onChange={e => set('bidang', e.target.value)} className={inp} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Kota</label>
              <input type="text" value={form.kota} onChange={e => set('kota', e.target.value)} className={inp} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Kontak Terkini (No. WA/HP)</label>
            <input type="text" value={form.kontak_terkini} onChange={e => set('kontak_terkini', e.target.value)} className={inp} />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Keterangan</label>
            <textarea value={form.keterangan} onChange={e => set('keterangan', e.target.value)} rows={2}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 resize-none dark:bg-gray-700 dark:text-white" />
          </div>
        </div>

        <div className="px-6 pb-5 pt-3 border-t border-gray-100 dark:border-gray-700 flex gap-3 flex-shrink-0">
          <button onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
            Batal
          </button>
          <button onClick={handleSave} disabled={processing}
            className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
            {processing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Tambah Alumni Modal ──────────────────────────────────────────────────────
function TambahModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    siswa_id: '', siswa_nama: '', tahun_lulus: String(new Date().getFullYear()),
    nomor_ijazah: '', status: 'tidak_diketahui', nama_instansi: '',
    bidang: '', kota: '', kontak_terkini: '', keterangan: '',
  })
  const [siswaOptions, setSiswaOptions] = useState<any[]>([])
  const [processing, setProc] = useState(false)
  const [searching,  setSrch] = useState(false)
  const debounceRef = useRef<any>(null)
  const inp = 'w-full h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white'

  function searchSiswa(q: string) {
    setForm(f => ({ ...f, siswa_nama: q, siswa_id: '' }))
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (!q) { setSiswaOptions([]); return }
    debounceRef.current = setTimeout(async () => {
      setSrch(true)
      try {
        const res = await fetch(`/superadmin/alumni/siswa-lulus?search=${q}`)
        const data = await res.json()
        setSiswaOptions(data)
      } finally { setSrch(false) }
    }, 300)
  }

  function handleSave() {
    if (!form.siswa_id) return
    setProc(true)
    router.post('/superadmin/alumni', form, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden max-h-[90vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Tambah Alumni</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">

          {/* Cari Siswa */}
          <div className="relative">
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Cari Siswa Lulus *</label>
            <input type="text" value={form.siswa_nama} onChange={e => searchSiswa(e.target.value)}
              placeholder="Ketik nama atau NIS..."
              className={inp} />
            {searching && <p className="text-xs text-gray-400 mt-1">Mencari...</p>}
            {siswaOptions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-10 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg mt-1 max-h-40 overflow-y-auto">
                {siswaOptions.map(s => (
                  <button key={s.id} type="button"
                    onClick={() => { setForm(f => ({ ...f, siswa_id: s.id, siswa_nama: s.nama_lengkap })); setSiswaOptions([]) }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 text-left">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{s.nama_lengkap}</p>
                      <p className="text-xs text-gray-400">{s.nis} · {s.jurusan?.nama}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
            {form.siswa_id && (
              <div className="mt-1.5 flex items-center gap-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-1.5">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <p className="text-xs text-green-700 dark:text-green-400">Siswa dipilih ✓</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Tahun Lulus</label>
              <input type="text" value={form.tahun_lulus} onChange={e => setForm(f => ({ ...f, tahun_lulus: e.target.value }))} className={inp} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">No. Ijazah</label>
              <input type="text" value={form.nomor_ijazah} onChange={e => setForm(f => ({ ...f, nomor_ijazah: e.target.value }))} className={inp} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              className={inp + ' bg-white dark:bg-gray-700'}>
              <option value="tidak_diketahui">Tidak Diketahui</option>
              <option value="bekerja">Bekerja</option>
              <option value="kuliah">Kuliah</option>
              <option value="wirausaha">Wirausaha</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Instansi/Kampus</label>
            <input type="text" value={form.nama_instansi} onChange={e => setForm(f => ({ ...f, nama_instansi: e.target.value }))} className={inp} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Bidang/Posisi</label>
              <input type="text" value={form.bidang} onChange={e => setForm(f => ({ ...f, bidang: e.target.value }))} className={inp} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Kota</label>
              <input type="text" value={form.kota} onChange={e => setForm(f => ({ ...f, kota: e.target.value }))} className={inp} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Kontak WA/HP Terkini</label>
            <input type="text" value={form.kontak_terkini} onChange={e => setForm(f => ({ ...f, kontak_terkini: e.target.value }))} className={inp} />
          </div>
        </div>

        <div className="px-6 pb-5 pt-3 border-t border-gray-100 dark:border-gray-700 flex gap-3 flex-shrink-0">
          <button onClick={onClose}
            className="flex-1 h-10 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
            Batal
          </button>
          <button onClick={handleSave} disabled={!form.siswa_id || processing}
            className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
            {processing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Plus className="w-4 h-4" />}
            Tambah Alumni
          </button>
        </div>
      </div>
    </div>
  )
}
// ─── Proses Kelulusan Modal ─────────────────────────────────────────────────
interface SiswaPreview {
  id: number; nis: string; nama_lengkap: string
  jenis_kelamin: string | null; jurusan: string | null
}
interface KelasOpt { id: number; nama: string; tingkat: number }

export function KelulusanModal({ onClose, kelasList }: {
  onClose: () => void
  kelasList: KelasOpt[]
}) {
  const [step,       setStep]       = useState<1 | 2 | 3>(1)
  const [kelasId,    setKelasId]    = useState('')
  const [tahunLulus, setTahunLulus] = useState(String(new Date().getFullYear()))
  const [preview,    setPreview]    = useState<SiswaPreview[]>([])
  const [selected,   setSelected]   = useState<number[]>([])
  const [loading,    setLoading]    = useState(false)
  const [processing, setProc]       = useState(false)
  const [error,      setError]      = useState('')

  const kelasSelected = kelasList.find(k => String(k.id) === kelasId)
  const allChecked    = preview.length > 0 && preview.every(s => selected.includes(s.id))
  const someChecked   = selected.length > 0

  async function loadPreview() {
    if (!kelasId) { setError('Pilih kelas terlebih dahulu.'); return }
    setLoading(true); setError('')
    try {
      const res  = await fetch(`/superadmin/alumni/preview-kelulusan?kelas_id=${kelasId}`)
      const data = await res.json()
      if (data.total === 0) {
        setError('Tidak ada siswa aktif di kelas ini yang belum diluluskan.')
        setPreview([]); setSelected([])
      } else {
        setPreview(data.siswa)
        setSelected(data.siswa.map((s: SiswaPreview) => s.id))
        setStep(2)
      }
    } catch {
      setError('Gagal memuat data. Coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  function toggleAll() {
    setSelected(allChecked ? [] : preview.map(s => s.id))
  }
  function toggleOne(id: number) {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  function handleProses() {
    if (selected.length === 0) return
    setProc(true)
    router.post('/superadmin/alumni/proses-kelulusan', {
      kelas_id:    kelasId,
      tahun_lulus: tahunLulus,
      siswa_ids:   selected,
    }, {
      onSuccess: () => { setProc(false); onClose() },
      onFinish:  () => setProc(false),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* Progress bar */}
        <div className="h-1 bg-gray-100 dark:bg-gray-700 flex-shrink-0">
          <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
            style={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }} />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Proses Kelulusan</h2>
              <p className="text-xs text-gray-400">
                {step === 1 ? 'Pilih kelas & tahun lulus' : step === 2 ? `Preview siswa — ${selected.length} dipilih` : 'Konfirmasi'}
              </p>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-1.5 mr-8">
            {[1,2,3].map(s => (
              <div key={s} className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                step === s ? 'bg-blue-600 text-white' :
                step > s  ? 'bg-green-500 text-white' :
                             'bg-gray-100 dark:bg-gray-700 text-gray-400'
              )}>
                {step > s ? '✓' : s}
              </div>
            ))}
          </div>

          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 absolute right-4 top-4">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">

          {/* ── Step 1: Pilih Kelas ── */}
          {step === 1 && (
            <div className="px-6 py-5 space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4">
                <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                  Fitur ini akan mengubah status siswa aktif di kelas yang dipilih menjadi <strong>"lulus"</strong> dan secara otomatis mendaftarkan mereka sebagai alumni.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Kelas yang Akan Diluluskan <span className="text-red-500">*</span>
                </label>
                <select value={kelasId} onChange={e => { setKelasId(e.target.value); setError('') }}
                  className="w-full h-10 px-3 rounded-xl border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700 dark:text-white">
                  <option value="">-- Pilih Kelas --</option>
                  {/* Filter hanya kelas XII / tingkat 12 */}
                  {kelasList
                    .filter(k => k.tingkat === 12)
                    .map(k => <option key={k.id} value={k.id}>{k.nama}</option>)
                  }
                  {/* Kalau tidak ada kelas XII, tampilkan semua */}
                  {kelasList.filter(k => k.tingkat === 12).length === 0 &&
                    kelasList.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)
                  }
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Tahun Lulus <span className="text-red-500">*</span>
                </label>
                <input type="text" value={tahunLulus}
                  onChange={e => setTahunLulus(e.target.value)}
                  placeholder="2024"
                  className="w-full h-10 px-3 rounded-xl border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3">
                  <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
                </div>
              )}
            </div>
          )}

          {/* ── Step 2: Preview Siswa ── */}
          {step === 2 && (
            <div className="flex flex-col">
              {/* Select all bar */}
              <div className="flex items-center justify-between px-6 py-3 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <button onClick={toggleAll}
                    className="text-gray-400 hover:text-blue-600 transition-colors">
                    {allChecked
                      ? <CheckSquare className="w-4 h-4 text-blue-600" />
                      : someChecked
                        ? <div className="w-4 h-4 rounded border-2 border-blue-500 bg-blue-100 flex items-center justify-center">
                            <div className="w-2 h-0.5 bg-blue-600 rounded" />
                          </div>
                        : <Square className="w-4 h-4" />
                    }
                  </button>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    {selected.length} dari {preview.length} siswa dipilih
                  </span>
                </div>
                <span className="text-xs text-gray-400">Kelas {kelasSelected?.nama} · Lulus {tahunLulus}</span>
              </div>

              {/* List siswa */}
              <div className="divide-y divide-gray-50 dark:divide-gray-700/50 max-h-72 overflow-y-auto">
                {preview.map(s => (
                  <div key={s.id}
                    onClick={() => toggleOne(s.id)}
                    className={cn(
                      'flex items-center gap-3 px-6 py-3 cursor-pointer transition-colors',
                      selected.includes(s.id)
                        ? 'bg-blue-50/50 dark:bg-blue-900/10'
                        : 'hover:bg-gray-50 dark:hover:bg-white/[0.03]'
                    )}>
                    <button className="text-gray-400 hover:text-blue-600 flex-shrink-0">
                      {selected.includes(s.id)
                        ? <CheckSquare className="w-4 h-4 text-blue-600" />
                        : <Square className="w-4 h-4" />
                      }
                    </button>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                      style={{ background: s.jenis_kelamin === 'P' ? '#db2777' : '#3b82f6' }}>
                      {s.nama_lengkap.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{s.nama_lengkap}</p>
                      <p className="text-xs text-gray-400">NIS: {s.nis} · {s.jurusan ?? '—'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Step 3: Konfirmasi ── */}
          {step === 3 && (
            <div className="px-6 py-5 space-y-4">
              {/* Summary box */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-100 dark:border-blue-800 rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                    <GraduationCap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">Ringkasan Kelulusan</p>
                    <p className="text-xs text-blue-600 dark:text-blue-300">Siap diproses</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Kelas',       value: kelasSelected?.nama ?? '—' },
                    { label: 'Tahun Lulus', value: tahunLulus               },
                    { label: 'Jumlah Siswa',value: `${selected.length} siswa` },
                    { label: 'Status Baru', value: 'Lulus + Alumni'          },
                  ].map(i => (
                    <div key={i.label} className="bg-white/60 dark:bg-white/10 rounded-xl p-3">
                      <p className="text-[10px] text-blue-600 dark:text-blue-300 font-medium uppercase tracking-wide">{i.label}</p>
                      <p className="text-sm font-bold text-blue-900 dark:text-blue-100 mt-0.5">{i.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warning */}
              <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-3">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-700 dark:text-amber-400 space-y-1">
                  <p className="font-semibold">Perhatian!</p>
                  <p>Status {selected.length} siswa akan diubah menjadi <strong>"lulus"</strong> dan tidak bisa dikembalikan ke aktif secara otomatis.</p>
                  <p>Pastikan data sudah benar sebelum melanjutkan.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 pb-5 pt-3 border-t border-gray-100 dark:border-gray-700 flex-shrink-0 flex gap-3">
          {step > 1 && (
            <button onClick={() => setStep(s => (s - 1) as 1 | 2 | 3)}
              className="h-10 px-4 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              ← Kembali
            </button>
          )}
          <button onClick={onClose}
            className={cn(
              'h-10 px-4 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700',
              step > 1 && 'hidden'
            )}>
            Batal
          </button>

          {step === 1 && (
            <button onClick={loadPreview} disabled={!kelasId || loading}
              className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Lihat Preview →
            </button>
          )}

          {step === 2 && (
            <button onClick={() => setStep(3)} disabled={selected.length === 0}
              className="flex-1 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
              Lanjut Konfirmasi → <span className="bg-white/20 px-1.5 py-0.5 rounded-md text-xs">{selected.length}</span>
            </button>
          )}

          {step === 3 && (
            <button onClick={handleProses} disabled={processing}
              className="flex-1 h-10 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Memproses...</>
                : <><GraduationCap className="w-4 h-4" /> Proses Kelulusan</>
              }
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AlumniIndex({ alumniList, jurusanList, tahunList, filters, summary, perTahun, kelasList }: Props) {
  const [search,     setSearch]     = useState(filters.search      ?? '')
  const [tahun,      setTahun]      = useState(filters.tahun_lulus  ?? '')
  const [jurusanId,  setJurusanId]  = useState(filters.jurusan_id   ?? '')
  const [status,     setStatus]     = useState(filters.status       ?? '')
  const [perPage,    setPerPage]    = useState(Number(filters.per_page ?? 15))
  const [editAlumni, setEdit]       = useState<AlumniItem | null>(null)
  const [showTambah, setTambah]     = useState(false)
  const [showExport, setExport]     = useState(false)
  const [deleteId,   setDel]        = useState<number | null>(null)
  const [importing,  setImporting]  = useState(false)
  const [showImportForm, setShowImportForm] = useState(false)
  const [importTahun, setImportTahun] = useState(String(new Date().getFullYear()))
  const [showKelulusan, setKelulusan] = useState(false)
  const debounceRef = useRef<any>(null)

  function navigate(extra: Record<string, any> = {}) {
    router.get('/superadmin/alumni', {
      search:      search     || undefined,
      tahun_lulus: tahun      || undefined,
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

  function handleImport() {
    setImporting(true)
    router.post('/superadmin/alumni/import', { tahun_lulus: importTahun }, {
      onSuccess: () => { setImporting(false); setShowImportForm(false) },
      onFinish:  () => setImporting(false),
    })
  }

  function buildExportUrl(format: string) {
    const p = new URLSearchParams()
    if (tahun)     p.set('tahun_lulus', tahun)
    if (jurusanId) p.set('jurusan_id', jurusanId)
    if (status)    p.set('status', status)
    return `/superadmin/alumni/export-${format}?${p.toString()}`
  }

  // Hitung max untuk bar chart
  const maxTotal = Math.max(...perTahun.map(p => p.total), 1)

  return (
    <AppLayout title="Data Alumni">
      <Head title="Data Alumni" />

      <PageHeader
        title="Data Alumni"
        description="Kelola data alumni dan tracer study"
        actions={
          <div className="flex items-center gap-2">
            <button onClick={() => setKelulusan(true)}
            className="flex items-center gap-2 h-9 px-3 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium">
            <GraduationCap className="w-4 h-4" /> Proses Kelulusan
            </button>
            {/* Import dari siswa lulus */}
            <div className="relative">
              <button onClick={() => setShowImportForm(v => !v)}
                className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                <Upload className="w-4 h-4" /> Import Siswa Lulus
              </button>
              {showImportForm && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowImportForm(false)} />
                  <div className="absolute right-0 top-10 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg p-4 w-64">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Import dari Siswa Lulus</p>
                    <p className="text-xs text-gray-500 mb-3">Semua siswa dengan status "lulus" yang belum terdaftar sebagai alumni akan diimport.</p>
                    <div className="mb-3">
                      <label className="block text-xs text-gray-500 mb-1">Tahun Lulus</label>
                      <input type="text" value={importTahun} onChange={e => setImportTahun(e.target.value)}
                        className="w-full h-8 px-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm dark:bg-gray-700 dark:text-white" />
                    </div>
                    <button onClick={handleImport} disabled={importing}
                      className="w-full h-8 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-60 flex items-center justify-center gap-2">
                      {importing ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      Import Sekarang
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Tambah Manual */}
            <button onClick={() => setTambah(true)}
              className="flex items-center gap-2 h-9 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
              <Plus className="w-4 h-4" /> Tambah
            </button>

            {/* Export */}
            <div className="relative">
              <button onClick={() => setExport(v => !v)}
                className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                <Download className="w-4 h-4" />
              </button>
              {showExport && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setExport(false)} />
                  <div className="absolute right-0 top-10 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 w-44">
                    <a href={buildExportUrl('excel')} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <FileSpreadsheet className="w-4 h-4 text-green-600" /> Excel (CSV)
                    </a>
                    <a href={buildExportUrl('pdf')} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <FileText className="w-4 h-4 text-red-600" /> PDF
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total Alumni',     value: summary.total,           color: 'bg-gray-100 text-gray-600',     icon: Users        },
          { label: 'Bekerja',          value: summary.bekerja,         color: 'bg-green-100 text-green-700',   icon: Briefcase    },
          { label: 'Kuliah',           value: summary.kuliah,          color: 'bg-blue-100 text-blue-700',     icon: GraduationCap},
          { label: 'Wirausaha',        value: summary.wirausaha,       color: 'bg-amber-100 text-amber-700',   icon: TrendingUp   },
          { label: 'Tdk Diketahui',    value: summary.tidak_diketahui, color: 'bg-gray-100 text-gray-500',     icon: HelpCircle   },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', s.color)}>
              <s.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white leading-none">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Chart per Angkatan */}
      {perTahun.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Alumni per Angkatan</h3>
          <div className="flex items-end gap-3">
            {perTahun.map(p => (
              <div key={p.tahun} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{p.total}</span>
                <div className="w-full rounded-t-lg bg-blue-500 transition-all"
                  style={{ height: `${Math.max((p.total / maxTotal) * 80, 8)}px` }} />
                <span className="text-[10px] text-gray-500">{p.tahun}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50">

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 p-4 border-b border-gray-100 dark:border-gray-700/50">
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => handleSearch(e.target.value)}
              placeholder="Cari nama, NIS, instansi..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
          </div>

          <select value={tahun} onChange={e => { setTahun(e.target.value); navigate({ tahun_lulus: e.target.value || undefined }) }}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm bg-white dark:bg-gray-700 dark:text-white outline-none focus:border-blue-500">
            <option value="">Semua Angkatan</option>
            {tahunList.map(t => <option key={t} value={t}>Angkatan {t}</option>)}
          </select>

          <select value={jurusanId} onChange={e => { setJurusanId(e.target.value); navigate({ jurusan_id: e.target.value || undefined }) }}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm bg-white dark:bg-gray-700 dark:text-white outline-none focus:border-blue-500">
            <option value="">Semua Jurusan</option>
            {jurusanList.map(j => <option key={j.id} value={j.id}>{j.kode}</option>)}
          </select>

          <select value={status} onChange={e => { setStatus(e.target.value); navigate({ status: e.target.value || undefined }) }}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm bg-white dark:bg-gray-700 dark:text-white outline-none focus:border-blue-500">
            <option value="">Semua Status</option>
            <option value="bekerja">Bekerja</option>
            <option value="kuliah">Kuliah</option>
            <option value="wirausaha">Wirausaha</option>
            <option value="tidak_diketahui">Tidak Diketahui</option>
          </select>

          <div className="flex items-center gap-1.5 border border-gray-300 dark:border-gray-600 rounded-lg px-2 h-9 bg-white dark:bg-gray-700">
            <LayoutList className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <select value={perPage} onChange={e => { setPerPage(Number(e.target.value)); navigate({ per_page: Number(e.target.value) }) }}
              className="text-sm outline-none bg-transparent text-gray-700 dark:text-gray-200">
              {[15,25,50,100].map(n => <option key={n} value={n}>{n}/hal</option>)}
            </select>
          </div>

          {(search || tahun || jurusanId || status) && (
            <button onClick={() => { setSearch(''); setTahun(''); setJurusanId(''); setStatus(''); router.get('/superadmin/alumni', {}, { preserveState: true, replace: true }) }}
              className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* Table body */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-white/[0.02]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-10">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Nama Alumni</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Jurusan</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Lulus</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Instansi / Bidang</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Kontak</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
              {alumniList.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <GraduationCap className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada data alumni.</p>
                    <p className="text-gray-400 text-xs mt-1">Klik "Import Siswa Lulus" untuk mulai.</p>
                  </td>
                </tr>
              ) : alumniList.data.map((a, idx) => {
                const sc = statusCfg[a.status] ?? statusCfg.tidak_diketahui
                return (
                  <tr key={a.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-400">
                      {(alumniList.meta.current_page - 1) * alumniList.meta.per_page + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                          style={{ background: a.jenis_kelamin === 'P' ? '#db2777' : '#3b82f6' }}>
                          {a.nama_lengkap?.charAt(0) ?? '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{a.nama_lengkap}</p>
                          <p className="text-xs text-gray-400">NIS: {a.nis}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{a.jurusan?.kode ?? '—'}</p>
                      <p className="text-[10px] text-gray-400">{a.jurusan?.nama}</p>
                    </td>
                    <td className="px-4 py-3 text-center hidden sm:table-cell">
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{a.tahun_lulus}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', sc.bg, sc.color)}>
                        <sc.icon className="w-3 h-3" />
                        <span className="hidden sm:inline">{sc.label}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {a.nama_instansi ? (
                        <div>
                          <p className="text-xs font-medium text-gray-800 dark:text-gray-200 flex items-center gap-1">
                            <Building className="w-3 h-3 text-gray-400" /> {a.nama_instansi}
                          </p>
                          {a.bidang && <p className="text-[10px] text-gray-400 mt-0.5">{a.bidang}</p>}
                          {a.kota && <p className="text-[10px] text-gray-400 flex items-center gap-1"><MapPin className="w-2.5 h-2.5" />{a.kota}</p>}
                        </div>
                      ) : <span className="text-xs text-gray-400 italic">—</span>}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      {a.kontak_terkini ? (
                        <span className="flex items-center gap-1 text-xs text-gray-700 dark:text-gray-300">
                          <Phone className="w-3 h-3 text-green-500" /> {a.kontak_terkini}
                        </span>
                      ) : <span className="text-xs text-gray-400 italic">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => setEdit(a)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDel(a.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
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
            <span className="font-medium text-gray-700 dark:text-gray-300">{alumniList.meta.from}–{alumniList.meta.to}</span> dari{' '}
            <span className="font-medium text-gray-700 dark:text-gray-300">{alumniList.meta.total}</span> alumni
          </p>
          {alumniList.meta.last_page > 1 && (
            <div className="flex items-center gap-1">
              {alumniList.links.prev && (
                <button onClick={() => router.get(alumniList.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">← Prev</button>
              )}
              <span className="px-3 text-xs text-gray-500">{alumniList.meta.current_page} / {alumniList.meta.last_page}</span>
              {alumniList.links.next && (
                <button onClick={() => router.get(alumniList.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">Next →</button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDel(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Hapus dari Alumni?</h3>
            <p className="text-sm text-gray-500 mb-6">Data siswa tidak ikut terhapus, hanya record alumni.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/alumni/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      {editAlumni && <EditModal alumni={editAlumni} onClose={() => setEdit(null)} />}
      {showTambah && <TambahModal onClose={() => setTambah(false)} />}
      {setKelulusan && (
  <KelulusanModal
    onClose={() => setKelulusan(false)}
    kelasList={kelasList}
  />
)}
    </AppLayout>
  )
}