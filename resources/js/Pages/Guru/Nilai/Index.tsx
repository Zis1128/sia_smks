import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { BookOpen, Users, CheckCircle2, Clock, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface JadwalItem {
  kelas_id:          number; kelas_nama:  string; jurusan: string
  mata_pelajaran_id: number; mapel_nama:  string; mapel_kode: string
  total_siswa:       number; sudah_input: number
}
interface Props {
  jadwal:     JadwalItem[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
}

export default function NilaiIndex({ jadwal, tahunAktif }: Props) {
  const semLabel = tahunAktif?.semester === 1 ? 'Ganjil' : 'Genap'

  function openInput(item: JadwalItem) {
    router.get('/guru/nilai/input', {
      kelas_id:          item.kelas_id,
      mata_pelajaran_id: item.mata_pelajaran_id,
    })
  }

  return (
    <AppLayout title="Input Nilai">
      <Head title="Input Nilai" />
      <PageHeader
        title="Input Nilai"
        description={`Tahun ${tahunAktif?.tahun ?? '-'} — Semester ${semLabel}`}
      />

      {jadwal.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-16 text-center">
          <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 text-sm font-medium">Belum ada jadwal mengajar.</p>
          <p className="text-gray-400 text-xs mt-1">Jadwal ditentukan oleh admin sekolah.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jadwal.map((item, idx) => {
            const pct     = item.total_siswa > 0 ? Math.round((item.sudah_input / item.total_siswa) * 100) : 0
            const isDone  = pct === 100
            const isStart = pct > 0 && pct < 100

            return (
              <button key={idx} onClick={() => openInput(item)}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5 text-left hover:shadow-md hover:border-blue-200 dark:hover:border-blue-700 transition-all group">

                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className={cn(
                    'text-xs font-medium px-2.5 py-1 rounded-full',
                    isDone  ? 'bg-green-100 text-green-700' :
                    isStart ? 'bg-amber-100 text-amber-700' :
                              'bg-gray-100 text-gray-500'
                  )}>
                    {isDone ? 'Selesai' : isStart ? 'Sebagian' : 'Belum Input'}
                  </span>
                </div>

                {/* Mapel & Kelas */}
                <div className="mb-3">
                  <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                    {item.mapel_nama}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">[{item.mapel_kode}]</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Users className="w-3.5 h-3.5 text-gray-400" />
                    <span className="text-xs text-gray-500">
                      {item.kelas_nama} · {item.jurusan}
                    </span>
                  </div>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-gray-500">
                      {item.sudah_input}/{item.total_siswa} siswa
                    </span>
                    <span className={cn(
                      'text-xs font-semibold',
                      isDone ? 'text-green-600' : isStart ? 'text-amber-600' : 'text-gray-400'
                    )}>{pct}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className={cn(
                      'h-full rounded-full transition-all',
                      isDone ? 'bg-green-500' : isStart ? 'bg-amber-500' : 'bg-gray-300'
                    )} style={{ width: `${pct}%` }} />
                  </div>
                </div>

                {/* Action */}
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-blue-600 group-hover:text-blue-700">
                    {isDone ? 'Lihat / Edit Nilai' : 'Input Nilai'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            )
          })}
        </div>
      )}
    </AppLayout>
  )
}