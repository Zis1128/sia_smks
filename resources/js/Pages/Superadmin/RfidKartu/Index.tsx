import { Head, router } from '@inertiajs/react'
import { useState, useEffect, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Radio, Wifi, WifiOff, Loader2 } from 'lucide-react'
import axios from 'axios'
import {
  Plus, Search, Pencil, Trash2, X,
  ScanLine, Users, AlertTriangle, Filter,
  ShieldAlert, CreditCard, UserCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface UserOption { id: number; name: string }
interface KartuItem {
  id: number; uid: string
  user_type: 'siswa' | 'guru'
  user_type_label: string
  user_id: number
  user: { id: number; name: string; email: string }
  issued_at: string; expired_at: string | null
  status: 'aktif' | 'nonaktif' | 'hilang' | 'rusak'
  status_color: string; keterangan: string | null
}
interface Summary {
  total: number; aktif: number; nonaktif: number
  hilang: number; siswa: number; guru: number
}
interface Props {
  kartu: PaginatedData<KartuItem>
  siswaList: UserOption[]
  guruList: UserOption[]
  filters: Record<string, string>
  summary: Summary
  devices:   { id: number; label: string; sn: string }[]
}

const statusConfig = {
  aktif:    { label: 'Aktif',    color: 'bg-green-100 text-green-700' },
  nonaktif: { label: 'Nonaktif', color: 'bg-gray-100 text-gray-500' },
  hilang:   { label: 'Hilang',   color: 'bg-red-100 text-red-700' },
  rusak:    { label: 'Rusak',    color: 'bg-amber-100 text-amber-700' },
}

// ─── Modal Form ───────────────────────────────────────────────────────────────
function KartuModal({ open, onClose, data, siswaList, guruList,devices }: {
  open: boolean; onClose: () => void; data?: KartuItem | null
  siswaList: UserOption[]; guruList: UserOption[]
  devices: { id: number; label: string; sn: string }[]
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    uid:         data?.uid ?? '',
    user_type:   data?.user_type ?? 'siswa',
    user_id:     data?.user_id?.toString() ?? '',
    issued_at:   data?.issued_at ?? new Date().toISOString().split('T')[0],
    expired_at:  data?.expired_at ?? '',
    status:      data?.status ?? 'aktif',
    keterangan:  data?.keterangan ?? '',
  })
 

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

   // State tambahan di dalam KartuModal
const [scanState,        setScanState]        = useState<'idle'|'scanning'|'found'>('idle')
const [selectedDeviceSn, setSelectedDeviceSn] = useState(devices[0]?.sn ?? '')
const pollRef  = useRef<ReturnType<typeof setInterval>|null>(null)
const sinceRef = useRef('')

function startScan() {
  setScanState('scanning')
  sinceRef.current = new Date().toISOString()
  pollRef.current = setInterval(async () => {
    try {
      const res = await axios.post('/superadmin/rfid/poll-device', {
        device_sn: selectedDeviceSn,
        since:     sinceRef.current,
      })
      if (res.data.found) {
        stopScan()
        set('uid', res.data.uid)
        setScanState('found')
      }
    } catch { stopScan() }
  }, 2000)
}

function stopScan() {
  if (pollRef.current) clearInterval(pollRef.current)
  pollRef.current = null
  setScanState('idle')
}

// Cleanup saat modal tutup
useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current) }, [])

  const userOptions = form.user_type === 'siswa' ? siswaList : guruList

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const url    = isEdit ? `/superadmin/rfid/${data!.id}` : '/superadmin/rfid'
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
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <ScanLine className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">
              {isEdit ? 'Edit Kartu RFID' : 'Daftarkan Kartu RFID'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* UID */}
          {/* UID */}
