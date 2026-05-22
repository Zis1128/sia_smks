import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  UserCheck, Pencil, X, CheckCircle2,
  Clock, Heart, FileX, AlertCircle,
  Filter, UserX, BarChart3,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface AbsensiHarian {
  id: number | null; guru_id: number; nama: string
  email: string; role: string
  jam_masuk: string | null; jam_keluar: string | null
  status: string; status_label: string; keterangan: string | null
}
interface AbsensiBulanan {
  guru_id: number; nama: string; role: string
  hadir: number; terlambat: number; izin: number; sakit: number
  alfa: number; total: number
}
interface Summary {
  hadir: number; terlambat: number; izin: number
  sakit: number; alfa: number; total: number
}
interface Props {
  absensi: (AbsensiHarian | AbsensiBulanan)[]
  summary: Summary
  tahunAktif: { id: number; tahun: string; semester: number } | null
  filters: { tanggal: string; bulan: string | number; tahun: string | number; view: string }
  base_url:   string
}

const statusConfig = {
  hadir:     { label: 'Hadir',     color: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  terlambat: { label: 'Terlambat', color: 'bg-amber-100 text-amber-700',  icon: Clock },
  izin:      { label: 'Izin',      color: 'bg-blue-100 text-blue-700',    icon: FileX },
  sakit:     { label: 'Sakit',     color: 'bg-violet-100 text-violet-700',icon: Heart },
  alfa:      { label: 'Alfa',      color: 'bg-red-100 text-red-700',      icon: AlertCircle },
  belum:     { label: 'Belum',     color: 'bg-gray-100 text-gray-500',    icon: Clock },
}
const roleConfig: Record<string,string> = {
  guru:'bg-blue-100 text-blue-700', wali_kelas:'bg-emerald-100 text-emerald-700',
  waka_kurikulum:'bg-amber-100 text-amber-700', bendahara:'bg-rose-100 text-rose-700',
}
const roleLabel: Record<string,string> = {
  guru:'Guru', wali_kelas:'Wali Kelas', waka_kurikulum:'Waka Kurikulum', bendahara:'Bendahara',
}
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']

function EditModal({ open, onClose, data, tanggal, base_url }: {
  open: boolean; onClose: () => void; data: AbsensiHarian | null; tanggal: string
  base_url: string
}) {
  const [form, setForm] = useState({
    status: data?.status !== 'belum' ? data?.status ?? 'hadir' : 'hadir',
    jam_masuk: data?.jam_masuk ?? '', jam_keluar: data?.jam_keluar ?? '', keterangan: data?.keterangan ?? '',
  })
  const [processing, setProc] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setProc(true)
    const payload = { ...form, guru_id: data?.guru_id, tanggal }
    if (data?.id) {
      router.patch(`${base_url}/${data.id}`, form, {
        onSuccess: () => { setProc(false); onClose() }, onFinish: () => setProc(false),
      })
    } else {
      router.post(base_url, payload, {
        onSuccess: () => { setProc(false); onClose() }, onFinish: () => setProc(false),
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
            <h2 className="text-base font-semibold text-gray-900">Edit Absensi Guru</h2>
            <p className="text-xs text-gray-500 mt-0.5">{data.nama} — {tanggal}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X className="w-5 h-5 text-gray-500" /></button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="grid grid-cols-3 gap-2">
              {(['hadir','terlambat','izin','sakit','alfa'] as const).map(s => (
                <button key={s} type="button" onClick={() => setForm(f => ({ ...f, status: s }))}
                  className={cn('h-9 rounded-lg border text-xs font-medium transition-all',
                    form.status === s ? cn('border-transparent', statusConfig[s].color) : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  )}>{statusConfig[s].label}</button>
              ))}
            </div>
          </div>
          {(form.status === 'hadir' || form.status === 'terlambat') && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Masuk</label>
                <input type="time" value={form.jam_masuk} onChange={e => setForm(f => ({ ...f, jam_masuk: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Keluar</label>
                <input type="time" value={form.jam_keluar} onChange={e => setForm(f => ({ ...f, jam_keluar: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
              </div>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Keterangan</label>
            <input type="text" value={form.keterangan} onChange={e => setForm(f => ({ ...f, keterangan: e.target.value }))}
              placeholder="Opsional..." className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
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

export default function AbsensiGuruIndex({ absensi, summary, tahunAktif, filters, base_url }: Props) {
  const [view,     setView]     = useState(filters.view ?? 'harian')
  const [tanggal,  setTanggal]  = useState(filters.tanggal ?? new Date().toISOString().split('T')[0])
  const [bulan,    setBulan]    = useState(String(filters.bulan ?? new Date().getMonth() + 1))
  const [tahun,    setTahun]    = useState(String(filters.tahun ?? new Date().getFullYear()))
  const [editData, setEdit]     = useState<AbsensiHarian | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [marking,  setMarking]  = useState(false)

  function loadData() {
    router.get(base_url, { view, tanggal, bulan, tahun }, { preserveState: true, replace: true })
  }
  function handleMarkAlfa() {
    if (!confirm('Tandai semua guru yang belum absen sebagai Alfa?')) return
    setMarking(true)
    router.post(`${base_url}/mark-alfa`, { tanggal }, { onFinish: () => setMarking(false) })
  }

  const pctHadir = summary.total > 0 ? Math.round(((summary.hadir + summary.terlambat) / summary.total) * 100) : 0
  const tahunOptions = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i)

  return (
    <AppLayout title="Absensi Guru">
      <Head title="Absensi Guru" />
      <PageHeader title="Rekap Absensi Guru" description="Monitor kehadiran guru dan staff" />

      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex gap-2 mb-4">
          {(['harian','bulanan'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={cn('flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-medium transition-all capitalize',
                view === v ? 'bg-blue-600 text-white' : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
              )}>
              {v === 'harian' ? <><UserCheck className="w-4 h-4" /> Harian</> : <><BarChart3 className="w-4 h-4" /> Bulanan</>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          {view === 'harian' ? (
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Tanggal</label>
              <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)}
                className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Bulan</label>
                <select value={bulan} onChange={e => setBulan(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                  {BULAN.map((b,i) => <option key={i} value={i+1}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Tahun</label>
                <select value={tahun} onChange={e => setTahun(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                  {tahunOptions.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </>
          )}
          <button onClick={loadData} className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2">
            <Filter className="w-4 h-4" /> Tampilkan
          </button>
          {view === 'harian' && (
            <button onClick={handleMarkAlfa} disabled={marking}
              className="h-10 px-4 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 text-sm font-medium disabled:opacity-40 flex items-center gap-2">
              <UserX className={cn('w-4 h-4', marking && 'animate-pulse')} /> Mark Alfa
            </button>
          )}
        </div>
      </div>

      {view === 'harian' && summary.total > 0 && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
            {(['hadir','terlambat','izin','sakit','alfa'] as const).map(s => {
              const cfg = statusConfig[s]; const Icon = cfg.icon
              return (
                <div key={s} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', cfg.color)}><Icon className="w-3.5 h-3.5" /></div>
                    <span className="text-xs text-gray-500">{cfg.label}</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{summary[s]}</p>
                </div>
              )
            })}
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-gray-900">Kehadiran Guru — {new Date(tanggal).toLocaleDateString('id-ID',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})}</p>
              <span className={cn('text-lg font-bold', pctHadir >= 90 ? 'text-green-600' : pctHadir >= 75 ? 'text-amber-600' : 'text-red-600')}>{pctHadir}%</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-green-500 transition-all duration-500" style={{ width: `${pctHadir}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-1.5">{summary.hadir + summary.terlambat} hadir dari {summary.total} guru</p>
          </div>
        </>
      )}

      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900">
            {view === 'harian' ? `Absensi Harian — ${absensi.length} guru` : `Rekap Bulanan — ${BULAN[Number(bulan)-1]} ${tahun}`}
          </h3>
        </div>
        <div className="overflow-x-auto">
          {view === 'harian' ? (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-8">#</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Guru</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Role</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Masuk</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Keluar</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(absensi as AbsensiHarian[]).map((item, idx) => {
                  const scfg = statusConfig[item.status as keyof typeof statusConfig] ?? statusConfig.belum
                  const SIcon = scfg.icon
                  return (
                    <tr key={item.guru_id} className={cn('transition-colors',
                      item.status === 'alfa' ? 'bg-red-50/30' : item.status === 'terlambat' ? 'bg-amber-50/30' : item.status === 'belum' ? 'bg-gray-50/50' : ''
                    )}>
                      <td className="px-4 py-2.5 text-sm text-gray-400">{idx+1}</td>
                      <td className="px-4 py-2.5">
                        <p className="text-sm font-medium text-gray-900">{item.nama}</p>
                        <p className="text-xs text-gray-400">{item.email}</p>
                      </td>
                      <td className="px-4 py-2.5 hidden sm:table-cell">
                        <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full', roleConfig[item.role] ?? 'bg-gray-100 text-gray-600')}>
                          {roleLabel[item.role] ?? item.role}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-center hidden md:table-cell">
                        <span className={cn('text-sm font-mono', item.jam_masuk ? 'text-gray-900' : 'text-gray-300')}>{item.jam_masuk ?? '—'}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center hidden md:table-cell">
                        <span className={cn('text-sm font-mono', item.jam_keluar ? 'text-gray-900' : 'text-gray-300')}>{item.jam_keluar ?? '—'}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full', scfg.color)}>
                          <SIcon className="w-3 h-3" />{scfg.label}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <button onClick={() => { setEdit(item); setEditOpen(true) }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 w-8">#</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Guru</th>
                  <th className="text-center text-xs font-semibold text-green-600 uppercase px-4 py-3">Hadir</th>
                  <th className="text-center text-xs font-semibold text-amber-600 uppercase px-4 py-3">Terlambat</th>
                  <th className="text-center text-xs font-semibold text-blue-600 uppercase px-4 py-3">Izin</th>
                  <th className="text-center text-xs font-semibold text-violet-600 uppercase px-4 py-3">Sakit</th>
                  <th className="text-center text-xs font-semibold text-red-600 uppercase px-4 py-3">Alfa</th>
                  <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">% Hadir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(absensi as AbsensiBulanan[]).map((item, idx) => {
                  const pct = item.total > 0 ? Math.round(((item.hadir + item.terlambat) / item.total) * 100) : 0
                  return (
                    <tr key={item.guru_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-2.5 text-sm text-gray-400">{idx+1}</td>
                      <td className="px-4 py-2.5">
                        <p className="text-sm font-medium text-gray-900">{item.nama}</p>
                        <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded', roleConfig[item.role] ?? 'bg-gray-100 text-gray-600')}>{roleLabel[item.role] ?? item.role}</span>
                      </td>
                      <td className="px-4 py-2.5 text-center"><span className="text-sm font-semibold text-green-700">{item.hadir}</span></td>
                      <td className="px-4 py-2.5 text-center"><span className="text-sm font-semibold text-amber-700">{item.terlambat}</span></td>
                      <td className="px-4 py-2.5 text-center"><span className="text-sm font-semibold text-blue-700">{item.izin}</span></td>
                      <td className="px-4 py-2.5 text-center"><span className="text-sm font-semibold text-violet-700">{item.sakit}</span></td>
                      <td className="px-4 py-2.5 text-center"><span className="text-sm font-semibold text-red-700">{item.alfa}</span></td>
                      <td className="px-4 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-green-500" style={{ width: `${pct}%` }} />
                          </div>
                          <span className={cn('text-xs font-semibold', pct >= 90 ? 'text-green-600' : pct >= 75 ? 'text-amber-600' : 'text-red-600')}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
        {absensi.length === 0 && (
          <div className="text-center py-12">
            <UserCheck className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Belum ada data absensi.</p>
          </div>
        )}
      </div>

      <EditModal open={editOpen} onClose={() => { setEditOpen(false); setEdit(null) }} data={editData} tanggal={tanggal} base_url={base_url}/>
    </AppLayout>
  )
}
