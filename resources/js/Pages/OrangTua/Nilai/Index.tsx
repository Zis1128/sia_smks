import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  GraduationCap, BookOpen, TrendingUp, TrendingDown,
  Award, Lock, ChevronDown, ChevronUp
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NilaiItem {
  id: number; mapel: string; kode: string
  rata_formatif:   number | null
  nilai_sikap:     number | null; predikat_sikap:  string | null; deskripsi_sikap: string | null
  sts:             number | null; sas:             number | null
  nilai_akhir:     number | null; predikat:        string | null
  catatan:         string | null; status:          string
}
interface Rekap {
  rata_rata:        number | null; nilai_tertinggi: number | null
  nilai_terendah:   number | null; total_mapel:     number
  predikat:         string | null
}
interface Props {
  siswa:      { nama: string; nis: string; kelas: string | null; jurusan: string | null } | null
  nilaiList:  NilaiItem[]
  rekap:      Rekap
  tahunAktif: { id: number; tahun: string; semester: number } | null
  semester:   number
}

const predikatConfig: Record<string, { color: string; label: string; bg: string }> = {
  A: { color: 'text-green-700',  label: 'Sangat Baik',      bg: 'bg-green-100'  },
  B: { color: 'text-blue-700',   label: 'Baik',             bg: 'bg-blue-100'   },
  C: { color: 'text-amber-700',  label: 'Cukup',            bg: 'bg-amber-100'  },
  D: { color: 'text-red-700',    label: 'Perlu Bimbingan',  bg: 'bg-red-100'    },
}

function NilaiBar({ nilai, max = 100 }: { nilai: number; max?: number }) {
  const pct   = Math.min((nilai / max) * 100, 100)
  const color = nilai >= 90 ? 'bg-green-500' : nilai >= 75 ? 'bg-blue-500' : nilai >= 60 ? 'bg-amber-500' : 'bg-red-500'
  return (
    <div className="flex items-center gap-2 flex-1">
      <div className="flex-1 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={cn('h-full rounded-full transition-all', color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-sm font-bold text-gray-900 dark:text-white w-10 text-right">{nilai}</span>
    </div>
  )
}