<div>
  <label className="block text-sm font-medium text-gray-700 mb-1.5">
    UID Kartu RFID <span className="text-red-500">*</span>
  </label>
  <div className="flex gap-2">
    <div className="relative flex-1">
      <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input
        type="text" value={form.uid}
        onChange={e => set('uid', e.target.value.toUpperCase())}
        placeholder="Ketik manual atau klik Scan..."
        className={cn(
          'w-full h-10 pl-9 pr-3 rounded-lg border text-sm outline-none font-mono uppercase',
          errors.uid ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
        )}
      />
    </div>
    {devices.length > 0 && (
      <button type="button"
        onClick={scanState === 'scanning' ? stopScan : startScan}
        className={cn(
          'h-10 px-3 rounded-lg border text-sm font-medium transition-colors flex items-center gap-1.5 flex-shrink-0',
          scanState === 'scanning'
            ? 'border-red-400 bg-red-50 text-red-600 hover:bg-red-100'
            : scanState === 'found'
            ? 'border-green-400 bg-green-50 text-green-600'
            : 'border-blue-400 bg-blue-50 text-blue-600 hover:bg-blue-100'
        )}>
        {scanState === 'scanning'
          ? <><span className="w-3.5 h-3.5 rounded-full border-2 border-red-500 border-t-transparent animate-spin" /> Stop</>
          : scanState === 'found'
          ? <>✓ Found</>
          : <><Radio className="w-3.5 h-3.5" /> Scan</>
        }
      </button>
    )}
  </div>

  {/* Device selector */}
  {devices.length > 0 && (
    <div className="flex items-center gap-2 mt-2">
      <Wifi className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      <select value={selectedDeviceSn}
        onChange={e => setSelectedDeviceSn(e.target.value)}
        className="flex-1 h-8 px-2 rounded-lg border border-gray-300 text-xs outline-none focus:border-blue-500 bg-white">
        {devices.map(d => (
          <option key={d.id} value={d.sn}>{d.label}</option>
        ))}
      </select>
      {scanState === 'scanning' && (
        <span className="text-xs text-blue-600 animate-pulse">Tap kartu...</span>
      )}
      {scanState === 'found' && (
        <span className="text-xs text-green-600 font-medium">UID terdeteksi!</span>
      )}
    </div>
  )}

  {errors.uid && <p className="mt-1 text-xs text-red-600">{errors.uid}</p>}
  <p className="mt-1 text-xs text-gray-400">
    Ketik UID manual atau klik Scan lalu tap kartu ke device Fingerspot
  </p>
