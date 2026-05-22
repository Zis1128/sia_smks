import { Head, router } from '@inertiajs/react'
import { useState, useCallback } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Save, Plus, Trash2, ChevronDown, ChevronUp, BookOpen, Users, Lock } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SiswaRow {
  siswa_id: number; nama: string; nis: string; nilai_id: number | null
  nilai_harian:  number[]; nilai_tugas:   number[]; nilai_praktik: number[]
  rata_formatif: number | null
  nilai_sikap:   number | null; predikat_sikap: string | null; deskripsi_sikap: string | null
  sts:           number | null; sas:           number | null
  nilai_akhir:   number | null; predikat:      string | null
  catatan:       string | null; status:        string
}
interface Props {
  kelas:      { id: number; nama: string; jurusan: string }
  mapel:      { id: number; nama: string; kode: string }
  siswaList:  SiswaRow[]
  tahunAktif: { id: number; tahun: string; semester: number } | null
  semester:   number
}

const predikatColor: Record<string, string> = {
  A: 'bg-green-100 text-green-700',
  B: 'bg-blue-100 text-blue-700',
  C: 'bg-amber-100 text-amber-700',
  D: 'bg-red-100 text-red-700',
}

function getPredikat(nilai: number): string {
  if (nilai >= 90) return 'A'
  if (nilai >= 75) return 'B'
  if (nilai >= 60) return 'C'
  return 'D'
}

function calcFormatif(harian: number[], tugas: number[], praktik: number[]): number | null {
  const components: number[] = []
  if (harian.length  > 0) components.push(harian.reduce((a, b) => a + b, 0) / harian.length)
  if (tugas.length   > 0) components.push(tugas.reduce((a, b) => a + b, 0) / tugas.length)
  if (praktik.length > 0) components.push(praktik.reduce((a, b) => a + b, 0) / praktik.length)
  if (components.length === 0) return null
  return Math.round((components.reduce((a, b) => a + b, 0) / components.length) * 100) / 100
}

function calcNA(formatif: number | null, sikap: number | null, sts: number | null, sas: number | null): number | null {
  if (formatif === null && sikap === null && sts === null && sas === null) return null
  return Math.round(
    ((formatif ?? 0) * 0.40 +
     (sikap    ?? 0) * 0.10 +
     (sts      ?? 0) * 0.25 +
     (sas      ?? 0) * 0.25) * 100
  ) / 100
}

