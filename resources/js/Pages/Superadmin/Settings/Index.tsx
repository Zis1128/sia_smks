import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  School, Clock, Wallet, Bell,
  Shield, Save, RefreshCw, AlertTriangle, Palette, Share2, ImageIcon, Upload,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SettingValue { value: string | null; label: string | null }
interface Settings {
  school:     Record<string, SettingValue>
  absensi:    Record<string, SettingValue>
  payment:    Record<string, SettingValue>
  notifikasi: Record<string, SettingValue>
  system:     Record<string, SettingValue>
  appearance: Record<string, SettingValue>
  sosmed: Record<string, SettingValue>
}
interface EnvInfo {
  fonnte_key: string; midtrans_mode: string; midtrans_key: string
  app_env: string; app_url: string
}
interface Props { settings: Settings; env: EnvInfo }

const tabs = [
  { key: 'school',     label: 'Profil Sekolah', icon: School  },
  { key: 'absensi',    label: 'Absensi',         icon: Clock   },
  { key: 'payment',    label: 'Pembayaran',      icon: Wallet  },
  { key: 'notifikasi', label: 'Notifikasi',      icon: Bell    },
  { key: 'system',     label: 'Sistem',          icon: Shield  },
  { key: 'appearance', label: 'Tampilan',        icon: Palette },
  { key: 'sosmed', label: 'Sosial Media', icon: Share2 },
] as const

type TabKey = typeof tabs[number]['key']

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={cn('relative w-11 h-6 rounded-full transition-colors', checked ? 'bg-blue-600' : 'bg-gray-300')}>
      <span className={cn('absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform', checked && 'translate-x-5')} />
    </button>
  )
}

function FormField({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  )
}

