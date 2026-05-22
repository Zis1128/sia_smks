import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Calendar, Clock, BookOpen, Users, GraduationCap, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

interface JadwalItem {
  id: number; hari: string
  jam_mulai: string; jam_selesai: string; ruang: string | null
  mata_pelajaran: { id: number; nama: string; kode: string }
  kelas: { id: number; nama: string; jurusan: string }
}
interface TahunOption { id: number; tahun: string; semester: number }
interface Summary {
  total_sesi: number; total_jam: number
  total_kelas: number; total_mapel: number
}
interface Props {
  jadwal: Record<string, JadwalItem[]>
  tahunAkademik: TahunOption[]
  tahunAktifId: number | null
  filters: { tahun_akademik_id?: number }
  summary: Summary
}

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']

const hariColors: Record<string, string> = {
  Senin:  'bg-blue-50 border-blue-200 text-blue-900',
  Selasa: 'bg-violet-50 border-violet-200 text-violet-900',
  Rabu:   'bg-amber-50 border-amber-200 text-amber-900',
  Kamis:  'bg-green-50 border-green-200 text-green-900',
  Jumat:  'bg-rose-50 border-rose-200 text-rose-900',
  Sabtu:  'bg-teal-50 border-teal-200 text-teal-900',
}

const hariHeaderColors: Record<string, string> = {
  Senin:  'bg-blue-600',
  Selasa: 'bg-violet-600',
  Rabu:   'bg-amber-600',
  Kamis:  'bg-green-600',
  Jumat:  'bg-rose-600',
  Sabtu:  'bg-teal-600',
}

export default function JadwalMengajarIndex({
  jadwal, tahunAkademik, tahunAktifId, filters, summary
}: Props) {
  const [selectedTahun, setSelectedTahun] = useState(
    String(filters.tahun_akademik_id ?? tahunAktifId ?? '')
  )

  function loadJadwal() {
    router.get('/guru/jadwal-mengajar', {
      tahun_akademik_id: selectedTahun || undefined,
    }, { preserveState: true, replace: true })
  }

  const totalSesi = Object.values(jadwal).reduce((a, b) => a + b.length, 0)
  const hariAktif = HARI.filter(h => jadwal[h]?.length > 0)

  return (
    <AppLayout title="Jadwal Mengajar">
      <Head title="Jadwal Mengajar" />

      <PageHeader
        title="Jadwal Mengajar Saya"
        description="Daftar jadwal mengajar per minggu"
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Sesi/Minggu', value: summary.total_sesi,  icon: Calendar,      color: 'bg-blue-50 text-blue-600'   },
          { label: 'Total Jam/Minggu',  value: `${summary.total_jam} jam`, icon: Clock,  color: 'bg-violet-50 text-violet-600'},
          { label: 'Kelas Diajar',      value: summary.total_kelas, icon: Users,         color: 'bg-green-50 text-green-600' },
          { label: 'Mata Pelajaran',    value: summary.total_mapel, icon: BookOpen,      color: 'bg-amber-50 text-amber-600' },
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

      {/* Filter Tahun */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 mb-6">
        <div className="flex gap-3 items-end">
          <div className="flex-1 max-w-xs">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">Tahun Akademik</label>
            <select value={selectedTahun} onChange={e => setSelectedTahun(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white dark:bg-gray-700">
              {tahunAkademik.map(t => (
                <option key={t.id} value={t.id}>
                  {t.tahun} — Sem {t.semester === 1 ? 'Ganjil' : 'Genap'}
                </option>
              ))}
            </select>
          </div>
          <button onClick={loadJadwal}
            className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Tampilkan
          </button>
        </div>
      </div>

      {/* Jadwal */}
      {totalSesi === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-16 text-center">
          <Calendar className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">Belum ada jadwal mengajar</p>
          <p className="text-gray-400 text-xs mt-1">Jadwal ditentukan oleh admin sekolah</p>
        </div>
      ) : (
        <div className="space-y-4">
          {HARI.map(hari => {
            const items = jadwal[hari] ?? []
            if (items.length === 0) return null

            return (
              <div key={hari} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                {/* Header hari */}
                <div className={cn('flex items-center justify-between px-4 py-2.5', hariHeaderColors[hari])}>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{hari}</span>
                    <span className="text-xs text-white/70">{items.length} sesi</span>
                  </div>
                  <span className="text-xs text-white/70">
                    {items.reduce((a, j) => {
                      const m = new Date(`2000-01-01T${j.jam_mulai}`)
                      const s = new Date(`2000-01-01T${j.jam_selesai}`)
                      return a + (s.getTime() - m.getTime()) / 3600000
                    }, 0).toFixed(1)} jam
                  </span>
                </div>

                {/* Items */}
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {items.map(item => (
                    <div key={item.id}
                      className={cn(
                        'rounded-xl border p-4 flex flex-col gap-2',
                        hariColors[hari]
                      )}>
                      {/* Jam */}
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 opacity-60" />
                        <span className="text-xs font-semibold">
                          {item.jam_mulai} – {item.jam_selesai}
                        </span>
                      </div>

                      {/* Mata Pelajaran */}
                      <div>
                        <p className="text-sm font-bold leading-tight">{item.mata_pelajaran.nama}</p>
                        <p className="text-xs opacity-60 mt-0.5">[{item.mata_pelajaran.kode}]</p>
                      </div>

                      {/* Kelas */}
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 opacity-60" />
                        <div>
                          <span className="text-xs font-semibold">{item.kelas.nama}</span>
                          <span className="text-xs opacity-60 ml-1">({item.kelas.jurusan})</span>
                        </div>
                      </div>

                      {/* Ruang */}
                      {item.ruang && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 opacity-60" />
                          <span className="text-xs">{item.ruang}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AppLayout>
  )
}