// ─── Row Siswa ────────────────────────────────────────────────────────────────
function SiswaCard({ data, onUpdate }: { data: SiswaRow; onUpdate: (d: SiswaRow) => void }) {
  const [expanded, setExpanded] = useState(false)

  function updateArr(field: 'nilai_harian' | 'nilai_tugas' | 'nilai_praktik', idx: number, val: string) {
    const arr = [...(data[field] as number[])]
    arr[idx]  = val === '' ? 0 : parseFloat(val)
    const newData = { ...data, [field]: arr }
    const f = calcFormatif(newData.nilai_harian, newData.nilai_tugas, newData.nilai_praktik)
    newData.rata_formatif = f
    newData.nilai_akhir   = calcNA(f, newData.nilai_sikap, newData.sts, newData.sas)
    if (newData.nilai_akhir !== null) newData.predikat = getPredikat(newData.nilai_akhir)
    onUpdate(newData)
  }

  function addArr(field: 'nilai_harian' | 'nilai_tugas' | 'nilai_praktik') {
    const arr = [...(data[field] as number[]), 0]
    const newData = { ...data, [field]: arr }
    onUpdate(newData)
  }

  function removeArr(field: 'nilai_harian' | 'nilai_tugas' | 'nilai_praktik', idx: number) {
    const arr = (data[field] as number[]).filter((_, i) => i !== idx)
    const newData = { ...data, [field]: arr }
    const f = calcFormatif(newData.nilai_harian, newData.nilai_tugas, newData.nilai_praktik)
    newData.rata_formatif = f
    newData.nilai_akhir   = calcNA(f, newData.nilai_sikap, newData.sts, newData.sas)
    if (newData.nilai_akhir !== null) newData.predikat = getPredikat(newData.nilai_akhir)
    onUpdate(newData)
  }

  function updateField(field: string, val: string | null) {
    const newData: any = { ...data, [field]: val === '' ? null : val === null ? null : parseFloat(val as string) || val }
    if (['nilai_sikap', 'sts', 'sas'].includes(field)) {
      newData.nilai_akhir = calcNA(newData.rata_formatif, parseFloat(newData.nilai_sikap) || null, parseFloat(newData.sts) || null, parseFloat(newData.sas) || null)
      if (newData.nilai_akhir !== null) newData.predikat = getPredikat(newData.nilai_akhir)
      if (field === 'nilai_sikap' && val) newData.predikat_sikap = getPredikat(parseFloat(val))
    }
    onUpdate(newData)
  }

  const na       = data.nilai_akhir
  const pred     = data.predikat
  const isDraft  = data.status === 'draft' || !data.status

  return (
    <div className={cn(
      'bg-white dark:bg-gray-800 rounded-xl border transition-all',
      data.status === 'final' ? 'border-green-200 dark:border-green-800' : 'border-gray-100 dark:border-gray-700'
    )}>
      {/* Header row */}
      <div className="flex items-center gap-4 px-4 py-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
          <span className="text-xs font-bold text-blue-700 dark:text-blue-400">
            {data.nama.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">{data.nama}</p>
          <p className="text-xs text-gray-400">{data.nis}</p>
        </div>

        {/* Nilai Final*/}
        {data.status === 'final' && (
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
            <Lock className="w-3 h-3" /> Final
        </span>
        )}

        {/* NA Preview */}
        <div className="flex items-center gap-3">
          {na !== null && (
            <div className="text-right">
              <p className="text-lg font-bold text-gray-900 dark:text-white">{na}</p>
              {pred && (
                <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', predikatColor[pred] ?? '')}>
                  {pred}
                </span>
              )}
            </div>
          )}
          {na === null && (
            <span className="text-xs text-gray-400 italic">Belum diisi</span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {/* Expanded form */}
      {expanded && (
        <div className={cn(
            'px-4 pb-4 border-t border-gray-50 dark:border-gray-700/50 pt-4 space-y-4',
            data.status === 'final' && 'pointer-events-none opacity-60'  // ← tambah ini
        )}>

        {/* Banner Final */}
        {data.status === 'final' && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2 flex items-center gap-2">
            <Lock className="w-4 h-4 text-green-600 flex-shrink-0" />
            <p className="text-xs text-green-700 dark:text-green-400 font-medium">
            Nilai sudah difinalisasi oleh Wali Kelas — tidak dapat diubah.
            </p>
        </div>
        )}
          {/* Formatif */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Nilai Harian */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Nilai Harian</label>
                <button type="button" onClick={() => addArr('nilai_harian')}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
                  <Plus className="w-3 h-3" /> Tambah
                </button>
              </div>
              {data.nilai_harian.map((v, i) => (
                <div key={i} className="flex items-center gap-1.5 mb-1.5">
                  <input type="number" min={0} max={100} value={v}
                    onChange={e => updateArr('nilai_harian', i, e.target.value)}
                    className="flex-1 h-8 px-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
                  <button type="button" onClick={() => removeArr('nilai_harian', i)}
                    className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {data.nilai_harian.length === 0 && (
                <p className="text-xs text-gray-400 italic">Belum ada</p>
              )}
            </div>

            {/* Nilai Tugas */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Tugas</label>
                <button type="button" onClick={() => addArr('nilai_tugas')}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
                  <Plus className="w-3 h-3" /> Tambah
                </button>
              </div>
              {data.nilai_tugas.map((v, i) => (
                <div key={i} className="flex items-center gap-1.5 mb-1.5">
                  <input type="number" min={0} max={100} value={v}
                    onChange={e => updateArr('nilai_tugas', i, e.target.value)}
                    className="flex-1 h-8 px-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
                  <button type="button" onClick={() => removeArr('nilai_tugas', i)}
                    className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {data.nilai_tugas.length === 0 && <p className="text-xs text-gray-400 italic">Belum ada</p>}
            </div>

            {/* Nilai Praktik */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Praktik</label>
                <button type="button" onClick={() => addArr('nilai_praktik')}
                  className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
                  <Plus className="w-3 h-3" /> Tambah
                </button>
              </div>
              {data.nilai_praktik.map((v, i) => (
                <div key={i} className="flex items-center gap-1.5 mb-1.5">
                  <input type="number" min={0} max={100} value={v}
                    onChange={e => updateArr('nilai_praktik', i, e.target.value)}
                    className="flex-1 h-8 px-2 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
                  <button type="button" onClick={() => removeArr('nilai_praktik', i)}
                    className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {data.nilai_praktik.length === 0 && <p className="text-xs text-gray-400 italic">Belum ada</p>}
            </div>
          </div>

          {/* Rata Formatif */}
          {data.rata_formatif !== null && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">Rata-rata Formatif (40%)</span>
              <span className="text-sm font-bold text-blue-700 dark:text-blue-300">{data.rata_formatif}</span>
            </div>
          )}

          {/* Sikap + STS + SAS */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Nilai Sikap (10%)</label>
              <input type="number" min={0} max={100}
                value={data.nilai_sikap ?? ''}
                onChange={e => updateField('nilai_sikap', e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">STS (25%)</label>
              <input type="number" min={0} max={100}
                value={data.sts ?? ''}
                onChange={e => updateField('sts', e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">SAS (25%)</label>
              <input type="number" min={0} max={100}
                value={data.sas ?? ''}
                onChange={e => updateField('sas', e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Deskripsi Sikap</label>
              <input type="text"
                value={data.deskripsi_sikap ?? ''}
                onChange={e => onUpdate({ ...data, deskripsi_sikap: e.target.value })}
                placeholder="Opsional..."
                className="w-full h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
            </div>
          </div>

          {/* Nilai Akhir Preview */}
          {na !== null && (
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Nilai Akhir</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{na}</p>
              </div>
              {pred && (
                <div className="text-right">
                  <span className={cn('text-lg font-bold px-3 py-1.5 rounded-xl', predikatColor[pred] ?? '')}>
                    {pred}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    {pred === 'A' ? 'Sangat Baik' : pred === 'B' ? 'Baik' : pred === 'C' ? 'Cukup' : 'Perlu Bimbingan'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Catatan */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Catatan</label>
            <input type="text"
              value={data.catatan ?? ''}
              onChange={e => onUpdate({ ...data, catatan: e.target.value })}
              placeholder="Catatan opsional untuk siswa ini..."
              className="w-full h-9 px-3 rounded-lg border border-gray-200 dark:border-gray-600 text-sm outline-none focus:border-blue-500 dark:bg-gray-700 dark:text-white" />
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function InputNilai({ kelas, mapel, siswaList, tahunAktif, semester }: Props) {
  const [data,       setData]       = useState<SiswaRow[]>(siswaList)
  const [processing, setProcessing] = useState(false)
  const semLabel = semester === 1 ? 'Ganjil' : 'Genap'

  const updateRow = useCallback((idx: number, row: SiswaRow) => {
    setData(prev => { const next = [...prev]; next[idx] = row; return next })
  }, [])

  function handleSaveAll() {
    setProcessing(true)
    router.post('/guru/nilai/bulk', {
      kelas_id:          kelas.id,
      mata_pelajaran_id: mapel.id,
      data: data as any,
    }, {
      onFinish: () => setProcessing(false),
    })
  }

  const sudahInput = data.filter(d => d.nilai_akhir !== null).length
  const pct        = data.length > 0 ? Math.round((sudahInput / data.length) * 100) : 0

  return (
    <AppLayout title={`Input Nilai — ${mapel.nama}`}>
      <Head title={`Input Nilai — ${mapel.nama}`} />

      <PageHeader
        title={`Input Nilai: ${mapel.nama}`}
        description={`${kelas.nama} · ${kelas.jurusan} · Semester ${semLabel} ${tahunAktif?.tahun ?? ''}`}
        actions={
          <button onClick={handleSaveAll} disabled={processing}
            className="flex items-center gap-2 h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60">
            {processing
              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              : <Save className="w-4 h-4" />
            }
            Simpan Semua
          </button>
        }
      />

      {/* Summary bar */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">[{mapel.kode}] {mapel.nama}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Users className="w-3.5 h-3.5 text-gray-400" />
                <p className="text-xs text-gray-500">{sudahInput}/{data.length} siswa sudah diisi</p>
              </div>
            </div>
          </div>
          <span className={cn(
            'text-sm font-bold',
            pct === 100 ? 'text-green-600' : pct > 0 ? 'text-amber-600' : 'text-gray-400'
          )}>{pct}%</span>
        </div>
        <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className={cn(
            'h-full rounded-full transition-all',
            pct === 100 ? 'bg-green-500' : pct > 0 ? 'bg-amber-500' : 'bg-gray-300'
          )} style={{ width: `${pct}%` }} />
        </div>

        {/* Formula */}
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            { label: 'Formatif',   pct: '40%', color: 'bg-blue-100 text-blue-700'   },
            { label: 'Sikap',      pct: '10%', color: 'bg-violet-100 text-violet-700'},
            { label: 'STS',        pct: '25%', color: 'bg-amber-100 text-amber-700'  },
            { label: 'SAS',        pct: '25%', color: 'bg-green-100 text-green-700'  },
          ].map(f => (
            <span key={f.label} className={cn('text-xs font-medium px-2 py-0.5 rounded-full', f.color)}>
              {f.label} {f.pct}
            </span>
          ))}
        </div>
      </div>

      {/* Siswa list */}
      <div className="space-y-3">
        {data.map((row, idx) => (
          <SiswaCard key={row.siswa_id} data={row} onUpdate={r => updateRow(idx, r)} />
        ))}
      </div>

      {/* Float save button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button onClick={handleSaveAll} disabled={processing}
          className="flex items-center gap-2 h-12 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-xl shadow-blue-600/30 disabled:opacity-60 transition-all hover:scale-105">
          {processing
            ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save className="w-5 h-5" />
          }
          Simpan Semua Nilai
        </button>
      </div>
    </AppLayout>
  )
}