export default function SettingsIndex({ settings, env }: Props) {
  const [activeTab,    setActiveTab] = useState<TabKey>('school')
  const [processing,   setProc]      = useState(false)
  const [clearingCache,setClear]     = useState(false)

  const [school, setSchool] = useState({
    school_name:    settings.school.school_name?.value    ?? '',
    school_npsn:    settings.school.school_npsn?.value    ?? '',
    school_address: settings.school.school_address?.value ?? '',
    school_phone:   settings.school.school_phone?.value   ?? '',
    school_email:   settings.school.school_email?.value   ?? '',
    school_website: settings.school.school_website?.value ?? '',
    school_kepala:  settings.school.school_kepala?.value  ?? '',
    app_title:      settings.school.app_title?.value      ?? 'SIA', 
  })

  const [absensi, setAbsensi] = useState({
    absensi_jam_masuk:  settings.absensi.absensi_jam_masuk?.value  ?? '07:00',
    absensi_jam_pulang: settings.absensi.absensi_jam_pulang?.value ?? '14:00',
    absensi_toleransi:  settings.absensi.absensi_toleransi?.value  ?? '15',
    absensi_min_hadir:  settings.absensi.absensi_min_hadir?.value  ?? '75',
  })

  const [payment, setPayment] = useState({
    payment_bank_name:    settings.payment.payment_bank_name?.value    ?? '',
    payment_bank_account: settings.payment.payment_bank_account?.value ?? '',
    payment_bank_holder:  settings.payment.payment_bank_holder?.value  ?? '',
    payment_due_day:      settings.payment.payment_due_day?.value      ?? '10',
  })

  const [notif, setNotif] = useState({
    notif_wa_enabled:     settings.notifikasi.notif_wa_enabled?.value     === '1',
    notif_absensi_masuk:  settings.notifikasi.notif_absensi_masuk?.value  === '1',
    notif_absensi_pulang: settings.notifikasi.notif_absensi_pulang?.value === '1',
    notif_absensi_alfa:   settings.notifikasi.notif_absensi_alfa?.value   === '1',
    notif_tagihan:        settings.notifikasi.notif_tagihan?.value        === '1',
  })

  const [appearance, setAppearance] = useState({
    color_primary: settings.appearance?.color_primary?.value ?? '#2563eb',
    color_sidebar: settings.appearance?.color_sidebar?.value ?? '#0f172a',
    color_topbar:  settings.appearance?.color_topbar?.value  ?? '#ffffff',
    color_content: settings.appearance?.color_content?.value ?? '#f8fafc',
    color_text:    settings.appearance?.color_text?.value    ?? '#0f172a',
  })

  const [sosmed, setSosmed] = useState({
  sosmed_instagram: settings.sosmed?.sosmed_instagram?.value ?? '',
  sosmed_facebook:  settings.sosmed?.sosmed_facebook?.value  ?? '',
  sosmed_youtube:   settings.sosmed?.sosmed_youtube?.value   ?? '',
  sosmed_tiktok:    settings.sosmed?.sosmed_tiktok?.value    ?? '',
  sosmed_twitter:   settings.sosmed?.sosmed_twitter?.value   ?? '',
})

      const [faviconFile,    setFaviconFile]    = useState<File | null>(null)
      const [faviconPreview, setFaviconPreview] = useState<string | null>(
        settings.school.school_favicon?.value
          ? `/storage/${settings.school.school_favicon.value}`
          : null
      )

        function handleFaviconChange(e: React.ChangeEvent<HTMLInputElement>) {
          const file = e.target.files?.[0]
          if (!file) return
          setFaviconFile(file)
          setFaviconPreview(URL.createObjectURL(file))
        }

    // ← Tambah state logo
    const [logoFile,    setLogoFile]    = useState<File | null>(null)
    const [logoPreview, setLogoPreview] = useState<string | null>(
      settings.school.school_logo?.value
        ? `/storage/${settings.school.school_logo.value}`
        : null
    )

    function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
      const file = e.target.files?.[0]
      if (!file) return
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
    }

    function saveSchool() {
    setProc(true)
    if (logoFile || faviconFile) {
      const fd = new FormData()
      Object.entries(school).forEach(([k, v]) => fd.append(k, v))
      if (logoFile)    fd.append('school_logo',    logoFile)
      if (faviconFile) fd.append('school_favicon', faviconFile)
      router.post('/superadmin/settings/school', fd, {
        onFinish: () => setProc(false), forceFormData: true,
      })
    } else {
      router.post('/superadmin/settings/school', school, {
        onFinish: () => setProc(false),
      })
    }
  }

  function save(url: string, data: Record<string, any>) {
    setProc(true)
    router.post(url, data, { onFinish: () => setProc(false) })
  }

  function handleClearCache() {
    setClear(true)
    router.post('/superadmin/settings/clear-cache', {}, { onFinish: () => setClear(false) })
  }

  const SaveBtn = ({ url, data }: { url: string; data: Record<string, any> }) => (
    <div className="mt-6 flex justify-end">
      <button onClick={() => save(url, data)} disabled={processing}
        className="flex items-center gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
        {processing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
        Simpan
      </button>
    </div>
  )

  return (
    <AppLayout title="Pengaturan Sistem">
      <Head title="Pengaturan Sistem" />
      <PageHeader title="Pengaturan Sistem" description="Konfigurasi SMKS Islam YPI 2" />

      <div className="flex gap-6">
        {/* Tab nav kiri */}
        <div className="w-48 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left',
                  activeTab === t.key ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                )}>
                <t.icon className="w-4 h-4 flex-shrink-0" />
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Konten tab */}
        <div className="flex-1 min-w-0">

          {/* ── Profil Sekolah ── */}
          {activeTab === 'school' && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
              <School className="w-5 h-5 text-blue-600" /> Profil Sekolah
            </h2>
            <div className="space-y-4">

              {/* ✅ Logo + App Title */}
              <div className="grid grid-cols-2 gap-4">
                {/* Upload Logo */}
                <FormField label="Logo Sekolah" hint="Format PNG/JPG, maks 2MB">
                  <div className="flex items-center gap-4">
                    {/* Preview */}
                    <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50 flex-shrink-0 overflow-hidden">
                      {logoPreview ? (
                        <img src={logoPreview} alt="Logo" className="w-full h-full object-contain p-1" />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-gray-300" />
                      )}
                    </div>
                    {/* Upload button */}
                    <div className="flex-1">
                      <label className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors">
                        <Upload className="w-4 h-4" />
                        Pilih Logo
                        <input type="file" accept="image/*" className="hidden"
                          onChange={handleLogoChange} />
                      </label>
                      {logoFile && (
                        <p className="text-xs text-green-600 mt-1 truncate">{logoFile.name}</p>
                      )}
                      {!logoFile && !logoPreview && (
                        <p className="text-xs text-gray-400 mt-1">Belum ada logo</p>
                      )}
                    </div>
                  </div>
                </FormField>

                {/* Upload Favicon */}
                <FormField label="Favicon" hint="Format ICO/PNG, ukuran 32×32 atau 64×64px">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50 flex-shrink-0 overflow-hidden">
                      {faviconPreview ? (
                        <img src={faviconPreview} alt="Favicon" className="w-full h-full object-contain p-1" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-gray-300" />
                      )}
                    </div>
                    <label className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      Pilih Favicon
                      <input type="file" accept="image/x-icon,image/png,image/jpeg" className="hidden"
                        onChange={handleFaviconChange} />
                    </label>
                  </div>
                </FormField>

                {/* App Title */}
                <FormField label="Nama Singkat (Title)" hint="Tampil di sidebar & tab browser">
                  <input type="text" value={school.app_title}
                    onChange={e => setSchool(s => ({ ...s, app_title: e.target.value }))}
                    placeholder="SIA"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                  <div className="mt-2 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                    {logoPreview && (
                      <img src={logoPreview} alt="" className="w-5 h-5 object-contain" />
                    )}
                    <span className="text-sm font-semibold text-gray-700">
                      {school.app_title || 'SIA'}
                    </span>
                    <span className="text-xs text-gray-400">← preview sidebar</span>
                  </div>
                </FormField>
              </div>

              {/* Nama Sekolah */}
              <FormField label="Nama Sekolah *">
                <input type="text" value={school.school_name}
                  onChange={e => setSchool(s => ({ ...s, school_name: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="NPSN">
                  <input type="text" value={school.school_npsn}
                    onChange={e => setSchool(s => ({ ...s, school_npsn: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                </FormField>
                <FormField label="No. Telepon">
                  <input type="text" value={school.school_phone}
                    onChange={e => setSchool(s => ({ ...s, school_phone: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                </FormField>
              </div>

              <FormField label="Alamat">
                <textarea value={school.school_address} rows={2}
                  onChange={e => setSchool(s => ({ ...s, school_address: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 resize-none" />
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Email Sekolah">
                  <input type="email" value={school.school_email}
                    onChange={e => setSchool(s => ({ ...s, school_email: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                </FormField>
                <FormField label="Website">
                  <input type="url" value={school.school_website}
                    onChange={e => setSchool(s => ({ ...s, school_website: e.target.value }))}
                    placeholder="https://"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                </FormField>
              </div>

              <FormField label="Nama Kepala Sekolah">
                <input type="text" value={school.school_kepala}
                  onChange={e => setSchool(s => ({ ...s, school_kepala: e.target.value }))}
                  placeholder="Drs. ..."
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
              </FormField>
            </div>

            {/* Save Button — pakai saveSchool() bukan SaveBtn */}
            <div className="mt-6 flex justify-end">
              <button onClick={saveSchool} disabled={processing}
                className="flex items-center gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
                {processing
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Save className="w-4 h-4" />
                }
                Simpan
              </button>
            </div>
          </div>
        )}

          {/* ── Absensi ── */}
          {activeTab === 'absensi' && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <Clock className="w-5 h-5 text-teal-600" /> Pengaturan Absensi
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Batas Jam Masuk" hint="Siswa yang masuk setelah ini dianggap terlambat">
                    <input type="time" value={absensi.absensi_jam_masuk}
                      onChange={e => setAbsensi(s => ({ ...s, absensi_jam_masuk: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                  </FormField>
                  <FormField label="Jam Pulang">
                    <input type="time" value={absensi.absensi_jam_pulang}
                      onChange={e => setAbsensi(s => ({ ...s, absensi_jam_pulang: e.target.value }))}
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                  </FormField>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Toleransi Terlambat" hint="Menit toleransi sebelum dianggap terlambat">
                    <div className="relative">
                      <input type="number" min={0} max={60} value={absensi.absensi_toleransi}
                        onChange={e => setAbsensi(s => ({ ...s, absensi_toleransi: e.target.value }))}
                        className="w-full h-10 px-3 pr-14 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">menit</span>
                    </div>
                  </FormField>
                  <FormField label="Minimal Kehadiran" hint="Persentase minimum kehadiran siswa">
                    <div className="relative">
                      <input type="number" min={0} max={100} value={absensi.absensi_min_hadir}
                        onChange={e => setAbsensi(s => ({ ...s, absensi_min_hadir: e.target.value }))}
                        className="w-full h-10 px-3 pr-8 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">%</span>
                    </div>
                  </FormField>
                </div>
              </div>
              <SaveBtn url="/superadmin/settings/absensi" data={absensi} />
            </div>
          )}

          {/* ── Pembayaran ── */}
          {activeTab === 'payment' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-green-600" /> Info Rekening Sekolah
                </h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="Nama Bank">
                      <input type="text" value={payment.payment_bank_name}
                        onChange={e => setPayment(s => ({ ...s, payment_bank_name: e.target.value }))}
                        placeholder="BSI, BRI, BNI..."
                        className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                    </FormField>
                    <FormField label="No. Rekening">
                      <input type="text" value={payment.payment_bank_account}
                        onChange={e => setPayment(s => ({ ...s, payment_bank_account: e.target.value }))}
                        className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                    </FormField>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="Atas Nama">
                      <input type="text" value={payment.payment_bank_holder}
                        onChange={e => setPayment(s => ({ ...s, payment_bank_holder: e.target.value }))}
                        className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                    </FormField>
                    <FormField label="Tanggal Jatuh Tempo SPP" hint="Tanggal tiap bulan (1-28)">
                      <div className="relative">
                        <input type="number" min={1} max={28} value={payment.payment_due_day}
                          onChange={e => setPayment(s => ({ ...s, payment_due_day: e.target.value }))}
                          className="w-full h-10 px-3 pr-20 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">tiap bulan</span>
                      </div>
                    </FormField>
                  </div>
                </div>
                <SaveBtn url="/superadmin/settings/payment" data={payment} />
              </div>
              <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Konfigurasi API (dari .env)</h3>
                <div className="space-y-2 text-xs">
                  {[
                    { label: 'Midtrans Mode',       value: env.midtrans_mode, badge: true },
                    { label: 'Midtrans Client Key',  value: env.midtrans_key || '—' },
                    { label: 'Fonnte WA Key',        value: env.fonnte_key   || '—' },
                  ].map(i => (
                    <div key={i.label} className="flex items-center justify-between">
                      <span className="text-gray-500">{i.label}</span>
                      {i.badge
                        ? <span className={cn('font-medium px-2 py-0.5 rounded-full', i.value === 'Production' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700')}>{i.value}</span>
                        : <span className="font-mono text-gray-700">{i.value}</span>
                      }
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-gray-400 mt-3">Edit API keys langsung di file .env</p>
              </div>
            </div>
          )}

          {/* ── Notifikasi ── */}
          {activeTab === 'notifikasi' && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-5 flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-600" /> Pengaturan Notifikasi WhatsApp
              </h2>
              <div className="space-y-4">
                {[
                  { key: 'notif_wa_enabled',     label: 'Aktifkan Notifikasi WA',    desc: 'Master switch semua notifikasi WA' },
                  { key: 'notif_absensi_masuk',   label: 'Notifikasi Absensi Masuk',  desc: 'Kirim WA saat siswa scan masuk'   },
                  { key: 'notif_absensi_pulang',  label: 'Notifikasi Absensi Pulang', desc: 'Kirim WA saat siswa scan pulang'  },
                  { key: 'notif_absensi_alfa',    label: 'Notifikasi Siswa Alfa',     desc: 'Kirim WA saat siswa tidak hadir'  },
                  { key: 'notif_tagihan',         label: 'Notifikasi Tagihan',        desc: 'Kirim WA reminder tagihan'        },
                ].map(item => (
                  <div key={item.key} className={cn(
                    'flex items-center justify-between p-4 rounded-xl border',
                    notif[item.key as keyof typeof notif] ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
                  )}>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{item.label}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                    </div>
                    <Toggle
                      checked={notif[item.key as keyof typeof notif]}
                      onChange={v => setNotif(n => ({ ...n, [item.key]: v }))}
                    />
                  </div>
                ))}
              </div>
              <SaveBtn url="/superadmin/settings/notifikasi" data={notif} />
            </div>
          )}

          {/* ── Sistem ── */}
          {activeTab === 'system' && (
            <div className="space-y-4">
              <div className="bg-white rounded-xl border border-gray-100 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-violet-600" /> Informasi Sistem
                </h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    { label: 'Versi Aplikasi', value: settings.system.system_version?.value ?? '1.0.0' },
                    { label: 'Environment',    value: env.app_env },
                    { label: 'App URL',        value: env.app_url },
                    { label: 'PHP Version',    value: 'PHP 8.3'  },
                  ].map(info => (
                    <div key={info.label} className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs text-gray-500 mb-0.5">{info.label}</p>
                      <p className="font-mono text-xs font-medium text-gray-800">{info.value}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className={cn('rounded-xl border p-5', settings.system.system_maintenance?.value === '1' ? 'bg-amber-50 border-amber-200' : 'bg-white border-gray-100')}>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <AlertTriangle className={cn('w-4 h-4', settings.system.system_maintenance?.value === '1' ? 'text-amber-600' : 'text-gray-400')} />
                      Mode Maintenance
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Saat aktif, hanya superadmin yang bisa akses sistem</p>
                  </div>
                  <button onClick={() => router.post('/superadmin/settings/toggle-maintenance')}
                    className={cn('h-9 px-4 rounded-xl text-sm font-medium transition-colors',
                      settings.system.system_maintenance?.value === '1'
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                    )}>
                    {settings.system.system_maintenance?.value === '1' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                </div>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-blue-600" /> Bersihkan Cache
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">Hapus cache config, route, view, dan settings</p>
                  </div>
                  <button onClick={handleClearCache} disabled={clearingCache}
                    className="flex items-center gap-2 h-9 px-4 rounded-xl border border-blue-300 text-blue-600 text-sm font-medium hover:bg-blue-50 disabled:opacity-50">
                    {clearingCache
                      ? <div className="w-4 h-4 border-2 border-blue-400 border-t-blue-700 rounded-full animate-spin" />
                      : <RefreshCw className="w-4 h-4" />
                    }
                    Clear Cache
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Tampilan ── */}
          {activeTab === 'appearance' && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Palette className="w-5 h-5 text-violet-600" /> Kustomisasi Tampilan
              </h2>
              <p className="text-xs text-gray-400 mb-5">Perubahan diterapkan langsung — klik Simpan untuk menyimpan permanen.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'color_primary', label: 'Warna Utama',      desc: 'Button, link, aksen aktif'   },
                  { key: 'color_sidebar', label: 'Warna Sidebar',    desc: 'Background navigasi kiri'    },
                  { key: 'color_topbar',  label: 'Warna Topbar',     desc: 'Background header atas'      },
                  { key: 'color_content', label: 'Warna Konten',     desc: 'Background halaman utama'    },
                  { key: 'color_text',    label: 'Warna Teks Utama', desc: 'Warna teks & judul halaman'  },
                ].map(c => (
                  <div key={c.key}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-200 hover:border-violet-300 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{c.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{c.desc}</p>
                      <p className="text-xs font-mono text-gray-500 mt-1 uppercase">
                        {appearance[c.key as keyof typeof appearance]}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                      <div className="w-9 h-9 rounded-xl border-2 border-white shadow-md ring-1 ring-gray-200"
                        style={{ backgroundColor: appearance[c.key as keyof typeof appearance] }} />
                      <input type="color"
                        value={appearance[c.key as keyof typeof appearance]}
                        onChange={e => {
                          const val = e.target.value
                          setAppearance(a => ({ ...a, [c.key]: val }))
                          document.documentElement.style.setProperty('--color-' + c.key.replace('color_', ''), val)
                        }}
                        className="w-10 h-10 rounded-lg cursor-pointer border-2 border-gray-300 p-0.5 bg-white"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Preset */}
              <div className="mt-5 pt-4 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-600 mb-3">Preset Tema Cepat:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Default (Biru)', colors: { color_primary:'#2563eb', color_sidebar:'#0f172a', color_topbar:'#ffffff', color_content:'#f8fafc', color_text:'#0f172a' } },
                    { label: 'Hijau Sekolah',  colors: { color_primary:'#16a34a', color_sidebar:'#14532d', color_topbar:'#ffffff', color_content:'#f0fdf4', color_text:'#14532d' } },
                    { label: 'Merah Maroon',   colors: { color_primary:'#dc2626', color_sidebar:'#7f1d1d', color_topbar:'#ffffff', color_content:'#fff7f7', color_text:'#1c1917' } },
                    { label: 'Ungu Modern',    colors: { color_primary:'#7c3aed', color_sidebar:'#2e1065', color_topbar:'#ffffff', color_content:'#faf5ff', color_text:'#1e1b4b' } },
                    { label: 'Dark Slate',     colors: { color_primary:'#0ea5e9', color_sidebar:'#1e293b', color_topbar:'#0f172a', color_content:'#0f172a', color_text:'#f1f5f9' } },
                  ].map(preset => (
                    <button key={preset.label}
                      onClick={() => {
                        setAppearance(preset.colors)
                        Object.entries(preset.colors).forEach(([k, v]) =>
                          document.documentElement.style.setProperty('--color-' + k.replace('color_', ''), v)
                        )
                      }}
                      className="flex items-center gap-2 h-8 px-3 rounded-lg border border-gray-300 hover:border-violet-400 text-xs font-medium text-gray-600 hover:text-violet-700 hover:bg-violet-50 transition-colors">
                      <div className="w-3 h-3 rounded-full border border-white shadow-sm"
                        style={{ backgroundColor: preset.colors.color_primary }} />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-gray-100">
                <button onClick={() => {
                  const d = { color_primary:'#2563eb', color_sidebar:'#0f172a', color_topbar:'#ffffff', color_content:'#f8fafc', color_text:'#0f172a' }
                  setAppearance(d)
                  Object.entries(d).forEach(([k, v]) => document.documentElement.style.setProperty('--color-' + k.replace('color_', ''), v))
                }} className="flex items-center gap-2 h-9 px-4 rounded-xl border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Default
                </button>
                <button onClick={() => save('/superadmin/settings/appearance', appearance)}
                  disabled={processing}
                  className="flex items-center gap-2 h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium disabled:opacity-60 ml-auto transition-colors">
                  {processing ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
                  Simpan & Terapkan
                </button>
              </div>
            </div>
          )}

          {/* ── Sosial Media ── */}
            {activeTab === 'sosmed' && (
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-6">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-pink-600" /> Akun Sosial Media
                </h2>
                <p className="text-xs text-gray-400 mb-5">
                  URL ini akan tampil di halaman login sebagai tautan sosial media sekolah.
                </p>

                <div className="space-y-4">
                  {[
                    { key: 'sosmed_instagram', label: 'Instagram', placeholder: 'https://instagram.com/username', color: 'text-pink-600'  },
                    { key: 'sosmed_facebook',  label: 'Facebook',  placeholder: 'https://facebook.com/pagename',  color: 'text-blue-600'  },
                    { key: 'sosmed_youtube',   label: 'YouTube',   placeholder: 'https://youtube.com/@channel',   color: 'text-red-600'   },
                    { key: 'sosmed_tiktok',    label: 'TikTok',    placeholder: 'https://tiktok.com/@username',   color: 'text-gray-900 dark:text-white' },
                    { key: 'sosmed_twitter',   label: 'X/Twitter', placeholder: 'https://twitter.com/username',   color: 'text-sky-600'   },
                  ].map(s => (
                    <div key={s.key}>
                      <label className={`block text-sm font-medium mb-1.5 ${s.color}`}>
                        {s.label}
                        <span className="text-gray-400 font-normal ml-1 text-xs">(kosongkan jika tidak ada)</span>
                      </label>
                      <input type="url"
                        value={sosmed[s.key as keyof typeof sosmed]}
                        onChange={e => setSosmed(v => ({ ...v, [s.key]: e.target.value }))}
                        placeholder={s.placeholder}
                        className="w-full h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-end">
                  <button onClick={() => save('/superadmin/settings/sosmed', sosmed)}
                    disabled={processing}
                    className="flex items-center gap-2 h-10 px-6 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium disabled:opacity-60">
                    {processing
                      ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      : <Save className="w-4 h-4" />
                    }
                    Simpan
                  </button>
                </div>
              </div>
            )}

        </div>
      </div>
    </AppLayout>
  )
}