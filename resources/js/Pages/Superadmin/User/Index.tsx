import { Head, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Search, Pencil, Trash2, X,
  UserCheck, UserX, School, Users, GraduationCap,
  BookOpen, Heart, Wallet2, CheckSquare, Square,
  AlertTriangle, ChevronDown, LayoutList,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface Role       { id: number; name: string }
interface KelasOpt   { id: number; nama: string; jurusan: string }
interface JurusanOpt { id: number; kode: string; nama: string }
interface UserItem {
  id: number; name: string; email: string; phone: string | null
  is_active: boolean
  roles: { name: string }[]
  siswa: {
    id: number; nis: string; nisn?: string; nama_lengkap: string
    kelas_id?: number; jenis_kelamin?: string; tanggal_lahir?: string
    tempat_lahir?: string; alamat?: string; no_hp?: string; no_hp_ortu?: string
    kelas: { nama: string } | null
  } | null
  guru: { id: number; nip: string | null; jabatan: string | null; jenis_kelamin?: string } | null
}
interface Summary {
  total: number; aktif: number; nonaktif: number
  superadmin: number; guru: number; siswa: number
  orang_tua: number; bendahara: number; wali_kelas: number; waka_kurikulum: number
}
interface Props {
  users: PaginatedData<UserItem>; roles: Role[]
  kelas: KelasOpt[]; jurusan: JurusanOpt[]
  filters: Record<string, string>; summary: Summary
}

const roleColor: Record<string, string> = {
  superadmin:     'bg-red-100 text-red-700',
  guru:           'bg-blue-100 text-blue-700',
  wali_kelas:     'bg-cyan-100 text-cyan-700',
  waka_kurikulum: 'bg-amber-100 text-amber-700',
  bendahara:      'bg-green-100 text-green-700',
  siswa:          'bg-violet-100 text-violet-700',
  orang_tua:      'bg-pink-100 text-pink-700',
}
const avatarColor: Record<string, string> = {
  siswa: '#8b5cf6', guru: '#3b82f6', wali_kelas: '#0891b2',
  waka_kurikulum: '#d97706', bendahara: '#16a34a', orang_tua: '#db2777',
}

// ─── UserModal ────────────────────────────────────────────────────────────────
function UserModal({ open, onClose, data, roles, kelas }: {
  open: boolean; onClose: () => void; data?: UserItem | null
  roles: Role[]; kelas: KelasOpt[]
}) {
  const isEdit      = !!data
  const defaultRole = data?.roles?.[0]?.name ?? 'siswa'
  const [form, setForm] = useState({
    name: data?.name ?? '', email: data?.email ?? '', password: '',
    phone: data?.phone ?? '', role: defaultRole,
    roles: data?.roles?.map(r => r.name) ?? [] as string[],
    is_active: data?.is_active ?? true,
    nis: data?.siswa?.nis ?? '', nisn: (data?.siswa as any)?.nisn ?? '',
    kelas_id: String((data?.siswa as any)?.kelas_id ?? ''),
    jenis_kelamin: (data?.siswa as any)?.jenis_kelamin ?? '',
    tanggal_lahir: (data?.siswa as any)?.tanggal_lahir ?? '',
    tempat_lahir:  (data?.siswa as any)?.tempat_lahir ?? '',
    alamat:        (data?.siswa as any)?.alamat ?? '',
    no_hp_siswa:   (data?.siswa as any)?.no_hp ?? '',
    no_hp_ortu:    (data?.siswa as any)?.no_hp_ortu ?? '',
    nama_ortu: '', hubungan_ortu: 'Ayah', email_ortu: '',
    nip: data?.guru?.nip ?? '', jabatan: data?.guru?.jabatan ?? '',
  })
  const [errors,     setErrors] = useState<Record<string, string>>({})
  const [processing, setProc]   = useState(false)
  const [tab,        setTab]    = useState<'akun'|'profil'|'ortu'>('akun')

  const set     = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))
  const isSiswa = form.role === 'siswa'
  const isGuru  = ['guru','wali_kelas','waka_kurikulum','bendahara'].includes(form.role)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setProc(true)
    const url    = isEdit ? `/superadmin/users/${data!.id}` : '/superadmin/users'
    const method = isEdit ? 'patch' : 'post'
    router[method](url, form, {
      onError:   err => { setErrors(err); setProc(false) },
      onSuccess: () => { setProc(false); onClose() },
    })
  }

  if (!open) return null
  const tabs = [
    { key: 'akun', label: 'Akun' },
    ...(isSiswa || isGuru ? [{ key: 'profil', label: isSiswa ? 'Data Siswa' : 'Data Guru' }] : []),
    ...(!isEdit && isSiswa ? [{ key: 'ortu', label: 'Orang Tua' }] : []),
  ] as { key: typeof tab; label: string }[]

  const inp = (err?: string) => cn(
    'w-full h-10 px-3 rounded-lg border text-sm outline-none',
    err ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white'
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex-shrink-0">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit User' : 'Tambah User Baru'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        {tabs.length > 1 && (
          <div className="flex border-b border-gray-100 dark:border-gray-700 px-6 flex-shrink-0">
            {tabs.map(t => (
              <button key={t.key} type="button" onClick={() => setTab(t.key)}
                className={cn('px-4 py-2.5 text-xs font-medium border-b-2 transition-colors',
                  tab === t.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                )}>{t.label}</button>
            ))}
          </div>
        )}
        <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
          <div className="px-6 py-5 space-y-4">
            {tab === 'akun' && <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Nama Lengkap *</label>
                <input type="text" value={form.name} onChange={e => set('name', e.target.value)} className={inp(errors.name)} />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email *</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inp(errors.email)} />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Password {isEdit ? <span className="text-xs text-gray-400 font-normal">(kosong = tidak diubah)</span> : '*'}
                </label>
                <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                  placeholder={isEdit ? 'Isi untuk mengubah' : 'Min. 8 karakter'} className={inp(errors.password)} />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">No. HP</label>
                  <input type="text" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="08xx" className={inp()} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Role *</label>
                  {isEdit ? (
                    <div className="flex flex-wrap gap-2">
                      {roles.filter(r => r.name !== 'superadmin').map(r => {
                        const checked = form.roles.includes(r.name)
                        return (
                          <label key={r.id} className={cn(
                            'flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer text-sm transition-colors',
                            checked ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                          )}>
                            <input type="checkbox" className="accent-blue-600" checked={checked}
                              onChange={e => {
                                const next = e.target.checked ? [...form.roles, r.name] : form.roles.filter(x => x !== r.name)
                                setForm(f => ({ ...f, roles: next }))
                              }} />
                            {r.name}
                          </label>
                        )
                      })}
                    </div>
                  ) : (
                    <select value={form.role} onChange={e => { set('role', e.target.value); setTab('akun') }}
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700 dark:text-white">
                      {roles.filter(r => r.name !== 'superadmin').map(r => (
                        <option key={r.id} value={r.name}>{r.name}</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
              {isEdit && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Status Aktif</p>
                  <button type="button" onClick={() => set('is_active', !form.is_active)}
                    className={cn('relative w-11 h-6 rounded-full transition-colors', form.is_active ? 'bg-blue-600' : 'bg-gray-300')}>
                    <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', form.is_active && 'translate-x-5')} />
                  </button>
                </div>
              )}
            </>}
            {tab === 'profil' && isSiswa && <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">NIS</label>
                  <input type="text" value={form.nis} onChange={e => set('nis', e.target.value)} className={inp(errors.nis)} />
                  {errors.nis && <p className="mt-1 text-xs text-red-600">{errors.nis}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">NISN</label>
                  <input type="text" value={form.nisn} onChange={e => set('nisn', e.target.value)} className={inp()} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Kelas</label>
                <select value={form.kelas_id} onChange={e => set('kelas_id', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                  <option value="">-- Pilih Kelas --</option>
                  {kelas.map(k => <option key={k.id} value={k.id}>{k.nama} ({k.jurusan})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Jenis Kelamin</label>
                  <select value={form.jenis_kelamin} onChange={e => set('jenis_kelamin', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                    <option value="">-- Pilih --</option>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">No. HP Siswa</label>
                  <input type="text" value={form.no_hp_siswa} onChange={e => set('no_hp_siswa', e.target.value)} className={inp()} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tempat Lahir</label>
                  <input type="text" value={form.tempat_lahir} onChange={e => set('tempat_lahir', e.target.value)} className={inp()} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Tanggal Lahir</label>
                  <input type="date" value={form.tanggal_lahir} onChange={e => set('tanggal_lahir', e.target.value)} className={inp()} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Alamat</label>
                <textarea value={form.alamat} onChange={e => set('alamat', e.target.value)} rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 resize-none" />
              </div>
            </>}
            {tab === 'profil' && isGuru && <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">NIP</label>
                  <input type="text" value={form.nip} onChange={e => set('nip', e.target.value)} className={inp()} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Jabatan</label>
                  <input type="text" value={form.jabatan} onChange={e => set('jabatan', e.target.value)} className={inp()} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jenis Kelamin</label>
                <select value={form.jenis_kelamin} onChange={e => set('jenis_kelamin', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                  <option value="">-- Pilih --</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
            </>}
            {tab === 'ortu' && !isEdit && isSiswa && <>
              <div className="p-3 rounded-xl bg-green-50 border border-green-200 text-xs text-green-700">
                Isi untuk membuat akun orang tua otomatis. Password default = No. HP orang tua.
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Orang Tua/Wali</label>
                  <input type="text" value={form.nama_ortu} onChange={e => set('nama_ortu', e.target.value)} className={inp()} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Hubungan</label>
                  <select value={form.hubungan_ortu} onChange={e => set('hubungan_ortu', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                    <option value="Ayah">Ayah</option>
                    <option value="Ibu">Ibu</option>
                    <option value="Wali">Wali</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">No. HP / WA Orang Tua</label>
                <input type="text" value={form.no_hp_ortu} onChange={e => set('no_hp_ortu', e.target.value)} className={inp()} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email Orang Tua <span className="text-xs text-gray-400 font-normal">(opsional)</span>
                </label>
                <input type="email" value={form.email_ortu} onChange={e => set('email_ortu', e.target.value)} className={inp(errors.email_ortu)} />
                {errors.email_ortu && <p className="mt-1 text-xs text-red-600">{errors.email_ortu}</p>}
              </div>
            </>}
          </div>
          <div className="px-6 pb-5 flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {isEdit ? 'Simpan' : 'Buat User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── AssignKelasModal ─────────────────────────────────────────────────────────
function AssignKelasModal({ open, onClose, user, kelas }: {
  open: boolean; onClose: () => void; user: UserItem | null; kelas: KelasOpt[]
}) {
  const [kelasId, setKelasId] = useState('')
  const [processing, setProc] = useState(false)
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); if (!user || !kelasId) return; setProc(true)
    router.post(`/superadmin/users/${user.id}/assign-kelas`, { kelas_id: kelasId }, {
      onSuccess: () => { setProc(false); onClose() }, onFinish: () => setProc(false),
    })
  }
  if (!open || !user) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Assign Kelas</h2>
            <p className="text-xs text-gray-500 mt-0.5">{user.name}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {user.siswa?.kelas && (
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600">
              Kelas saat ini: <strong>{user.siswa.kelas.nama}</strong>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Pindahkan ke Kelas</label>
            <select value={kelasId} onChange={e => setKelasId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700 dark:text-white">
              <option value="">-- Pilih Kelas --</option>
              {kelas.map(k => <option key={k.id} value={k.id}>{k.nama} ({k.jurusan})</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing || !kelasId}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <School className="w-4 h-4" /> Pindahkan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Bulk Delete Modal (Profesional) ─────────────────────────────────────────
function BulkDeleteModal({ open, onClose, count, onConfirm, processing }: {
  open: boolean; onClose: () => void; count: number
  onConfirm: () => void; processing: boolean
}) {
  const [typed, setTyped] = useState('')
  const confirmWord = 'HAPUS'

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

        {/* Red header strip */}
        <div className="h-1.5 bg-gradient-to-r from-red-500 to-rose-600" />

        <div className="p-6">
          {/* Icon + title */}
          <div className="flex items-start gap-4 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Hapus {count} User Sekaligus?
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Tindakan ini <strong className="text-red-600">tidak dapat dibatalkan</strong> dan akan menghapus semua data terkait.
              </p>
            </div>
          </div>

          {/* Warning list */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-5 space-y-2">
            <p className="text-xs font-semibold text-red-700 dark:text-red-400 uppercase tracking-wide mb-2">
              Data yang akan ikut terhapus:
            </p>
            {[
              'Akun login & profil user',
              'Data siswa / guru terkait',
              'Riwayat absensi',
              'Data nilai & leger',
              'Riwayat pembayaran',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>

          {/* Confirmation input */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ketik <span className="font-mono font-bold text-red-600 bg-red-50 dark:bg-red-900/30 px-1.5 py-0.5 rounded">{confirmWord}</span> untuk konfirmasi
            </label>
            <input
              type="text"
              value={typed}
              onChange={e => setTyped(e.target.value.toUpperCase())}
              placeholder={confirmWord}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-red-500 font-mono tracking-widest dark:bg-gray-700 dark:text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={() => { onClose(); setTyped('') }}
              className="flex-1 h-10 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Batal
            </button>
            <button
              onClick={() => { if (typed === confirmWord) onConfirm() }}
              disabled={typed !== confirmWord || processing}
              className={cn(
                'flex-1 h-10 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 transition-all',
                typed === confirmWord && !processing
                  ? 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200 dark:shadow-red-900/30'
                  : 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
              )}>
              {processing
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Menghapus...</>
                : <><Trash2 className="w-4 h-4" /> Hapus {count} User</>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function UserIndex({ users, roles, kelas, jurusan, filters, summary }: Props) {
  const [search,      setSearch]     = useState(filters.search   ?? '')
  const [filterRole,  setFilterRole] = useState(filters.role     ?? '')
  const [perPage,     setPerPage]    = useState(Number(filters.per_page ?? 15))
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [modalOpen,   setModal]      = useState(false)
  const [editData,    setEdit]       = useState<UserItem | null>(null)
  const [assignUser,  setAssign]     = useState<UserItem | null>(null)
  const [deleteId,    setDel]        = useState<number | null>(null)

  // Bulk state
  const [selected,    setSelected]   = useState<number[]>([])
  const [bulkModal,   setBulkModal]  = useState(false)
  const [bulkProc,    setBulkProc]   = useState(false)

  const allIds       = users.data.map(u => u.id)
  const allSelected  = allIds.length > 0 && allIds.every(id => selected.includes(id))
  const someSelected = selected.length > 0

  function navigate(params: Record<string, any>) {
    setSelected([])
    router.get('/superadmin/users', {
      search:   search     || undefined,
      role:     filterRole || undefined,
      per_page: perPage,
      ...params,
    }, { preserveState: true, replace: true })
  }

  function handleSearch(val: string) {
    setSearch(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => navigate({ search: val || undefined }), 400)
  }

  function handleRoleFilter(role: string) {
    setFilterRole(role)
    navigate({ role: role || undefined })
  }

  // ✅ Per-page handler
  function handlePerPage(val: number) {
    setPerPage(val)
    navigate({ per_page: val })
  }

  function handleReset() {
    setSearch(''); setFilterRole(''); setPerPage(15); setSelected([])
    router.get('/superadmin/users', {}, { preserveState: true, replace: true })
  }

  function handleBulkDelete() {
    setBulkProc(true)
    router.post('/superadmin/users/bulk-delete', { ids: selected }, {
      onSuccess: () => { setSelected([]); setBulkModal(false); setBulkProc(false) },
      onFinish:  () => setBulkProc(false),
    })
  }

  const PER_PAGE_OPTIONS = [15, 25, 50, 100]

  return (
    <AppLayout title="Manajemen User">
      <Head title="Manajemen User" />

      <PageHeader
        title="Manajemen User"
        description="Kelola akun siswa, guru, dan orang tua"
        actions={
          <button onClick={() => { setEdit(null); setModal(true) }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Tambah User
          </button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Total User',  value: summary.total,     color: 'bg-gray-100 text-gray-600',       icon: Users         },
          { label: 'Aktif',       value: summary.aktif,     color: 'bg-green-100 text-green-700',     icon: UserCheck     },
          { label: 'Siswa',       value: summary.siswa,     color: 'bg-violet-100 text-violet-700',   icon: GraduationCap },
          { label: 'Guru',        value: summary.guru,      color: 'bg-blue-100 text-blue-700',       icon: BookOpen      },
          { label: 'Orang Tua',   value: summary.orang_tua, color: 'bg-pink-100 text-pink-700',       icon: Heart         },
          { label: 'Bendahara',   value: summary.bendahara, color: 'bg-emerald-100 text-emerald-700', icon: Wallet2       },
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
          <div className="relative flex-1 min-w-40">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={search} onChange={e => handleSearch(e.target.value)}
              placeholder="Cari nama atau email..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
          </div>

          {/* Filter role */}
          <select value={filterRole} onChange={e => handleRoleFilter(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700 dark:text-white">
            <option value="">Semua Role</option>
            {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
          </select>

          {/* ✅ Per-page selector */}
          <div className="flex items-center gap-1.5 border border-gray-300 dark:border-gray-600 rounded-lg px-2 h-9 bg-white dark:bg-gray-700">
            <LayoutList className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <select
              value={perPage}
              onChange={e => handlePerPage(Number(e.target.value))}
              className="text-sm outline-none bg-transparent text-gray-700 dark:text-gray-200 cursor-pointer pr-1"
            >
              {PER_PAGE_OPTIONS.map(n => (
                <option key={n} value={n}>{n} / hal</option>
              ))}
            </select>
          </div>

          {(search || filterRole) && (
            <button onClick={handleReset}
              className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        {/* ✅ Bulk action bar profesional */}
        {someSelected && (
          <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-white" />
                <span className="text-sm font-semibold text-white">
                  {selected.length} user dipilih
                </span>
              </div>
              <span className="text-blue-300 text-xs">|</span>
              <button onClick={() => setSelected(allIds)}
                className="text-xs text-blue-200 hover:text-white transition-colors">
                Pilih semua {users.meta.total}
              </button>
              <button onClick={() => setSelected([])}
                className="text-xs text-blue-200 hover:text-white transition-colors">
                Batal pilih
              </button>
            </div>
            <button onClick={() => setBulkModal(true)}
              className="flex items-center gap-2 h-8 px-4 rounded-lg bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-medium transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
              Hapus {selected.length} User Terpilih
            </button>
          </div>
        )}

        {/* Table */}
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/50 dark:bg-white/[0.02]">
              <th className="px-4 py-3 w-10">
                <button onClick={() => setSelected(allSelected ? [] : allIds)}
                  className="text-gray-400 hover:text-blue-600 transition-colors">
                  {allSelected
                    ? <CheckSquare className="w-4 h-4 text-blue-600" />
                    : someSelected
                      ? <div className="w-4 h-4 rounded border-2 border-blue-500 bg-blue-100 flex items-center justify-center">
                          <div className="w-2 h-0.5 bg-blue-600 rounded" />
                        </div>
                      : <Square className="w-4 h-4" />
                  }
                </button>
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Nama</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Role</th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Kelas / Info</th>
              <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
              <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
            {users.data.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-gray-400 text-sm">
                  Tidak ada user ditemukan.
                </td>
              </tr>
            ) : users.data.map((user, idx) => {
              const roleName  = user.roles?.[0]?.name ?? '-'
              const isChecked = selected.includes(user.id)
              return (
                <tr key={user.id} className={cn(
                  'hover:bg-gray-50/50 dark:hover:bg-white/[0.03] transition-colors cursor-default',
                  isChecked && 'bg-blue-50/40 dark:bg-blue-900/10'
                )}>
                  <td className="px-4 py-3 w-10">
                    <button onClick={() => setSelected(prev => prev.includes(user.id) ? prev.filter(x => x !== user.id) : [...prev, user.id])}
                      className="text-gray-400 hover:text-blue-600 transition-colors">
                      {isChecked
                        ? <CheckSquare className="w-4 h-4 text-blue-600" />
                        : <Square className="w-4 h-4" />
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-400">
                    {(users.meta.current_page - 1) * users.meta.per_page + idx + 1}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                        style={{ background: avatarColor[roleName] ?? '#6b7280' }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {user.roles.map(r => (
                        <span key={r.name} className={cn('text-xs font-medium px-2 py-0.5 rounded-full', roleColor[r.name] ?? 'bg-gray-100 text-gray-600')}>
                          {r.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {user.siswa ? (
                      <div>
                        {user.siswa.kelas
                          ? <p className="text-xs text-gray-700 dark:text-gray-300">{user.siswa.kelas.nama}</p>
                          : <p className="text-xs text-red-500 font-medium">⚠ Belum ada kelas</p>
                        }
                        <p className="text-[10px] text-gray-400">NIS: {user.siswa.nis || '-'}</p>
                      </div>
                    ) : user.guru ? (
                      <p className="text-xs text-gray-500">{user.guru.jabatan ?? '-'}</p>
                    ) : '-'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => router.patch(`/superadmin/users/${user.id}/toggle`, {}, { preserveScroll: true })}
                      className={cn(
                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors',
                        user.is_active ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      )}>
                      {user.is_active ? <><UserCheck className="w-3.5 h-3.5" /> Aktif</> : <><UserX className="w-3.5 h-3.5" /> Nonaktif</>}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1">
                      {user.siswa && (
                        <button onClick={() => setAssign(user)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors" title="Assign Kelas">
                          <School className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => { setEdit(user); setModal(true) }}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDel(user.id)}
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

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-700/50">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Menampilkan <span className="font-medium text-gray-700 dark:text-gray-300">{users.meta.from}–{users.meta.to}</span> dari{' '}
            <span className="font-medium text-gray-700 dark:text-gray-300">{users.meta.total}</span> user
            {someSelected && (
              <span className="ml-2 text-blue-600 dark:text-blue-400 font-medium">
                · {selected.length} dipilih
              </span>
            )}
          </p>
          <div className="flex items-center gap-1">
            {/* Page numbers */}
            {users.meta.last_page > 1 && (
              <>
                {users.links.prev && (
                  <button onClick={() => { router.get(users.links.prev!); setSelected([]) }}
                    className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">
                    ← Prev
                  </button>
                )}
                <span className="px-3 text-xs text-gray-500">
                  {users.meta.current_page} / {users.meta.last_page}
                </span>
                {users.links.next && (
                  <button onClick={() => { router.get(users.links.next!); setSelected([]) }}
                    className="h-8 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">
                    Next →
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Single delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDel(null)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Hapus User?</h3>
            <p className="text-sm text-gray-500 mb-6">Semua data terkait user ini akan ikut terhapus.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/users/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Bulk delete modal profesional */}
      <BulkDeleteModal
        open={bulkModal}
        onClose={() => setBulkModal(false)}
        count={selected.length}
        onConfirm={handleBulkDelete}
        processing={bulkProc}
      />

      <UserModal
        key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
        roles={roles}
        kelas={kelas}
      />
      <AssignKelasModal
        open={!!assignUser}
        onClose={() => setAssign(null)}
        user={assignUser}
        kelas={kelas}
      />
    </AppLayout>
  )
}