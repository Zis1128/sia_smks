import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  ClipboardCheck, X, Pencil, AlertCircle,
  CheckCircle2, Clock, Heart, FileX,
  Calendar, Filter, UserX, RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface KelasOption  { id: number; nama: string; jurusan: string }
interface AbsensiItem {
  id: number; siswa_id: number; nama: string; nis: string
  jam_masuk: string | null; jam_keluar: string | null
  status: 'hadir' | 'terlambat' | 'izin' | 'sakit' | 'alfa'
  status_label: string; status_color: string; keterangan: string | null
}
interface Summary {
  hadir: number; terlambat: number; izin: number
  sakit: number; alfa: number; total: number
}
interface Props {
  absensi: AbsensiItem[]
  summary: Summary
  kelas: KelasOption[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  filters: { tanggal?: string; kelas_id?: string }
  base_url:   string
}

const statusConfig = {
  hadir:     { label: 'Hadir',     color: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  terlambat: { label: 'Terlambat', color: 'bg-amber-100 text-amber-700',  icon: Clock },
  izin:      { label: 'Izin',      color: 'bg-blue-100 text-blue-700',    icon: FileX },
  sakit:     { label: 'Sakit',     color: 'bg-violet-100 text-violet-700',icon: Heart },
  alfa:      { label: 'Alfa',      color: 'bg-red-100 text-red-700',      icon: AlertCircle },
}

// ─── Modal Edit Absensi ───────────────────────────────────────────────────────
function EditModal({ open, onClose, data, tanggal, base_url }: {
  open: boolean; onClose: () => void
  data: AbsensiItem | null; tanggal: string
  base_url: string
}) {
  const [form, setForm] = useState({
    status:     data?.status ?? 'hadir',
    jam_masuk:  data?.jam_masuk ?? '',
    jam_keluar: data?.jam_keluar ?? '',
    keterangan: data?.keterangan ?? '',
  })
  const [processing, setProc] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    if (data?.id) {
      router.patch(`${base_url}${data.id}`, form, {
        onSuccess: () => { setProc(false); onClose() },
        onFinish:  () => setProc(false),
      })
    } else {
      router.post(base_url, {
        ...form,
        siswa_id: data?.siswa_id,
        tanggal,
      }, {
        onSuccess: () => { setProc(false); onClose() },
        onFinish:  () => setProc(false),
      })
    }
  }

  if (!open || !data) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Edit Absensi</h2>
            <p className="text-xs text-gray-500 mt-0.5">{data.nama} — {tanggal}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(statusConfig) as Array<keyof typeof statusConfig>).map(s => (
                <button key={s} type="button"
                  onClick={() => setForm(f => ({ ...f, status: s }))}
                  className={cn(
                    'h-9 rounded-lg border text-xs font-medium transition-all',
                    form.status === s
                      ? cn('border-transparent', statusConfig[s].color)
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  )}>
                  {statusConfig[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Jam */}
          {(form.status === 'hadir' || form.status === 'terlambat') && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Masuk</label>
                <input type="time" value={form.jam_masuk}
                  onChange={e => setForm(f => ({ ...f, jam_masuk: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Keluar</label>
                <input type="time" value={form.jam_keluar}
                  onChange={e => setForm(f => ({ ...f, jam_keluar: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
              </div>
            </div>
          )}

          {/* Keterangan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Keterangan</label>
            <input type="text" value={form.keterangan}
              onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
              placeholder="Opsional..."
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AbsensiSiswaIndex({ absensi, summary, kelas, tahunAktif, filters, base_url }: Props) {
  const [selectedKelas, setKelas]   = useState(filters.kelas_id ?? '')
  const [selectedDate,  setDate]    = useState(filters.tanggal ?? new Date().toISOString().split('T')[0])
  const [editData,      setEdit]    = useState<AbsensiItem | null>(null)
  const [editOpen,      setEditOpen]= useState(false)
  const [markingAlfa,   setMarking] = useState(false)

  function loadAbsensi() {
    if (!selectedKelas) return
    router.get(base_url, {
      kelas_id: selectedKelas,
      tanggal:  selectedDate,
    }, { preserveState: true, replace: true })
  }

  function handleMarkAlfa() {
    if (!selectedKelas) return
    if (!confirm('Tandai semua siswa yang belum tercatat sebagai Alfa?')) return
    setMarking(true)
    router.post(base_url, {
      kelas_id: selectedKelas,
      tanggal:  selectedDate,
    }, { onFinish: () => setMarking(false) })
  }

  const selectedKelasObj = kelas.find(k => String(k.id) === String(selectedKelas))

  const pctHadir = summary.total > 0
    ? Math.round(((summary.hadir + summary.terlambat) / summary.total) * 100)
    : 0

  return (
    <AppLayout title="Absensi Siswa">
      <Head title="Absensi Siswa" />

      <PageHeader
        title="Rekap Absensi Siswa"
        description="Monitor dan kelola absensi siswa harian"
      />

      {/* Filter */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Tanggal</label>
            <input type="date" value={selectedDate}
              onChange={e => setDate(e.target.value)}
              className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>
          <div className="flex-1 min-w-40">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Kelas</label>
            <select value={selectedKelas} onChange={e => setKelas(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              <option value="">-- Pilih Kelas --</option>
              {kelas.map(k => (
                <option key={k.id} value={k.id}>{k.nama} ({k.jurusan})</option>
              ))}
            </select>
          </div>
          <button onClick={loadAbsensi} disabled={!selectedKelas}
            className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-40 flex items-center gap-2">
            <Filter className="w-4 h-4" /> Tampilkan
          </button>
          {selectedKelas && (
            <button onClick={handleMarkAlfa} disabled={markingAlfa}
              className="h-10 px-4 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-sm font-medium disabled:opacity-40 flex items-center gap-2">
              <UserX className={cn('w-4 h-4', markingAlfa && 'animate-pulse')} />
              Mark Alfa
            </button>
          )}
        </div>
      </div>

      {absensi.length > 0 || summary.total > 0 ? (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
            {(Object.keys(statusConfig) as Array<keyof typeof statusConfig>).map(s => {
              const cfg = statusConfig[s]
              const Icon = cfg.icon
              return (
                <div key={s} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', cfg.color)}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs text-gray-500">{cfg.label}</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{summary[s]}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {summary.total > 0 ? Math.round((summary[s] / summary.total) * 100) : 0}%
                  </p>
                </div>
              )
            })}
          </div>

          {/* Progress bar kehadiran */}
          <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {selectedKelasObj?.nama} — {new Date(selectedDate).toLocaleDateString('id-ID', { weekday:'long', day:'2-digit', month:'long', year:'numeric' })}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {summary.hadir + summary.terlambat} hadir dari {summary.total} siswa
                </p>
              </div>
              <span className={cn(
                'text-lg font-bold',
                pctHadir >= 90 ? 'text-green-600' : pctHadir >= 75 ? 'text-amber-600' : 'text-red-600'
              )}>
                {pctHadir}%
              </span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500 bg-green-500"
                style={{ width: `${pctHadir}%` }} />
            </div>
          </div>

          {/* Tabel absensi */}
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">
                Detail Absensi — {summary.total} siswa
              </h3>
              <button
                onClick={() => router.post(base_url, {
                  kelas_id: selectedKelas, tanggal: selectedDate
                })}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 border border-gray-300 rounded-lg px-3 h-8 hover:bg-gray-50">
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-8">#</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Siswa</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Masuk</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Keluar</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Keterangan</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {absensi.map((item, idx) => {
                    const scfg  = statusConfig[item.status]
                    const SIcon = scfg.icon
                    return (
                      <tr key={item.id} className={cn(
                        'transition-colors',
                        item.status === 'alfa'     ? 'bg-red-50/30' :
                        item.status === 'terlambat'? 'bg-amber-50/30' : ''
                      )}>
                        <td className="px-4 py-2.5 text-sm text-gray-400">{idx + 1}</td>
                        <td className="px-4 py-2.5">
                          <p className="text-sm font-medium text-gray-900">{item.nama}</p>
                          <p className="text-xs text-gray-400">{item.nis}</p>
                        </td>
                        <td className="px-4 py-2.5 text-center hidden sm:table-cell">
                          <span className={cn(
                            'text-sm font-mono',
                            item.jam_masuk ? 'text-gray-900' : 'text-gray-300'
                          )}>
                            {item.jam_masuk ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-center hidden sm:table-cell">
                          <span className={cn(
                            'text-sm font-mono',
                            item.jam_keluar ? 'text-gray-900' : 'text-gray-300'
                          )}>
                            {item.jam_keluar ?? '—'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <span className={cn(
                            'inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full',
                            scfg.color
                          )}>
                            <SIcon className="w-3 h-3" />
                            {scfg.label}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 hidden md:table-cell text-xs text-gray-500">
                          {item.keterangan ?? '-'}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <button
                            onClick={() => { setEdit(item); setEditOpen(true) }}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <ClipboardCheck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">
            {selectedKelas ? 'Belum ada data absensi untuk tanggal ini.' : 'Pilih tanggal dan kelas untuk menampilkan absensi.'}
          </p>
          {selectedKelas && (
            <button onClick={handleMarkAlfa}
              className="mt-3 text-sm text-blue-600 hover:underline">
              Generate absensi sekarang
            </button>
          )}
        </div>
      )}

      <EditModal
        open={editOpen}
        onClose={() => { setEditOpen(false); setEdit(null) }}
        data={editData}
        tanggal={selectedDate}
        base_url={base_url} 
      />
    </AppLayout>
  )
}
