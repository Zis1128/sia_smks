import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Plus, Pencil, Trash2, X, Copy, Calendar, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Kelas        { id: number; nama: string; jurusan: string }
interface MapelOption  { id: number; kode: string; nama: string; jenis: string }
interface GuruOption   { id: number; name: string }
interface TahunOption  { id: number; tahun: string; semester: number }
interface JadwalItem {
  id: number; hari: string
  jam_mulai: string; jam_selesai: string; ruang: string | null
  mata_pelajaran: { id: number; nama: string; kode: string }
  guru: { id: number; name: string }
}

interface Props {
  jadwal: Record<string, JadwalItem[]>
  kelas: Kelas[]
  mapel: MapelOption[]
  guru: GuruOption[]
  tahunAkademik: TahunOption[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  filters: { kelas_id?: string; tahun_akademik_id?: string }
}

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']

const mapelColors = [
  'bg-blue-50 border-blue-200 text-blue-800',
  'bg-violet-50 border-violet-200 text-violet-800',
  'bg-amber-50 border-amber-200 text-amber-800',
  'bg-green-50 border-green-200 text-green-800',
  'bg-rose-50 border-rose-200 text-rose-800',
  'bg-cyan-50 border-cyan-200 text-cyan-800',
  'bg-teal-50 border-teal-200 text-teal-800',
  'bg-orange-50 border-orange-200 text-orange-800',
]

// ─── Modal Form Jadwal ────────────────────────────────────────────────────────
function JadwalModal({ open, onClose, data, kelas, mapel, guru, tahunAkademik, defaultKelasId, defaultTahunId, defaultHari }: {
  open: boolean; onClose: () => void; data?: JadwalItem | null
  kelas: Kelas[]; mapel: MapelOption[]; guru: GuruOption[]
  tahunAkademik: TahunOption[]
  defaultKelasId?: string; defaultTahunId?: string; defaultHari?: string
}) {
  const isEdit = !!data
  const [form, setForm] = useState({
    kelas_id:          defaultKelasId ?? '',
    mata_pelajaran_id: data ? String(data.mata_pelajaran.id) : '',
    guru_id:           data ? String(data.guru.id) : '',
    tahun_akademik_id: defaultTahunId ?? '',
    hari:              data?.hari ?? defaultHari ?? 'Senin',
    jam_mulai:         data?.jam_mulai ?? '07:00',
    jam_selesai:       data?.jam_selesai ?? '08:30',
    ruang:             data?.ruang ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setProc(true)
    const url    = isEdit ? `/superadmin/jadwal/${data!.id}` : '/superadmin/jadwal'
    const method = isEdit ? 'patch' : 'post'
    router[method](url, form, {
      onError:   err => { setErrors(err); setProc(false) },
      onSuccess: () => { setProc(false); onClose() },
    })
  }

  // Jam pelajaran standar SMK
  const jamOptions = [
    '07:00','07:45','08:30','09:15','10:00','10:15',
    '11:00','11:45','12:30','13:15','14:00','14:45','15:30',
  ]

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <h2 className="text-base font-semibold text-gray-900">
            {isEdit ? 'Edit Jadwal' : 'Tambah Jadwal'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Kelas & Tahun */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Kelas <span className="text-red-500">*</span></label>
              <select value={form.kelas_id} onChange={e => set('kelas_id', e.target.value)}
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                  errors.kelas_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')}>
                <option value="">-- Pilih --</option>
                {kelas.map(k => <option key={k.id} value={k.id}>{k.nama}</option>)}
              </select>
              {errors.kelas_id && <p className="mt-1 text-xs text-red-600">{errors.kelas_id}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Tahun Akademik <span className="text-red-500">*</span></label>
              <select value={form.tahun_akademik_id} onChange={e => set('tahun_akademik_id', e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
                <option value="">-- Pilih --</option>
                {tahunAkademik.map(t => (
                  <option key={t.id} value={t.id}>{t.tahun} Sem {t.semester}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Hari */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hari <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-3 gap-2">
              {HARI.map(h => (
                <button key={h} type="button" onClick={() => set('hari', h)}
                  className={cn(
                    'h-9 rounded-lg border text-sm font-medium transition-all',
                    form.hari === h
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  )}>{h}</button>
              ))}
            </div>
          </div>

          {/* Jam */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Mulai <span className="text-red-500">*</span></label>
              <select value={form.jam_mulai} onChange={e => set('jam_mulai', e.target.value)}
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                  errors.jam_mulai ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')}>
                {jamOptions.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
              {errors.jam_mulai && <p className="mt-1 text-xs text-red-600">{errors.jam_mulai}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Jam Selesai <span className="text-red-500">*</span></label>
              <select value={form.jam_selesai} onChange={e => set('jam_selesai', e.target.value)}
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                  errors.jam_selesai ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')}>
                {jamOptions.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
              {errors.jam_selesai && <p className="mt-1 text-xs text-red-600">{errors.jam_selesai}</p>}
            </div>
          </div>

          {/* Mata Pelajaran */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Mata Pelajaran <span className="text-red-500">*</span></label>
            <select value={form.mata_pelajaran_id} onChange={e => set('mata_pelajaran_id', e.target.value)}
              className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                errors.mata_pelajaran_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')}>
              <option value="">-- Pilih Mata Pelajaran --</option>
              {mapel.map(m => <option key={m.id} value={m.id}>[{m.kode}] {m.nama}</option>)}
            </select>
            {errors.mata_pelajaran_id && <p className="mt-1 text-xs text-red-600">{errors.mata_pelajaran_id}</p>}
          </div>

          {/* Guru */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Guru Pengampu <span className="text-red-500">*</span></label>
            <select value={form.guru_id} onChange={e => set('guru_id', e.target.value)}
              className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                errors.guru_id ? 'border-red-400' : 'border-gray-300 focus:border-blue-500')}>
              <option value="">-- Pilih Guru --</option>
              {guru.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            {errors.guru_id && <p className="mt-1 text-xs text-red-600">{errors.guru_id}</p>}
          </div>

          {/* Ruang */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Ruang</label>
            <input type="text" value={form.ruang} onChange={e => set('ruang', e.target.value)}
              placeholder="Contoh: R. 12 / Lab Komputer"
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              {isEdit ? 'Simpan' : 'Tambah Jadwal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function JadwalPelajaranIndex({
  jadwal, kelas, mapel, guru, tahunAkademik, tahunAktif, filters,
}: Props) {
  const [selectedKelas, setKelas] = useState(filters.kelas_id ?? '')
  const [selectedTahun, setTahun] = useState(filters.tahun_akademik_id ?? String(tahunAktif?.id ?? ''))
  const [modalOpen,      setModal]  = useState(false)
  const [modalKey, setModalKey] = useState(0)
  const [editData,       setEdit]   = useState<JadwalItem | null>(null)
  const [deleteId,       setDel]    = useState<number | null>(null)
  const [defaultHari,    setDefHari]= useState('Senin')

  function loadJadwal() {
    if (!selectedKelas || !selectedTahun) return
    router.get('/superadmin/jadwal', {
      kelas_id: selectedKelas,
      tahun_akademik_id: selectedTahun,
    }, { preserveState: true, replace: true })
  }

  // Update openAdd
  function openAdd(hari: string) {
  setEdit(null)
  setDefHari(hari)
  setModalKey(k => k + 1)  // ← force remount
  setModal(true)
}

  const selectedKelasObj = kelas.find(k => String(k.id) === String(selectedKelas))
  const totalJadwal = Object.values(jadwal).reduce((a, b) => a + b.length, 0)

  return (
    <AppLayout title="Jadwal Pelajaran">
      <Head title="Jadwal Pelajaran" />

      <PageHeader
        title="Jadwal Pelajaran"
        description="Atur jadwal mengajar per kelas"
        actions={
          <button onClick={() => {
              setEdit(null)
              setDefHari('Senin')
              setModalKey(k => k + 1)  // ← force remount
              setModal(true)
            }}
            className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
            <Plus className="w-4 h-4" /> Tambah Jadwal
          </button>
        }
      />

      {/* Filter selector */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-40">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Tahun Akademik</label>
            <select value={selectedTahun} onChange={e => setTahun(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
              <option value="">-- Pilih Tahun --</option>
              {tahunAkademik.map(t => (
                <option key={t.id} value={t.id}>
                  {t.tahun} — Sem {t.semester === 1 ? 'Ganjil' : 'Genap'}
                </option>
              ))}
            </select>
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
          <button onClick={loadJadwal} disabled={!selectedKelas || !selectedTahun}
            className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-40 flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Tampilkan
          </button>
        </div>
      </div>

      {/* Timetable */}
      {selectedKelasObj && totalJadwal >= 0 && Object.keys(jadwal).length > 0 ? (
        <>
          {/* Header info */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">
                Jadwal Kelas {selectedKelasObj.nama}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                {totalJadwal} sesi per minggu
              </p>
            </div>
          </div>

          {/* Grid per hari */}
          <div className="space-y-3">
            {HARI.map(hari => {
              const items = jadwal[hari] ?? []
              return (
                <div key={hari} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                  {/* Hari header */}
                  <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">{hari}</span>
                      <span className="text-xs text-gray-400">{items.length} sesi</span>
                    </div>
                    <button onClick={() => openAdd(hari)}
                      className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium">
                      <Plus className="w-3.5 h-3.5" /> Tambah
                    </button>
                  </div>

                  {/* Jadwal items */}
                  {items.length === 0 ? (
                    <div className="px-4 py-4 text-xs text-gray-400 italic">
                      Belum ada jadwal — <button onClick={() => openAdd(hari)} className="text-blue-500 hover:underline">tambah sekarang</button>
                    </div>
                  ) : (
                    <div className="p-3 flex flex-wrap gap-2">
                      {items.map((item, i) => (
                        <div key={item.id}
                          className={cn(
                            'relative flex-shrink-0 rounded-xl border p-3 min-w-[160px] max-w-[200px] group',
                            mapelColors[i % mapelColors.length]
                          )}>
                          {/* Jam */}
                          <div className="flex items-center gap-1 mb-1.5">
                            <Clock className="w-3 h-3 opacity-60" />
                            <span className="text-xs font-medium opacity-80">
                              {item.jam_mulai}–{item.jam_selesai}
                            </span>
                          </div>
                          {/* Mapel */}
                          <p className="text-xs font-bold leading-tight mb-0.5">
                            {item.mata_pelajaran.nama}
                          </p>
                          {/* Guru */}
                          <p className="text-[10px] opacity-70 truncate">
                            {item.guru.name}
                          </p>
                          {/* Ruang */}
                          {item.ruang && (
                            <span className="inline-block mt-1 text-[10px] bg-white/50 rounded px-1.5 py-0.5 font-medium">
                              {item.ruang}
                            </span>
                          )}

                          {/* Action buttons (show on hover) */}
                          <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                            <button onClick={() => { setEdit(item); setModal(true) }}
                              className="w-6 h-6 rounded-lg bg-white/80 flex items-center justify-center hover:bg-white shadow-sm">
                              <Pencil className="w-3 h-3 text-gray-600" />
                            </button>
                            <button onClick={() => setDel(item.id)}
                              className="w-6 h-6 rounded-lg bg-white/80 flex items-center justify-center hover:bg-white shadow-sm">
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">Pilih tahun akademik dan kelas</p>
          <p className="text-gray-400 text-xs mt-1">untuk menampilkan jadwal pelajaran</p>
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
            <h3 className="text-base font-semibold text-gray-900 mb-2">Hapus Jadwal?</h3>
            <p className="text-sm text-gray-500 mb-6">Sesi jadwal ini akan dihapus permanen.</p>
            <div className="flex gap-3">
              <button onClick={() => setDel(null)}
                className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
              <button onClick={() => router.delete(`/superadmin/jadwal/${deleteId}`, { onSuccess: () => setDel(null) })}
                className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium">Hapus</button>
            </div>
          </div>
        </div>
      )}

      <JadwalModal
        key={modalKey}
        open={modalOpen}
        onClose={() => { setModal(false); setEdit(null) }}
        data={editData}
        kelas={kelas}
        mapel={mapel}
        guru={guru}
        tahunAkademik={tahunAkademik}
        defaultKelasId={selectedKelas}
        defaultTahunId={selectedTahun}
        defaultHari={defaultHari}
      />
    </AppLayout>
  )
}