</div>

          {/* Tipe User */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Untuk <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['siswa', 'guru'] as const).map(t => (
                <button key={t} type="button"
                  onClick={() => { set('user_type', t); set('user_id', '') }}
                  className={cn(
                    'h-10 rounded-lg border text-sm font-medium transition-all capitalize',
                    form.user_type === t
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                  )}>
                  {t === 'siswa' ? '🎓 Siswa' : '👤 Guru / Staff'}
                </button>
              ))}
            </div>
          </div>

          {/* Pilih User */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {form.user_type === 'siswa' ? 'Siswa' : 'Guru / Staff'} <span className="text-red-500">*</span>
            </label>
            <select value={form.user_id}
              onChange={e => set('user_id', e.target.value)}
              className={cn(
                'w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                errors.user_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500'
              )}>
              <option value="">-- Pilih {form.user_type === 'siswa' ? 'Siswa' : 'Guru'} --</option>
              {userOptions.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            {errors.user_id && <p className="mt-1 text-xs text-red-600">{errors.user_id}</p>}
            {userOptions.length === 0 && (
              <p className="mt-1 text-xs text-amber-600">
                Semua {form.user_type === 'siswa' ? 'siswa' : 'guru'} sudah memiliki kartu aktif.
              </p>
            )}
          </div>

          {/* Tanggal */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Tanggal Terbit <span className="text-red-500">*</span>
              </label>
              <input type="date" value={form.issued_at}
                onChange={e => set('issued_at', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              {errors.issued_at && <p className="mt-1 text-xs text-red-600">{errors.issued_at}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Kadaluarsa
                <span className="text-xs text-gray-400 font-normal ml-1">(opsional)</span>
              </label>
              <input type="date" value={form.expired_at}
                onChange={e => set('expired_at', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="grid grid-cols-2 gap-2">
              {(['aktif', 'nonaktif', 'hilang', 'rusak'] as const).map(s => (
                <button key={s} type="button"
                  onClick={() => set('status', s)}
                  className={cn(
                    'h-9 rounded-lg border text-xs font-medium transition-all capitalize',
                    form.status === s
                      ? cn('border-transparent', statusConfig[s].color)
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  )}>
                  {statusConfig[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Keterangan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Keterangan</label>
            <input type="text" value={form.keterangan}
              onChange={e => set('keterangan', e.target.value)}
              placeholder="Catatan tambahan..."
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">
              Batal
            </button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {isEdit ? 'Simpan' : 'Daftarkan Kartu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function RfidKartuIndex({ kartu, siswaList, guruList, filters, summary, devices }: Props) {
  const [search,      setSearch]    = useState(filters.search ?? '')
  const [filterType,  setFilterType]= useState(filters.user_type ?? '')
  const [filterStatus,setFilterSt]  = useState(filters.status ?? '')
  const [modalOpen,   setModal]     = useState(false)
  const [editData,    setEdit]      = useState<KartuItem | null>(null)
  const [deleteId,    setDel]       = useState<number | null>(null)
  

  function applyFilter() {
    router.get('/superadmin/rfid', {
      search:     search || undefined,
      user_type:  filterType || undefined,
      status:     filterStatus || undefined,
    }, { preserveState: true, replace: true })
  }

  return (
    <AppLayout title="Kartu RFID">
      <Head title="Kartu RFID" />

      <PageHeader
        title="Manajemen Kartu RFID"
        description="Daftarkan dan kelola kartu RFID untuk absensi"
        actions={
          <button onClick={() => { setEdit(null); setModal(true) }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Daftarkan Kartu
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Total Kartu',  value: summary.total,    color: 'text-gray-600 bg-gray-100',   icon: CreditCard },
          { label: 'Aktif',        value: summary.aktif,    color: 'text-green-600 bg-green-50',  icon: ScanLine },
          { label: 'Nonaktif',     value: summary.nonaktif, color: 'text-gray-500 bg-gray-50',    icon: ScanLine },
          { label: 'Hilang',       value: summary.hilang,   color: 'text-red-600 bg-red-50',      icon: AlertTriangle },
          { label: 'Kartu Siswa',  value: summary.siswa,    color: 'text-blue-600 bg-blue-50',    icon: Users },
          { label: 'Kartu Guru',   value: summary.guru,     color: 'text-violet-600 bg-violet-50',icon: UserCheck },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-2.5">
            <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', s.color)}>
              <s.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">{s.value}</p>
              <p className="text-[10px] text-gray-500 leading-tight">{s.label}</p>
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
              placeholder="Cari UID atau nama..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Tipe</option>
            <option value="siswa">Siswa</option>
            <option value="guru">Guru / Staff</option>
          </select>
          <select value={filterStatus} onChange={e => setFilterSt(e.target.value)}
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
          {(filters.search || filters.user_type || filters.status) && (
            <button onClick={() => {
              setSearch(''); setFilterType(''); setFilterSt('')
              router.get('/superadmin/rfid', {}, { preserveState: true })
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
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">UID Kartu</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Pemilik</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Tipe</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Terbit</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Kadaluarsa</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {kartu.data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <ScanLine className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm">Belum ada kartu RFID terdaftar.</p>
                    <button onClick={() => setModal(true)}
                      className="mt-2 text-sm text-blue-600 hover:underline">
                      Daftarkan sekarang
                    </button>
                  </td>
                </tr>
              ) : (
                kartu.data.map((item, idx) => {
                  const scfg = statusConfig[item.status]
                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {(kartu.meta.current_page - 1) * kartu.meta.per_page + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                            item.status === 'aktif' ? 'bg-green-50' :
                            item.status === 'hilang' ? 'bg-red-50' : 'bg-gray-50'
                          )}>
                            <ScanLine className={cn(
                              'w-4 h-4',
                              item.status === 'aktif' ? 'text-green-600' :
                              item.status === 'hilang' ? 'text-red-500' : 'text-gray-400'
                            )} />
                          </div>
                          <span className="font-mono text-sm font-medium text-gray-900 tracking-wider">
                            {item.uid}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-gray-900">{item.user?.name}</p>
                        <p className="text-xs text-gray-400">{item.user?.email}</p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={cn(
                          'text-xs font-medium px-2.5 py-1 rounded-full',
                          item.user_type === 'siswa'
                            ? 'bg-cyan-100 text-cyan-700'
                            : 'bg-violet-100 text-violet-700'
                        )}>
                          {item.user_type_label}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-sm text-gray-600">
                        {new Date(item.issued_at).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-sm text-gray-600">
                        {item.expired_at
                          ? new Date(item.expired_at).toLocaleDateString('id-ID', { day:'2-digit', month:'short', year:'numeric' })
                          : <span className="text-gray-400 italic text-xs">Tidak ada</span>
                        }
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                          {scfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {item.status === 'aktif' && (
                            <button
                              onClick={() => {
                                if (confirm('Laporkan kartu ini sebagai hilang?')) {
                                  router.patch(`/superadmin/rfid/${item.id}/hilang`, {}, { preserveScroll: true })
                                }
                              }}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                              title="Laporkan Hilang">
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => { setEdit(item); setModal(true) }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDel(item.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Hapus">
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
        {kartu.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {kartu.meta.from}–{kartu.meta.to} dari {kartu.meta.total} kartu
            </p>
            <div className="flex gap-1">
              {kartu.links.prev && (
                <button onClick={() => router.get(kartu.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {kartu.links.next && (
                <button onClick={() => router.get(kartu.links.next!)}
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
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Kartu RFID?</h3>
            <p className="text-sm text-gray-500 mb-6">
              UID kartu akan dihapus dari profil pemilik. Kartu tidak bisa digunakan untuk absensi.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/rfid/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <KartuModal
        open={modalOpen}
        key={editData?.id ?? 'new'}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
        siswaList={siswaList}
        guruList={guruList}
        devices={devices}
      />
    </AppLayout>
  )
}
