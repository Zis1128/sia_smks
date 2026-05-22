import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Fingerprint, Users, Upload, RefreshCw,
  CheckCircle2, XCircle, Search, ChevronDown, ChevronUp,
  GraduationCap, UserCheck, Cpu
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface DeviceOption {
  id: number; nama_device: string; device_sn: string
  status: string; is_active: boolean
}
interface UserItem {
  id: number; nama: string; nis_nip: string
  device_pin: string | null; rfid_uid: string | null
  tipe: 'siswa' | 'guru'; kelas_jabatan: string | null
}
interface Props {
  devices:  DeviceOption[]
  siswa:    UserItem[]
  guru:     UserItem[]
  summary: {
    total_siswa:    number; total_guru:     number
    siswa_pin:      number; guru_pin:       number
    siswa_no_pin:   number; guru_no_pin:    number
  }
}

export default function FingerprintIndex({ devices, siswa, guru, summary }: Props) {
  const [activeTab,    setTab]       = useState<'siswa' | 'guru'>('siswa')
  const [searchQuery,  setSearch]    = useState('')
  const [selectedDevice, setDevice] = useState<number | null>(devices[0]?.id ?? null)
  const [processing,   setProc]      = useState<number | null>(null)
  const [expandedUser, setExpanded]  = useState<number | null>(null)

  const users    = activeTab === 'siswa' ? siswa : guru
  const filtered = users.filter(u =>
    u.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.nis_nip.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.device_pin ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  const selectedDev = devices.find(d => d.id === selectedDevice)

  function pushUser(userId: number, tipe: string) {
    if (!selectedDevice) return
    setProc(userId)
    router.post('/superadmin/fingerprint/push-user', {
      user_id:   userId,
      tipe:      tipe,
      device_id: selectedDevice,
    }, {
      onFinish: () => setProc(null),
      preserveScroll: true,
    })
  }

  function pushAll() {
    if (!selectedDevice) return
    router.post('/superadmin/fingerprint/push-all', {
      device_id: selectedDevice,
      tipe:      activeTab,
    }, { preserveScroll: true })
  }

  return (
    <AppLayout title="Manajemen Fingerprint">
      <Head title="Manajemen Fingerprint" />

      <PageHeader
        title="Manajemen Fingerprint"
        description="Daftarkan sidik jari siswa & guru ke mesin absensi"
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Siswa Terdaftar',  value: `${summary.siswa_pin}/${summary.total_siswa}`,    color: 'bg-blue-50 text-blue-600',    icon: GraduationCap },
          { label: 'Guru Terdaftar',   value: `${summary.guru_pin}/${summary.total_guru}`,      color: 'bg-green-50 text-green-600',  icon: UserCheck     },
          { label: 'Siswa Belum PIN',  value: summary.siswa_no_pin,                             color: 'bg-amber-50 text-amber-600',  icon: XCircle       },
          { label: 'Guru Belum PIN',   value: summary.guru_no_pin,                              color: 'bg-red-50 text-red-600',      icon: XCircle       },
        ].map(s => (
          <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', s.color)}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Panel Kiri — Pilih Device */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-600" /> Pilih Device
              </h3>
            </div>
            <div className="p-3 space-y-2">
              {devices.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">Belum ada device terdaftar.</p>
              ) : devices.map(d => (
                <button key={d.id}
                  onClick={() => setDevice(d.id)}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                    selectedDevice === d.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-white/5'
                  )}>
                  <div className={cn(
                    'w-2.5 h-2.5 rounded-full flex-shrink-0',
                    d.status === 'online' ? 'bg-green-500' :
                    d.status === 'offline'? 'bg-red-500'   : 'bg-gray-400'
                  )} />
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-sm font-medium truncate',
                      selectedDevice === d.id ? 'text-blue-700 dark:text-blue-400' : 'text-gray-900 dark:text-white'
                    )}>
                      {d.nama_device}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{d.device_sn}</p>
                  </div>
                  {!d.is_active && (
                    <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                      Nonaktif
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Push All Button */}
            {selectedDevice && (
              <div className="px-3 pb-3 border-t border-gray-100 dark:border-gray-700 pt-3">
                <button onClick={pushAll}
                  className="w-full flex items-center justify-center gap-2 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
                  <Upload className="w-4 h-4" />
                  Push Semua {activeTab === 'siswa' ? 'Siswa' : 'Guru'}
                </button>
                <p className="text-xs text-gray-400 text-center mt-2">
                  Daftarkan semua {activeTab === 'siswa' ? 'siswa' : 'guru'} ke {selectedDev?.nama_device}
                </p>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl p-4">
            <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
              <Fingerprint className="w-4 h-4" /> Cara Daftarkan Fingerprint
            </h4>
            <ol className="space-y-1.5 text-xs text-blue-700 dark:text-blue-400">
              <li className="flex gap-2"><span className="font-bold flex-shrink-0">1.</span> Pilih device tujuan</li>
              <li className="flex gap-2"><span className="font-bold flex-shrink-0">2.</span> Klik "Push ke Device" untuk user yang ingin didaftarkan</li>
              <li className="flex gap-2"><span className="font-bold flex-shrink-0">3.</span> Minta user scan jari di mesin fisik</li>
              <li className="flex gap-2"><span className="font-bold flex-shrink-0">4.</span> Setelah terdaftar, sidik jari bisa digunakan untuk absensi</li>
            </ol>
          </div>
        </div>

        {/* Panel Kanan — Daftar User */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">

            {/* Tab + Search */}
            <div className="px-4 pt-4 pb-3 border-b border-gray-100 dark:border-gray-700">
              <div className="flex gap-2 mb-3">
                {(['siswa', 'guru'] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={cn(
                      'flex items-center gap-2 h-9 px-4 rounded-xl text-sm font-medium transition-all capitalize',
                      activeTab === t
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5'
                    )}>
                    {t === 'siswa' ? <GraduationCap className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                    {t === 'siswa' ? 'Siswa' : 'Guru'}
                    <span className={cn(
                      'text-xs px-1.5 py-0.5 rounded-full font-bold',
                      activeTab === t ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    )}>
                      {t === 'siswa' ? summary.total_siswa : summary.total_guru}
                    </span>
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={`Cari ${activeTab === 'siswa' ? 'siswa' : 'guru'} atau NIS/NIP...`}
                  className="w-full h-9 pl-9 pr-4 rounded-xl border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            {/* User List */}
            <div className="divide-y divide-gray-50 dark:divide-gray-700/50 max-h-[500px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">Tidak ada data ditemukan.</p>
                </div>
              ) : filtered.map(user => {
                const hasPin    = !!user.device_pin
                const isExpanded = expandedUser === user.id
                const isProc    = processing === user.id

                return (
                  <div key={user.id}>
                    <div className="flex items-center gap-3 px-4 py-3">
                      {/* Avatar */}
                      <div className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold',
                        activeTab === 'siswa' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                      )}>
                        {user.nama.charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.nama}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-gray-400">{user.nis_nip}</span>
                          {user.kelas_jabatan && (
                            <span className="text-xs text-gray-400">· {user.kelas_jabatan}</span>
                          )}
                        </div>
                      </div>

                      {/* PIN Badge */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {hasPin ? (
                          <span className="flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" />
                            PIN: {user.device_pin}
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                            <XCircle className="w-3 h-3" /> Belum PIN
                          </span>
                        )}

                        {/* RFID Badge */}
                        {user.rfid_uid && (
                          <span className="text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full font-medium">
                            RFID
                          </span>
                        )}
                      </div>

                      {/* Action */}
                      {hasPin && selectedDevice && (
                        <button
                          onClick={() => pushUser(user.id, user.tipe)}
                          disabled={isProc}
                          className="flex items-center gap-1.5 h-8 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-60 flex-shrink-0">
                          {isProc
                            ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            : <Upload className="w-3.5 h-3.5" />
                          }
                          Push
                        </button>
                      )}

                      {/* Expand detail */}
                      <button
                        onClick={() => setExpanded(isExpanded ? null : user.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 flex-shrink-0">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Detail expanded */}
                    {isExpanded && (
                      <div className="px-4 pb-3 bg-gray-50 dark:bg-gray-700/30">
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="text-gray-500 mb-0.5">Device PIN</p>
                            <p className="font-mono font-semibold text-gray-900 dark:text-white">
                              {user.device_pin ?? '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 mb-0.5">RFID UID</p>
                            <p className="font-mono font-semibold text-gray-900 dark:text-white">
                              {user.rfid_uid ?? '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 mb-0.5">NIS/NIP</p>
                            <p className="font-mono font-semibold text-gray-900 dark:text-white">
                              {user.nis_nip}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-500 mb-0.5">Target Device</p>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {selectedDev?.nama_device ?? '—'}
                            </p>
                          </div>
                        </div>

                        {!hasPin && (
                          <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2">
                            <p className="text-xs text-amber-700 dark:text-amber-400">
                              ⚠️ User ini belum punya Device PIN.
                              {activeTab === 'siswa' ? ' Pastikan NIS sudah diisi.' : ' Pastikan NIP sudah diisi.'}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
              <p className="text-xs text-gray-400">
                Menampilkan {filtered.length} dari {users.length} {activeTab === 'siswa' ? 'siswa' : 'guru'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}