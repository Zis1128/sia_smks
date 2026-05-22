import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  RefreshCw, Play, Filter, X,
  CheckCircle2, Clock, AlertCircle, Activity,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PaginatedData } from '@/types'

interface DeviceOption { id: number; nama_device: string; device_sn: string }
interface LogItem {
  id: number; uid_kartu: string
  waktu: string; processed: boolean
  process_note: string | null
  device: { id: number; nama_device: string; device_sn: string }
}
interface Summary {
  total: number; processed: number; unprocessed: number; today: number
}
interface Props {
  logs: PaginatedData<LogItem>
  devices: DeviceOption[]
  filters: Record<string, string>
  summary: Summary
}

export default function FingerspotLogIndex({ logs, devices, filters, summary }: Props) {
  const [filterDevice, setFilterDevice] = useState(filters.device_id ?? '')
  const [filterProc,   setFilterProc]   = useState(filters.processed ?? '')
  const [filterDate,   setFilterDate]   = useState(filters.tanggal ?? '')
  const [processing,   setProcessing]   = useState(false)
  const [syncing,      setSyncing]      = useState(false)

  function applyFilter() {
    router.get('/superadmin/fingerspot-log', {
      device_id:  filterDevice || undefined,
      processed:  filterProc !== '' ? filterProc : undefined,
      tanggal:    filterDate || undefined,
    }, { preserveState: true, replace: true })
  }

  function handleProcessAll() {
    setProcessing(true)
    router.post('/superadmin/fingerspot-log/process-all', {}, {
      onFinish: () => setProcessing(false),
    })
  }

  function handleSyncManual() {
    setSyncing(true)
    router.post('/superadmin/fingerspot-log/sync', {}, {
      onFinish: () => setSyncing(false),
    })
  }

  return (
    <AppLayout title="Log Fingerspot">
      <Head title="Log Fingerspot" />

      <PageHeader
        title="Log Fingerspot"
        description="Monitor raw log dari alat absensi RFID"
        actions={
          <div className="flex gap-2">
            <button onClick={handleSyncManual} disabled={syncing}
              className="flex items-center gap-2 h-9 px-3 rounded-lg border border-gray-300 text-gray-700 text-sm font-medium hover:bg-gray-50 disabled:opacity-50">
              <RefreshCw className={cn('w-4 h-4', syncing && 'animate-spin')} />
              Sync Sekarang
            </button>
            <button onClick={handleProcessAll} disabled={processing}
              className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50">
              <Play className={cn('w-4 h-4', processing && 'animate-pulse')} />
              Proses Log
            </button>
          </div>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Log',      value: summary.total,       color: 'text-gray-600 bg-gray-100',   icon: Activity },
          { label: 'Log Hari Ini',   value: summary.today,       color: 'text-blue-600 bg-blue-50',    icon: Clock },
          { label: 'Sudah Diproses', value: summary.processed,   color: 'text-green-600 bg-green-50',  icon: CheckCircle2 },
          { label: 'Belum Diproses', value: summary.unprocessed, color: 'text-amber-600 bg-amber-50',  icon: AlertCircle },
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

      {/* Alur info */}
      <div className="mb-6 p-4 rounded-xl bg-gray-50 border border-gray-200">
        <p className="text-xs font-semibold text-gray-600 mb-2">Alur data absensi RFID:</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
          {[
            { label: 'Tap kartu RFID', color: 'bg-blue-100 text-blue-700' },
            { label: 'Alat Revo W-202BNC', color: 'bg-violet-100 text-violet-700' },
            { label: 'API fingerspot.io', color: 'bg-amber-100 text-amber-700' },
            { label: 'fingerspot_log (raw)', color: 'bg-orange-100 text-orange-700' },
            { label: 'Proses → Absensi', color: 'bg-green-100 text-green-700' },
            { label: 'Notif WA / Dashboard', color: 'bg-teal-100 text-teal-700' },
          ].map((step, i, arr) => (
            <span key={step.label} className="flex items-center gap-1.5">
              <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', step.color)}>
                {step.label}
              </span>
              {i < arr.length - 1 && <span className="text-gray-300">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <input type="date" value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          <select value={filterDevice} onChange={e => setFilterDevice(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Device</option>
            {devices.map(d => (
              <option key={d.id} value={d.id}>{d.nama_device}</option>
            ))}
          </select>
          <select value={filterProc} onChange={e => setFilterProc(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Status</option>
            <option value="1">Sudah Diproses</option>
            <option value="0">Belum Diproses</option>
          </select>
          <button onClick={applyFilter}
            className="h-9 px-4 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" /> Filter
          </button>
          {(filters.device_id || filters.processed || filters.tanggal) && (
            <button onClick={() => {
              setFilterDevice(''); setFilterProc(''); setFilterDate('')
              router.get('/superadmin/fingerspot-log', {}, { preserveState: true })
            }} className="h-9 px-3 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
              <X className="w-3.5 h-3.5" /> Reset
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">#</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">UID Kartu</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Waktu</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Device</th>
                <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden lg:table-cell">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-sm">
                    Belum ada log. Pastikan device sudah dikonfigurasi dan sync.
                  </td>
                </tr>
              ) : (
                logs.data.map((log, idx) => (
                  <tr key={log.id} className={cn(
                    'transition-colors',
                    log.processed ? 'hover:bg-gray-50/50' : 'bg-amber-50/30 hover:bg-amber-50/50'
                  )}>
                    <td className="px-4 py-2.5 text-sm text-gray-400">
                      {(logs.meta.current_page - 1) * logs.meta.per_page + idx + 1}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="font-mono text-sm font-medium text-gray-900 tracking-wider">
                        {log.uid_kartu}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-sm text-gray-600">
                      {new Date(log.waktu).toLocaleString('id-ID', {
                        day: '2-digit', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-2.5 hidden md:table-cell">
                      <p className="text-xs text-gray-600">{log.device?.nama_device}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{log.device?.device_sn}</p>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {log.processed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Diproses
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
                          <Clock className="w-3 h-3" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 hidden lg:table-cell text-xs text-gray-500">
                      {log.process_note ?? '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {logs.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              {logs.meta.from}–{logs.meta.to} dari {logs.meta.total} log
            </p>
            <div className="flex gap-1">
              {logs.links.prev && (
                <button onClick={() => router.get(logs.links.prev!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {logs.links.next && (
                <button onClick={() => router.get(logs.links.next!)}
                  className="h-8 px-3 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
