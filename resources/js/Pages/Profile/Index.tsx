import { Head, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  User, Mail, Phone, Lock, Camera,
  Save, Eye, EyeOff, CheckCircle2,
  GraduationCap, Briefcase, MapPin, Calendar,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserInfo {
  id: number; name: string; email: string; phone: string|null
  photo: string|null; roles: string[]
}
interface ProfileInfo {
  type: 'siswa'|'guru'
  // Siswa
  nis?: string; nisn?: string; kelas?: string; jurusan?: string; status?: string
  // Guru
  nip?: string; jabatan?: string
  // Shared
  nama_lengkap?: string; jenis_kelamin?: string
  tanggal_lahir?: string; tempat_lahir?: string
  alamat?: string; no_hp?: string; no_hp_ortu?: string
}
interface Props {
  user: UserInfo; profile: ProfileInfo | null
}

const roleColors: Record<string, string> = {
  superadmin: 'bg-violet-500', guru: 'bg-blue-500',
  wali_kelas: 'bg-emerald-500', waka_kurikulum: 'bg-amber-500',
  bendahara: 'bg-rose-500', siswa: 'bg-cyan-500', orang_tua: 'bg-teal-500',
}

const roleLabels: Record<string, string> = {
  superadmin: 'Super Admin', guru: 'Guru', wali_kelas: 'Wali Kelas',
  waka_kurikulum: 'Waka Kurikulum', bendahara: 'Bendahara',
  siswa: 'Siswa', orang_tua: 'Orang Tua',
}

function InputField({ label, value, onChange, type = 'text', disabled = false, icon: Icon, error }: {
  label: string; value: string; onChange?: (v: string) => void
  type?: string; disabled?: boolean; icon?: React.ElementType; error?: string
}) {
  const [showPwd, setShowPwd] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />}
        <input
          type={isPassword ? (showPwd ? 'text' : 'password') : type}
          value={value}
          onChange={e => onChange?.(e.target.value)}
          disabled={disabled}
          className={cn(
            'w-full h-10 px-3 rounded-lg border text-sm outline-none transition-colors',
            Icon && 'pl-9',
            isPassword && 'pr-9',
            disabled ? 'bg-gray-50 text-gray-500 cursor-not-allowed' : 'focus:border-blue-500',
            error ? 'border-red-400 bg-red-50' : 'border-gray-300'
          )}
        />
        {isPassword && (
          <button type="button" onClick={() => setShowPwd(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export default function ProfilePage({ user, profile }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  // Form: akun
  const [account, setAccount] = useState({ name: user.name, email: user.email, phone: user.phone ?? '' })
  const [accErrors, setAccErrors] = useState<Record<string, string>>({})
  const [savingAcc, setSavingAcc] = useState(false)

  // Form: password
  const [pwd, setPwd] = useState({ current_password: '', password: '', password_confirmation: '' })
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({})
  const [savingPwd, setSavingPwd] = useState(false)

  // Form: profil tambahan
  const [prof, setProf] = useState({
    no_hp:         profile?.no_hp          ?? '',
    no_hp_ortu:    profile?.no_hp_ortu     ?? '',
    alamat:        profile?.alamat         ?? '',
    tempat_lahir:  profile?.tempat_lahir   ?? '',
    tanggal_lahir: profile?.tanggal_lahir  ?? '',
    jabatan:       profile?.jabatan        ?? '',
  })
  const [savingProf, setSavingProf] = useState(false)

  // Upload foto
  const [photoPreview, setPhotoPreview] = useState<string | null>(user.photo)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setPhotoPreview(ev.target?.result as string)
    reader.readAsDataURL(file)

    setUploadingPhoto(true)
    const fd = new FormData()
    fd.append('photo', file)
    router.post('/profile/photo', fd as any, {
      forceFormData: true,
      onFinish: () => setUploadingPhoto(false),
    })
  }

  function saveAccount(e: React.FormEvent) {
    e.preventDefault()
    setSavingAcc(true)
    router.post('/profile/account', account, {
      onError:   err => { setAccErrors(err); setSavingAcc(false) },
      onSuccess: () => setSavingAcc(false),
    })
  }

  function savePassword(e: React.FormEvent) {
    e.preventDefault()
    setSavingPwd(true)
    router.post('/profile/password', pwd, {
      onError:   err => { setPwdErrors(err); setSavingPwd(false) },
      onSuccess: () => { setSavingPwd(false); setPwd({ current_password: '', password: '', password_confirmation: '' }) },
    })
  }

  function saveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSavingProf(true)
    router.post('/profile/detail', prof, {
      onFinish: () => setSavingProf(false),
    })
  }

  return (
    <AppLayout title="Profil Saya">
      <Head title="Profil Saya" />
      <PageHeader title="Profil Saya" description="Kelola data akun dan informasi diri" />

      <div className="max-w-3xl space-y-6">

        {/* ── Foto & Info Singkat ── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center gap-6">
            {/* Foto */}
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-100 flex items-center justify-center">
                {photoPreview ? (
                  <img src={photoPreview} alt="Foto" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-bold text-gray-400">{user.name.charAt(0)}</span>
                )}
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploadingPhoto}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-md transition-colors">
                {uploadingPhoto
                  ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Camera className="w-3.5 h-3.5" />
                }
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>

            {/* Info */}
            <div className="flex-1">
              <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
              <p className="text-sm text-gray-500">{user.email}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {user.roles.map(r => (
                  <span key={r} className={cn('text-xs text-white px-2.5 py-0.5 rounded-full font-medium', roleColors[r] ?? 'bg-gray-500')}>
                    {roleLabels[r] ?? r}
                  </span>
                ))}
              </div>
            </div>

            {/* Info profil singkat */}
            {profile && (
              <div className="hidden sm:block text-right text-xs text-gray-500 space-y-1">
                {profile.type === 'siswa' && (
                  <>
                    <p className="flex items-center gap-1 justify-end"><GraduationCap className="w-3.5 h-3.5" /> {profile.kelas ?? '-'}</p>
                    <p>NIS: {profile.nis}</p>
                  </>
                )}
                {profile.type === 'guru' && (
                  <>
                    <p className="flex items-center gap-1 justify-end"><Briefcase className="w-3.5 h-3.5" /> {profile.jabatan ?? '-'}</p>
                    <p>NIP: {profile.nip ?? '-'}</p>
                  </>
                )}
              </div>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-3">Klik ikon kamera untuk mengganti foto profil (maks. 2MB)</p>
        </div>

        {/* ── Form Data Akun ── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" /> Data Akun
          </h3>
          <form onSubmit={saveAccount} className="space-y-4">
            <InputField label="Nama Lengkap *" value={account.name}
              onChange={v => setAccount(a => ({ ...a, name: v }))}
              icon={User} error={accErrors.name} />
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Email *" value={account.email} type="email"
                onChange={v => setAccount(a => ({ ...a, email: v }))}
                icon={Mail} error={accErrors.email} />
              <InputField label="No. HP / WA" value={account.phone}
                onChange={v => setAccount(a => ({ ...a, phone: v }))}
                icon={Phone} />
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={savingAcc}
                className="flex items-center gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
                {savingAcc ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                Simpan Akun
              </button>
            </div>
          </form>
        </div>

        {/* ── Detail Profil (Siswa) ── */}
        {profile?.type === 'siswa' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-violet-600" /> Data Siswa
            </h3>
            {/* Info readonly */}
            <div className="grid grid-cols-3 gap-3 mb-5 p-3 bg-gray-50 rounded-xl text-xs">
              <div><p className="text-gray-400">NIS</p><p className="font-semibold">{profile.nis ?? '-'}</p></div>
              <div><p className="text-gray-400">Kelas</p><p className="font-semibold">{profile.kelas ?? '-'}</p></div>
              <div><p className="text-gray-400">Jurusan</p><p className="font-semibold">{profile.jurusan ?? '-'}</p></div>
            </div>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Tempat Lahir" value={prof.tempat_lahir}
                  onChange={v => setProf(p => ({ ...p, tempat_lahir: v }))} icon={MapPin} />
                <InputField label="Tanggal Lahir" value={prof.tanggal_lahir}
                  onChange={v => setProf(p => ({ ...p, tanggal_lahir: v }))}
                  type="date" icon={Calendar} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField label="No. HP Siswa" value={prof.no_hp}
                  onChange={v => setProf(p => ({ ...p, no_hp: v }))} icon={Phone} />
                <InputField label="No. HP Orang Tua / WA" value={prof.no_hp_ortu}
                  onChange={v => setProf(p => ({ ...p, no_hp_ortu: v }))} icon={Phone} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Alamat</label>
                <textarea value={prof.alamat} onChange={e => setProf(p => ({ ...p, alamat: e.target.value }))}
                  rows={2} className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 resize-none" />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={savingProf}
                  className="flex items-center gap-2 h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium disabled:opacity-60">
                  {savingProf ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Profil
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── Detail Profil (Guru) ── */}
        {profile?.type === 'guru' && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" /> Data Guru
            </h3>
            <div className="grid grid-cols-2 gap-3 mb-5 p-3 bg-gray-50 rounded-xl text-xs">
              <div><p className="text-gray-400">NIP</p><p className="font-semibold">{profile.nip ?? '-'}</p></div>
              <div><p className="text-gray-400">Status</p><p className="font-semibold capitalize">{profile.status ?? '-'}</p></div>
            </div>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <InputField label="Jabatan / Mata Pelajaran" value={prof.jabatan}
                  onChange={v => setProf(p => ({ ...p, jabatan: v }))} icon={Briefcase} />
                <InputField label="No. HP / WA" value={prof.no_hp}
                  onChange={v => setProf(p => ({ ...p, no_hp: v }))} icon={Phone} />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={savingProf}
                  className="flex items-center gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
                  {savingProf ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan Profil
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── Ganti Password ── */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4 text-red-600" /> Ganti Password
          </h3>
          <form onSubmit={savePassword} className="space-y-4">
            <InputField label="Password Saat Ini *" value={pwd.current_password} type="password"
              onChange={v => setPwd(p => ({ ...p, current_password: v }))}
              icon={Lock} error={pwdErrors.current_password} />
            <div className="grid grid-cols-2 gap-4">
              <InputField label="Password Baru *" value={pwd.password} type="password"
                onChange={v => setPwd(p => ({ ...p, password: v }))}
                icon={Lock} error={pwdErrors.password} />
              <InputField label="Konfirmasi Password *" value={pwd.password_confirmation} type="password"
                onChange={v => setPwd(p => ({ ...p, password_confirmation: v }))}
                icon={Lock} />
            </div>
            {/* Strength indicator */}
            {pwd.password.length > 0 && (
              <div className="flex items-center gap-2">
                {[1,2,3,4].map(i => (
                  <div key={i} className={cn('h-1 flex-1 rounded-full', i <= Math.min(4, Math.floor(pwd.password.length / 3)) ? (pwd.password.length >= 12 ? 'bg-green-500' : pwd.password.length >= 8 ? 'bg-amber-500' : 'bg-red-500') : 'bg-gray-200')} />
                ))}
                <span className="text-xs text-gray-500">
                  {pwd.password.length < 8 ? 'Terlalu pendek' : pwd.password.length < 12 ? 'Cukup' : 'Kuat'}
                </span>
              </div>
            )}
            <div className="flex justify-end">
              <button type="submit" disabled={savingPwd || !pwd.current_password || !pwd.password}
                className="flex items-center gap-2 h-10 px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-medium disabled:opacity-60">
                {savingPwd ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Lock className="w-4 h-4" />}
                Ganti Password
              </button>
            </div>
          </form>
        </div>

      </div>
    </AppLayout>
  )
}