function NilaiCard({ item }: { item: NilaiItem }) {
  const [expanded, setExpanded] = useState(false)
  const pred = item.predikat
  const pcfg = pred ? predikatConfig[pred] : null

  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 rounded-xl border transition-all',
      item.status === 'final'
        ? 'border-green-100 dark:border-green-900'
        : 'border-gray-100 dark:border-gray-700'
    )}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
          <BookOpen className="w-4 h-4 text-blue-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{item.mapel}</p>
          <p className="text-xs text-gray-400">[{item.kode}]</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {item.nilai_akhir !== null ? (
            <>
              <div className="text-right">
                <p className="text-xl font-bold text-gray-900 dark:text-white">{item.nilai_akhir}</p>
              </div>
              {pcfg && (
                <span className={cn('text-xs font-bold px-2 py-1 rounded-xl', pcfg.bg, pcfg.color)}>
                  {pred}
                </span>
              )}
            </>
          ) : (
            <span className="text-xs text-gray-400 italic">Belum ada</span>
          )}
          {item.status === 'final' && (
            <Lock className="w-3.5 h-3.5 text-green-500" />
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {/* Detail */}
      {expanded && (
        <div className="px-4 pb-4 pt-3 border-t border-gray-50 dark:border-gray-700/50 space-y-3">

          {/* Komponen Nilai */}
          <div className="space-y-2.5">
            {[
              { label: 'Asesmen Formatif (40%)', nilai: item.rata_formatif,  color: 'text-blue-600'   },
              { label: 'Nilai Sikap (10%)',       nilai: item.nilai_sikap,    color: 'text-violet-600' },
              { label: 'Sumatif Tengah Sem (25%)',nilai: item.sts,            color: 'text-amber-600'  },
              { label: 'Sumatif Akhir Sem (25%)', nilai: item.sas,            color: 'text-green-600'  },
            ].map(c => (
              <div key={c.label} className="flex items-center gap-3">
                <span className={cn('text-xs font-medium w-48 flex-shrink-0', c.color)}>{c.label}</span>
                {c.nilai !== null && c.nilai !== undefined ? (
                  <NilaiBar nilai={c.nilai} />
                ) : (
                  <span className="text-xs text-gray-400 italic">Belum diisi</span>
                )}
              </div>
            ))}
          </div>

          {/* Nilai Sikap Predikat */}
          {item.predikat_sikap && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Predikat Sikap:</span>
              <span className={cn(
                'text-xs font-semibold px-2 py-0.5 rounded-full',
                predikatConfig[item.predikat_sikap]?.bg ?? 'bg-gray-100',
                predikatConfig[item.predikat_sikap]?.color ?? 'text-gray-700'
              )}>
                {item.predikat_sikap} — {predikatConfig[item.predikat_sikap]?.label}
              </span>
            </div>
          )}

          {/* Deskripsi Sikap */}
          {item.deskripsi_sikap && (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg px-3 py-2">
              <p className="text-xs text-gray-500 mb-0.5">Deskripsi Sikap:</p>
              <p className="text-xs text-gray-700 dark:text-gray-300">{item.deskripsi_sikap}</p>
            </div>
          )}

          {/* Nilai Akhir */}
          {item.nilai_akhir !== null && (
            <div className={cn(
              'rounded-xl p-3 flex items-center justify-between',
              pcfg ? `${pcfg.bg}/30` : 'bg-gray-50 dark:bg-gray-700/50'
            )}>
              <div>
                <p className="text-xs text-gray-500">Nilai Akhir</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{item.nilai_akhir}</p>
              </div>
              {pcfg && pred && (
                <div className="text-right">
                  <span className={cn('text-2xl font-bold', pcfg.color)}>{pred}</span>
                  <p className="text-xs text-gray-400 mt-0.5">{pcfg.label}</p>
                </div>
              )}
            </div>
          )}

          {/* Catatan Guru */}
          {item.catatan && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg px-3 py-2">
              <p className="text-xs text-blue-600 font-medium mb-0.5">Catatan Guru:</p>
              <p className="text-xs text-blue-700 dark:text-blue-300">{item.catatan}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function NilaiOrangTua({ siswa, nilaiList, rekap, tahunAktif, semester }: Props) {
  const semLabel = semester === 1 ? 'Ganjil' : 'Genap'

  return (
    <AppLayout title="Nilai Anak">
      <Head title="Nilai Anak" />
      <PageHeader
        title="Nilai Anak"
        description={`Semester ${semLabel} — T.A. ${tahunAktif?.tahun ?? '-'}`}
      />

      {!siswa ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 p-16 text-center">
          <GraduationCap className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Data anak tidak ditemukan.</p>
        </div>
      ) : (
        <>
          {/* Info Siswa */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-5 mb-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <GraduationCap className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white text-lg font-bold">{siswa.nama}</p>
              <p className="text-blue-200 text-sm">{siswa.kelas} · {siswa.jurusan}</p>
              <p className="text-blue-300 text-xs mt-0.5">NIS: {siswa.nis}</p>
            </div>
            {rekap.rata_rata && (
              <div className="text-right">
                <p className="text-white text-3xl font-bold">{rekap.rata_rata}</p>
                {rekap.predikat && (
                  <span className={cn(
                    'text-sm font-bold px-3 py-1 rounded-full',
                    predikatConfig[rekap.predikat]?.bg ?? 'bg-white/20',
                    predikatConfig[rekap.predikat]?.color ?? 'text-white'
                  )}>
                    {rekap.predikat} — {predikatConfig[rekap.predikat]?.label}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Rekap Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Total Mapel',    value: rekap.total_mapel,    icon: BookOpen,      color: 'bg-blue-50 text-blue-600'    },
              { label: 'Rata-rata',      value: rekap.rata_rata ?? '-', icon: Award,        color: 'bg-violet-50 text-violet-600'},
              { label: 'Nilai Tertinggi',value: rekap.nilai_tertinggi ?? '-', icon: TrendingUp, color: 'bg-green-50 text-green-600'},
              { label: 'Nilai Terendah', value: rekap.nilai_terendah ?? '-', icon: TrendingDown,color: 'bg-amber-50 text-amber-600'},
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

          {/* Daftar Nilai per Mapel */}
          {nilaiList.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-12 text-center">
              <BookOpen className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Belum ada data nilai semester ini.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {nilaiList.map(item => (
                <NilaiCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </AppLayout>
  )
}