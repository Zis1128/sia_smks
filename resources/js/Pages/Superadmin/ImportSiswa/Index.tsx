import { Head, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Upload, Download, FileSpreadsheet,
  CheckCircle2, AlertCircle, SkipForward,
  X, Info, Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePage } from '@inertiajs/react'

interface TahunAkademik { id: number; tahun: string; semester: number }
interface Props {
  tahunAkademik: TahunAkademik[]
  tahunAktifId: number | null
}

interface ImportResult {
  imported: string[]
  skipped:  string[]
  errors:   string[]
}

export default function ImportSiswaIndex({ tahunAkademik, tahunAktifId }: Props) {
  const { flash } = usePage<any>().props

  const [tahunId,    setTahunId]   = useState(String(tahunAktifId ?? ''))
  const [file,       setFile]      = useState<File | null>(null)
  const [dragging,   setDragging]  = useState(false)
  const [uploading,  setUploading] = useState(false)
  const [result,     setResult]    = useState<ImportResult | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleFile(f: File) {
    const ext = f.name.split('.').pop()?.toLowerCase()
    if (!['xlsx','xls','csv'].includes(ext ?? '')) {
      alert('File harus berformat .xlsx, .xls, atau .csv')
      return
    }
    setFile(f)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleFile(f)
  }

  function handleImport() {
    if (!file || !tahunId) return
    setUploading(true)

    const fd = new FormData()
    fd.append('file', file)
    fd.append('tahun_akademik_id', tahunId)

    router.post('/superadmin/import-siswa', fd as any, {
      forceFormData: true,
      onSuccess: (page) => {
        const importResult = (page.props as any).flash?.import_result
        setUploading(false)
        setFile(null)
        // Fetch result dari session
        router.get('/superadmin/import-siswa/result', {}, {
          preserveState: true,
          onSuccess: (p) => setResult((p.props as any).result),
        })
      },
      onError: () => setUploading(false),
    })
  }

  function downloadTemplate() {
    window.location.href = `/superadmin/import-siswa/template?tahun_akademik_id=${tahunId}`
  }

  return (
    <AppLayout title="Import Data Siswa">
      <Head title="Import Data Siswa" />
      <PageHeader
        title="Import Data Siswa"
        description="Upload file Excel untuk import data siswa secara massal"
      />

      <div className="max-w-3xl space-y-6">

        {/* Info */}
        <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-xl p-4 flex gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
            <p className="font-semibold">Cara Import Data Siswa:</p>
            <ol className="list-decimal list-inside space-y-0.5 text-xs">
              <li>Download template Excel terlebih dahulu</li>
              <li>Isi data siswa sesuai format template</li>
              <li>Pilih tahun akademik yang sesuai</li>
              <li>Upload file dan klik Import</li>
            </ol>
          </div>
        </div>

        {/* Step 1 — Pilih tahun & download template */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">1</span>
            Pilih Tahun Akademik & Download Template
          </h3>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-48">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                Tahun Akademik
              </label>
              <select value={tahunId} onChange={e => setTahunId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500">
                <option value="">-- Pilih Tahun --</option>
                {tahunAkademik.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.tahun} — Semester {t.semester === 1 ? 'Ganjil' : 'Genap'}
                  </option>
                ))}
              </select>
            </div>
            <button onClick={downloadTemplate} disabled={!tahunId}
              className="flex items-center gap-2 h-10 px-4 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium disabled:opacity-50 transition-colors">
              <Download className="w-4 h-4" />
              Download Template
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Template berisi contoh data dan daftar kelas yang tersedia untuk tahun akademik tersebut.
          </p>
        </div>

        {/* Step 2 — Upload file */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold">2</span>
            Upload File Excel
          </h3>

          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all',
              dragging
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
                : file
                ? 'border-green-400 bg-green-50 dark:bg-green-500/10'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-white/5'
            )}
          >
            <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />

            {file ? (
              <div className="flex flex-col items-center gap-2">
                <FileSpreadsheet className="w-10 h-10 text-green-600" />
                <p className="text-sm font-semibold text-green-700 dark:text-green-400">{file.name}</p>
                <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                <button
                  onClick={e => { e.stopPropagation(); setFile(null) }}
                  className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 mt-1">
                  <X className="w-3.5 h-3.5" /> Ganti file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-10 h-10 text-gray-300" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Drag & drop file di sini atau klik untuk pilih
                </p>
                <p className="text-xs text-gray-400">Format: .xlsx, .xls, .csv — Maks. 5MB</p>
              </div>
            )}
          </div>

          {/* Tombol Import */}
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={handleImport}
              disabled={!file || !tahunId || uploading}
              className="flex items-center gap-2 h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50 transition-colors">
              {uploading
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <Upload className="w-4 h-4" />
              }
              {uploading ? 'Mengimport...' : 'Import Sekarang'}
            </button>
            {!tahunId && (
              <p className="text-xs text-amber-600">Pilih tahun akademik terlebih dahulu</p>
            )}
          </div>
        </div>

        {/* Hasil Import */}
        {result && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50 p-5">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-green-600 text-white text-xs flex items-center justify-center font-bold">3</span>
              Hasil Import
            </h3>

            {/* Summary */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-green-50 dark:bg-green-500/10 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-green-700 dark:text-green-400">{result.imported.length}</p>
                <p className="text-xs text-green-600 dark:text-green-500 mt-0.5">Berhasil</p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-500/10 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{result.skipped.length}</p>
                <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">Dilewati</p>
              </div>
              <div className="bg-red-50 dark:bg-red-500/10 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-red-700 dark:text-red-400">{result.errors.length}</p>
                <p className="text-xs text-red-600 dark:text-red-500 mt-0.5">Error</p>
              </div>
            </div>

            {/* Detail berhasil */}
            {result.imported.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Berhasil diimport:
                </p>
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {result.imported.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 bg-green-50 dark:bg-green-500/10 px-3 py-1.5 rounded-lg">
                      <Users className="w-3 h-3 text-green-500 flex-shrink-0" />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detail dilewati */}
            {result.skipped.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-2 flex items-center gap-1">
                  <SkipForward className="w-3.5 h-3.5" /> Dilewati:
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {result.skipped.map((s, i) => (
                    <div key={i} className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-3 py-1.5 rounded-lg">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detail error */}
            {result.errors.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Error:
                </p>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {result.errors.map((s, i) => (
                    <div key={i} className="text-xs text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-500/10 px-3 py-1.5 rounded-lg">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700/50 flex gap-3">
              <button onClick={() => router.visit('/superadmin/users')}
                className="flex items-center gap-2 h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
                <Users className="w-4 h-4" /> Lihat Data User
              </button>
              <button onClick={() => setResult(null)}
                className="h-9 px-4 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50">
                Import Lagi
              </button>
            </div>
          </div>
        )}

        {/* Format kolom */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700/50 p-5">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-green-600" /> Format Kolom Excel
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  {['Kolom','Keterangan','Wajib','Contoh'].map(h => (
                    <th key={h} className="text-left px-3 py-2 font-semibold text-gray-600 dark:text-gray-300">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-transparent">
                {[
                  ['nis',            'Nomor Induk Siswa',          '✅', '2024001'],
                  ['nisn',           'Nomor Induk Siswa Nasional',  '❌', '1234567890'],
                  ['nama_lengkap',   'Nama lengkap siswa',          '✅', 'Ahmad Fauzi'],
                  ['jenis_kelamin',  'L atau P',                    '❌', 'L'],
                  ['tempat_lahir',   'Kota tempat lahir',           '❌', 'Lampung'],
                  ['tanggal_lahir',  'Format YYYY-MM-DD',           '❌', '2007-05-15'],
                  ['alamat',         'Alamat lengkap',              '❌', 'Jl. Merdeka No.1'],
                  ['kelas',          'Nama kelas (lihat template)', '❌', 'X AKL 1'],
                  ['no_hp',          'No. HP siswa',                '❌', '081234567890'],
                  ['no_hp_ortu',     'No. HP orang tua',           '❌', '082345678901'],
                  ['email',          'Email (auto-generate jika kosong)','❌','siswa@email.com'],
                ].map(([col, ket, wajib, contoh]) => (
                  <tr key={col} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02]">
                    <td className="px-3 py-2 font-mono text-blue-600 dark:text-blue-400">{col}</td>
                    <td className="px-3 py-2 text-gray-600 dark:text-gray-400">{ket}</td>
                    <td className="px-3 py-2 text-center">{wajib}</td>
                    <td className="px-3 py-2 text-gray-500 dark:text-gray-500 font-mono">{contoh}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </AppLayout>
  )
}
