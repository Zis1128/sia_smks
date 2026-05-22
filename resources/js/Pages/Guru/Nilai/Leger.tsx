import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Lock, Trophy, TrendingUp, BookOpen, Users, FileDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MapelItem    { id: number; nama: string; kode: string }
interface SiswaLeger {
  siswa_id: number; nama: string; nis: string
  mapel_nilai: { mata_pelajaran_id: number; nilai_akhir: number | null; predikat: string | null; status: string }[]
  rata_rata:   number | null; predikat: string | null; peringkat: number | string
}
interface Props {
  kelas:      { id: number; nama: string; jurusan: string } | null
  leger:      SiswaLeger[]
  mapelList:  MapelItem[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  semester:   number
}

const predikatColor: Record<string, string> = {
  A: 'bg-green-100 text-green-700',
  B: 'bg-blue-100 text-blue-700',
  C: 'bg-amber-100 text-amber-700',
  D: 'bg-red-100 text-red-700',
}

export default function LegerNilai({ kelas, leger, mapelList, tahunAktif, semester }: Props) {
  const [showFinalize, setShowFinalize] = useState(false)
  const [processing,   setProcessing]  = useState(false)

  const semLabel    = semester === 1 ? 'Ganjil' : 'Genap'
  const totalSiswa  = leger.length
  const sudahNilai  = leger.filter(s => s.rata_rata !== null).length
  const avgKelas    = leger.filter(s => s.rata_rata).length > 0
    ? Math.round(leger.filter(s => s.rata_rata).reduce((a, s) => a + (s.rata_rata ?? 0), 0) / leger.filter(s => s.rata_rata).length * 100) / 100
    : null

  function handleFinalize() {
    if (!kelas || !tahunAktif) return
    setProcessing(true)
    router.post('/wali-kelas/nilai/finalize', {
      kelas_id:          kelas.id,
      tahun_akademik_id: tahunAktif.id,
      semester,
    }, {
      onFinish: () => { setProcessing(false); setShowFinalize(false) },
    })
  }

  return (
    <AppLayout title="Leger Nilai">
      <Head title="Leger Nilai" />

      <PageHeader
  title="Leger Nilai"
  description={`${kelas?.nama ?? ''} · Semester ${semLabel} ${tahunAktif?.tahun ?? ''}`}
  actions={
    kelas && (
      <div className="flex items-center gap-2">
        {/* ✅ Tambah tombol Export PDF */}
        
        <a
          href={`/wali-kelas/nilai/export-pdf?kelas_id=${kelas.id}&semester=${semester}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 h-9 px-4 rounded-xl border border-red-300 text-red-700 bg-red-50 hover:bg-red-100 text-sm font-medium">
          <FileDown className="w-4 h-4" /> Export PDF
        </a>

        {/* Finalisasi tetap sama */}
        <button onClick={() => setShowFinalize(true)}
          className="flex items-center gap-2 h-9 px-4 rounded-xl border border-amber-300 text-amber-700 bg-amber-50 hover:bg-amber-100 text-sm font-medium">
          <Lock className="w-4 h-4" /> Finalisasi Nilai
        </button>
      </div>
          )
        }
        />

      {!kelas ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 p-16 text-center">
          <p className="text-gray-400 text-sm">Anda belum ditugaskan sebagai wali kelas.</p>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total Siswa',   value: totalSiswa,                      icon: Users,      color: 'bg-blue-50 text-blue-600'   },
              { label: 'Sudah Dinilai', value: sudahNilai,                      icon: BookOpen,   color: 'bg-green-50 text-green-600' },
              { label: 'Rata Kelas',    value: avgKelas ?? '-',                 icon: TrendingUp, color: 'bg-violet-50 text-violet-600'},
              { label: 'Jumlah Mapel',  value: mapelList.length,                icon: BookOpen,   color: 'bg-amber-50 text-amber-600' },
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

          {/* Tabel Leger */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 sticky left-0 bg-gray-50 dark:bg-gray-700/50 z-10">No</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 sticky left-8 bg-gray-50 dark:bg-gray-700/50 z-10 min-w-[180px]">Nama Siswa</th>
                    {mapelList.map(m => (
                      <th key={m.id} className="text-center text-xs font-semibold text-gray-500 uppercase px-3 py-3 min-w-[80px]">
                        <div className="flex flex-col items-center">
                          <span>{m.kode}</span>
                        </div>
                      </th>
                    ))}
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Rata-rata</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">Pred</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase px-4 py-3">
                      <Trophy className="w-3.5 h-3.5 inline text-amber-500" />
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                  {leger.length === 0 ? (
                    <tr>
                      <td colSpan={mapelList.length + 5} className="text-center py-12 text-gray-400 text-sm">
                        Belum ada data nilai.
                      </td>
                    </tr>
                  ) : leger.map((siswa, idx) => (
                    <tr key={siswa.siswa_id} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                      <td className="px-4 py-2.5 text-sm text-gray-400 sticky left-0 bg-white dark:bg-gray-800">{idx + 1}</td>
                      <td className="px-4 py-2.5 sticky left-8 bg-white dark:bg-gray-800 z-10">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{siswa.nama}</p>
                        <p className="text-xs text-gray-400">{siswa.nis}</p>
                      </td>
                      {mapelList.map(m => {
                        const nilaiMapel = siswa.mapel_nilai.find(n => n.mata_pelajaran_id === m.id)
                        const na         = nilaiMapel?.nilai_akhir
                        const pred       = nilaiMapel?.predikat
                        return (
                          <td key={m.id} className="px-3 py-2.5 text-center">
                            {na !== null && na !== undefined ? (
                              <div className="flex flex-col items-center">
                                <span className="text-sm font-semibold text-gray-900 dark:text-white">{na}</span>
                                {pred && (
                                  <span className={cn('text-[10px] font-medium px-1.5 rounded-full', predikatColor[pred] ?? '')}>
                                    {pred}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </td>
                        )
                      })}
                      <td className="px-4 py-2.5 text-center">
                        {siswa.rata_rata !== null ? (
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{siswa.rata_rata}</span>
                        ) : <span className="text-gray-300 text-xs">—</span>}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {siswa.predikat && (
                          <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full', predikatColor[siswa.predikat] ?? '')}>
                            {siswa.predikat}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        {siswa.peringkat !== '-' && siswa.peringkat !== 0 ? (
                          <span className={cn(
                            'text-xs font-bold',
                            siswa.peringkat === 1 ? 'text-amber-500' :
                            siswa.peringkat === 2 ? 'text-gray-400'  :
                            siswa.peringkat === 3 ? 'text-orange-500': 'text-gray-500'
                          )}>
                            {siswa.peringkat === 1 ? '🥇' : siswa.peringkat === 2 ? '🥈' : siswa.peringkat === 3 ? '🥉' : `#${siswa.peringkat}`}
                          </span>
                        ) : <span className="text-gray-300 text-xs">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mapel legend */}
            {mapelList.length > 0 && (
              <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                <p className="text-xs text-gray-500 font-medium mb-2">Keterangan Kode Mapel:</p>
                <div className="flex flex-wrap gap-2">
                  {mapelList.map(m => (
                    <span key={m.id} className="text-xs text-gray-600 dark:text-gray-400">
                      <span className="font-semibold">{m.kode}</span> = {m.nama}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Modal Finalisasi */}
      {showFinalize && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowFinalize(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <Lock className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Finalisasi Nilai?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Semua nilai <strong>draft</strong> akan dikunci menjadi <strong>final</strong>. Nilai yang sudah final tidak bisa diubah oleh guru.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowFinalize(false)}
                className="flex-1 h-10 rounded-xl border border-gray-300 text-sm font-medium hover:bg-gray-50">
                Batal
              </button>
              <button onClick={handleFinalize} disabled={processing}
                className="flex-1 h-10 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
                {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                Ya, Finalisasi
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}