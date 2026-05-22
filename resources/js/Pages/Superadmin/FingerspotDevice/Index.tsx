import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Plus, Pencil, Trash2, X, Wifi, WifiOff,
  RefreshCw, Signal, AlertTriangle, Eye, EyeOff,
  MapPin, Cpu, Key, Activity, Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Device {
  id: number; nama_device: string; device_sn: string
  model: string; lokasi: string | null; ip_address: string | null
  api_token: string; has_token: boolean
  status: 'online' | 'offline' | 'error'
  status_color: string; last_sync_at: string | null
  last_sync_label: string; total_log: number
  logs_count: number; unprocessed_logs_count: number
  logs_today_count: number; keterangan: string | null
  is_active: boolean
}
interface Summary {
  total: number; online: number; offline: number
  log_hari: number; unproses: number
}
interface Props { devices: Device[]; summary: Summary }

// ─── Modal Form Device ────────────────────────────────────────────────────────
function DeviceModal({ open, onClose, data }: {
  open: boolean; onClose: () => void; data?: Device | null
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    nama_device: data?.nama_device ?? '',
    device_sn:   data?.device_sn ?? '',
    model:       data?.model ?? 'Revo W-202BNC',
    lokasi:      data?.lokasi ?? '',
    ip_address:  data?.ip_address ?? '',
    api_token:   '',
    keterangan:  data?.keterangan ?? '',
  })
  const [showToken, setShowToken] = useState(false)
  const [errors, setErrors]       = useState<Record<string, string>>({})
  const [processing, setProc]     = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const url    = isEdit ? `/superadmin/devices/${data!.id}` : '/superadmin/devices'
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
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-blue-600" />
            </div>
            <h2 className="text-base font-semibold text-gray-900">
              {isEdit ? 'Edit Device' : 'Daftarkan Device Baru'}
            </h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Nama Device */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Nama Device <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.nama_device}
              onChange={e => set('nama_device', e.target.value)}
              placeholder="Contoh: Alat Absen Pintu Utama"
              className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                errors.nama_device ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
              )} />
            {errors.nama_device && <p className="mt-1 text-xs text-red-600">{errors.nama_device}</p>}
          </div>

          {/* SN & Model */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Serial Number <span className="text-red-500">*</span>
              </label>
              <input type="text" value={form.device_sn}
                onChange={e => set('device_sn', e.target.value.toUpperCase())}
                placeholder="Dari dashboard fingerspot.io"
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none font-mono',
                  errors.device_sn ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                )} />
              {errors.device_sn && <p className="mt-1 text-xs text-red-600">{errors.device_sn}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Model</label>
              <select value={form.model} onChange={e => set('model', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                <option value="Revo W-202BNC">Revo W-202BNC</option>
                <option value="Revo W-200">Revo W-200</option>
                <option value="Fingerspot RFID">Fingerspot RFID</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
          </div>

          {/* Lokasi & IP */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <MapPin className="w-3.5 h-3.5 inline mr-1" />Lokasi
              </label>
              <input type="text" value={form.lokasi}
                onChange={e => set('lokasi', e.target.value)}
                placeholder="Contoh: Pintu Utama"
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">IP Address</label>
              <input type="text" value={form.ip_address}
                onChange={e => set('ip_address', e.target.value)}
                placeholder="192.168.1.100"
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none font-mono',
                  errors.ip_address ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                )} />
              {errors.ip_address && <p className="mt-1 text-xs text-red-600">{errors.ip_address}</p>}
            </div>
          </div>

          {/* API Token */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <Key className="w-3.5 h-3.5 inline mr-1" />
              API Token (fingerspot.io)
              {isEdit && <span className="text-xs text-gray-400 ml-1 font-normal">— kosongkan jika tidak diubah</span>}
            </label>
            {isEdit && data?.has_token && (
              <div className="mb-2 p-2 rounded-lg bg-green-50 border border-green-200 flex items-center gap-2">
                <Key className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
                <p className="text-xs text-green-700">Token tersimpan: <code className="font-mono">{data.api_token}</code></p>
              </div>
            )}
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={form.api_token}
                onChange={e => set('api_token', e.target.value)}
                placeholder={isEdit ? 'Isi untuk mengganti token...' : 'Token dari developer.fingerspot.io'}
                className="w-full h-10 px-3 pr-10 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono"
              />
              <button type="button" onClick={() => setShowToken(!showToken)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Dapatkan token dari <a href="https://developer.fingerspot.io" target="_blank" rel="noreferrer"
                className="text-blue-500 hover:underline">developer.fingerspot.io</a>
            </p>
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
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {isEdit ? 'Simpan' : 'Daftarkan Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Device Card ─────────────────────────────────────────────────────────────
function DeviceCard({ device, onEdit, onDelete }: {
  device: Device
  onEdit: (d: Device) => void
  onDelete: (id: number) => void
}) {
  const [syncing,      setSyncing]      = useState(false)
  const [pinging,      setPinging]      = useState(false)
  const [pushingUsers, setPushingUsers] = useState(false)

  function handleSync() {
    setSyncing(true)
    router.post(`/superadmin/devices/${device.id}/sync`, {}, {
      onFinish: () => setSyncing(false),
    })
  }

  function handlePing() {
    setPinging(true)
    router.post(`/superadmin/devices/${device.id}/ping`, {}, {
      onFinish: () => setPinging(false),
    })
  }

  function handlePushUsers() {
    if (!confirm(`Kirim semua user ber-RFID ke ${device.nama_device}?\nProses ini mungkin memakan waktu beberapa menit.`)) return
    setPushingUsers(true)
    router.post(`/superadmin/devices/${device.id}/push-users`, {}, {
      onFinish: () => setPushingUsers(false),
    })
  }

  const statusIcon = {
    online:  <Wifi className="w-4 h-4 text-green-600" />,
    offline: <WifiOff className="w-4 h-4 text-gray-400" />,
    error:   <AlertTriangle className="w-4 h-4 text-red-500" />,
  }[device.status]

  return (
    <div className={cn(
      'bg-white rounded-xl border-2 p-5 transition-all',
      device.status === 'online'  ? 'border-green-200' :
      device.status === 'error'   ? 'border-red-200' :
      'border-gray-100'
    )}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
            device.status === 'online'  ? 'bg-green-50' :
            device.status === 'error'   ? 'bg-red-50' : 'bg-gray-50'
          )}>
            <Cpu className={cn(
              'w-5 h-5',
              device.status === 'online'  ? 'text-green-600' :
              device.status === 'error'   ? 'text-red-500' : 'text-gray-400'
            )} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">{device.nama_device}</h3>
            <p className="text-xs text-gray-400 font-mono">{device.device_sn}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {statusIcon}
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', device.status_color)}>
            {device.status.charAt(0).toUpperCase() + device.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="p-2.5 rounded-lg bg-gray-50">
          <p className="text-[10px] text-gray-400 mb-0.5">Model</p>
          <p className="text-xs font-medium text-gray-700">{device.model}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-gray-50">
          <p className="text-[10px] text-gray-400 mb-0.5">Lokasi</p>
          <p className="text-xs font-medium text-gray-700 truncate">{device.lokasi ?? '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-gray-50">
          <p className="text-[10px] text-gray-400 mb-0.5">IP Address</p>
          <p className="text-xs font-mono font-medium text-gray-700">{device.ip_address ?? '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-gray-50">
          <p className="text-[10px] text-gray-400 mb-0.5">API Token</p>
          <div className="flex items-center gap-1">
            {device.has_token
              ? <span className="text-xs text-green-600 font-medium flex items-center gap-1"><Key className="w-3 h-3" /> Terpasang</span>
              : <span className="text-xs text-red-500 font-medium">Belum ada</span>
            }
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center p-2 rounded-lg bg-blue-50">
          <p className="text-lg font-bold text-blue-700">{device.logs_today_count}</p>
          <p className="text-[10px] text-blue-500">Log Hari Ini</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-amber-50">
          <p className="text-lg font-bold text-amber-700">{device.unprocessed_logs_count}</p>
          <p className="text-[10px] text-amber-500">Belum Proses</p>
        </div>
        <div className="text-center p-2 rounded-lg bg-gray-50">
          <p className="text-lg font-bold text-gray-700">{device.total_log}</p>
          <p className="text-[10px] text-gray-400">Total Log</p>
        </div>
      </div>

      {/* Last sync */}
      <div className="flex items-center gap-1.5 mb-4 text-xs text-gray-400">
        <Activity className="w-3.5 h-3.5" />
        <span>Terakhir sync: <strong className="text-gray-600">{device.last_sync_label}</strong></span>
      </div>

      {/* Action buttons */}
      <div className="flex gap-2">
        <button onClick={handlePing} disabled={pinging || !device.has_token}
          className="h-8 px-2.5 rounded-lg border border-gray-300 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors">
          {pinging
            ? <div className="w-3 h-3 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            : <Signal className="w-3.5 h-3.5" />
          }
          Ping
        </button>
        <button onClick={handleSync} disabled={syncing || !device.has_token}
          className="h-8 px-2.5 rounded-lg border border-blue-300 text-xs font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors">
          <RefreshCw className={cn('w-3.5 h-3.5', syncing && 'animate-spin')} />
          Sync Log
        </button>
        <button onClick={handlePushUsers} disabled={pushingUsers || !device.has_token}
          className="h-8 px-2.5 rounded-lg border border-green-300 text-xs font-medium text-green-600 hover:bg-green-50 disabled:opacity-40 flex items-center justify-center gap-1.5 transition-colors"
          title="Kirim semua user ber-RFID ke mesin">
          {pushingUsers
            ? <div className="w-3 h-3 border-2 border-green-300 border-t-green-600 rounded-full animate-spin" />
            : <Users className="w-3.5 h-3.5" />
          }
          Sync User
        </button>
        <button onClick={() => onEdit(device)}
          className="h-8 w-8 rounded-lg border border-gray-300 text-gray-400 hover:text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(device.id)}
          className="h-8 w-8 rounded-lg border border-gray-300 text-gray-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function FingerspotDeviceIndex({ devices, summary }: Props) {
  const [modalOpen, setModal]   = useState(false)
  const [editData,  setEdit]    = useState<Device | null>(null)
  const [deleteId,  setDel]     = useState<number | null>(null)

  return (
    <AppLayout title="Device Fingerspot">
      <Head title="Device Fingerspot" />

      <PageHeader
        title="Device Fingerspot"
        description="Kelola alat absensi RFID Revo W-202BNC"
        actions={
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (confirm('Kirim semua user ber-RFID ke SEMUA device aktif?')) {
                  router.post('/superadmin/devices/push-users-all')
                }
              }}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-green-300 text-green-700 text-sm font-medium hover:bg-green-50">
              <Users className="w-4 h-4" /> Sync Semua User
            </button>
            <button onClick={() => { setEdit(null); setModal(true) }}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
              <Plus className="w-4 h-4" /> Daftarkan Device
            </button>
          </div>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
        {[
          { label: 'Total Device', value: summary.total,    color: 'text-gray-600 bg-gray-100' },
          { label: 'Online',       value: summary.online,   color: 'text-green-600 bg-green-50' },
          { label: 'Offline',      value: summary.offline,  color: 'text-gray-500 bg-gray-50' },
          { label: 'Log Hari Ini', value: summary.log_hari, color: 'text-blue-600 bg-blue-50' },
          { label: 'Belum Proses', value: summary.unproses, color: 'text-amber-600 bg-amber-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', s.color)}>
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Guide fingerspot.io */}
      <div className="mb-6 p-4 rounded-xl bg-blue-50 border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-900 mb-1">
          Cara mendapatkan API Token dari fingerspot.io
        </h4>
        <ol className="text-xs text-blue-700 space-y-0.5 list-decimal list-inside">
          <li>Login ke <strong>developer.fingerspot.io</strong></li>
          <li>Buka menu <strong>Device</strong> → Cari Serial Number alat kamu</li>
          <li>Copy <strong>API Token</strong> yang tersedia</li>
          <li>Paste ke form device di atas, klik <strong>Sync Now</strong> untuk uji koneksi</li>
        </ol>
      </div>

      {/* Device cards */}
      {devices.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Cpu className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">Belum ada device terdaftar.</p>
          <button onClick={() => setModal(true)}
            className="mt-3 text-sm text-blue-600 hover:underline">
            Daftarkan device pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {devices.map(device => (
            <DeviceCard
              key={device.id}
              device={device}
              onEdit={d => { setEdit(d); setModal(true) }}
              onDelete={id => setDel(id)}
            />
          ))}
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDel(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Device?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Semua log dari device ini juga akan dihapus.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/devices/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <DeviceModal
      key={editData?.id ?? 'new'}
        open={modalOpen}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
      />
    </AppLayout>
  )
}