import { Head, router } from '@inertiajs/react'
import { useState, useRef } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Search, CheckCircle2, AlertCircle, Clock,
  Wallet, ReceiptText, ArrowRight, X,
  CreditCard, GraduationCap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SiswaOption { id: number; label: string; nama: string; nis: string; kelas: string | null }
interface SiswaInfo   { id: number; nama: string; nis: string; kelas: string | null }
interface TagihanItem {
  id: number; kode: string; jenis: string | null
  nama_bulan: string; tahun: number
  jumlah: number; sisa: number; sisa_format: string
  status: string; jatuh_tempo: string | null; is_overdue: boolean
}
interface Props {
  siswa:       SiswaInfo | null
  tagihan:     TagihanItem[]
  daftarSiswa: SiswaOption[]
  filters:     { siswa_id?: string; q?: string }
}

function formatRp(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

export default function PembayaranCreate({ siswa, tagihan, daftarSiswa, filters }: Props) {
  const [q,           setQ]           = useState('')
  const [showDropdown,setShowDropdown]= useState(false)
  const [selectedTagihan, setSelectedTagihan] = useState<TagihanItem | null>(null)
  const [form, setForm] = useState({
    tagihan_id:    '',
    jumlah:        '',
    tanggal_bayar: new Date().toISOString().split('T')[0],
    catatan:       '',
  })
  const [errors, setErrors]   = useState<Record<string, string>>({})
  const [processing, setProc] = useState(false)
  const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleSearchSiswa(val: string) {
    setQ(val)
    setShowDropdown(true)
    if (searchRef.current) clearTimeout(searchRef.current)
    searchRef.current = setTimeout(() => {
      router.get('/bendahara/pembayaran/buat', { q: val }, {
        preserveState: true, replace: true,
      })
    }, 400)
  }

  function pilihSiswa(s: SiswaOption) {
    setShowDropdown(false)
    setQ('')
    setSelectedTagihan(null)
    setForm(f => ({ ...f, tagihan_id: '', jumlah: '' }))
    router.get('/bendahara/pembayaran/buat', { siswa_id: s.id }, { preserveState: false })
  }

  function pilihTagihan(t: TagihanItem) {
    setSelectedTagihan(t)
    setForm(f => ({
      ...f,
      tagihan_id: String(t.id),
      jumlah:     String(Math.round(t.sisa)),
    }))
  }

  function formatJumlahInput(val: string): string {
    return val.replace(/\D/g, '')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.tagihan_id) return
    setProc(true)
    router.post('/bendahara/pembayaran', {
      ...form,
      jumlah: form.jumlah.replace(/\D/g, ''),
    }, {
      onError:   err => { setErrors(err); setProc(false) },
      onFinish:  () => setProc(false),
    })
  }

  const jumlahNum  = parseInt(form.jumlah.replace(/\D/g, '') || '0')
  const sisaNum    = selectedTagihan?.sisa ?? 0
  const isLebih   = jumlahNum > sisaNum + 1
  const isKurang  = jumlahNum > 0 && jumlahNum < sisaNum

  return (
    <AppLayout title="Input Pembayaran">
      <Head title="Input Pembayaran Cash" />

      <PageHeader
        title="Input Pembayaran Cash"
        description="Catat pembayaran tunai dari siswa"
        actions={
          <button onClick={() => router.get('/bendahara/pembayaran')}
            className="h-9 px-4 rounded-lg border border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-50">
            Riwayat Pembayaran
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Kiri — Cari Siswa + Tagihan */}
        <div className="lg:col-span-2 space-y-4">

          {/* Cari siswa */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-600" /> Cari Siswa
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input type="text" value={q}
                onChange={e => handleSearchSiswa(e.target.value)}
                onFocus={() => setShowDropdown(true)}
                placeholder="Nama atau NIS siswa..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              {q && (
                <button onClick={() => { setQ(''); setShowDropdown(false) }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Dropdown hasil cari */}
              {showDropdown && daftarSiswa.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl border border-gray-200 shadow-lg z-20 max-h-56 overflow-y-auto">
                  {daftarSiswa.map(s => (
                    <button key={s.id} onClick={() => pilihSiswa(s)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-left transition-colors">
                      <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold text-violet-700 flex-shrink-0">
                        {s.nama.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{s.nama}</p>
                        <p className="text-xs text-gray-400">{s.nis} • {s.kelas ?? '-'}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info siswa terpilih */}
          {siswa && (
            <div className="bg-blue-50 rounded-xl border border-blue-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-200 flex items-center justify-center text-sm font-bold text-blue-700 flex-shrink-0">
                  {siswa.nama.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-blue-900">{siswa.nama}</p>
                  <p className="text-xs text-blue-600">NIS: {siswa.nis} • {siswa.kelas ?? '-'}</p>
                </div>
                <button onClick={() => router.get('/bendahara/pembayaran/buat')}
                  className="p-1.5 rounded-lg hover:bg-blue-200 text-blue-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Daftar tagihan belum lunas */}
          {siswa && (
            <div className="bg-white rounded-xl border border-gray-100">
              <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900">
                  Tagihan Belum Lunas
                  <span className="ml-2 text-xs font-normal text-gray-400">({tagihan.length})</span>
                </h3>
              </div>

              {tagihan.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-green-600 font-medium">Semua tagihan sudah lunas!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {tagihan.map(t => (
                    <button key={t.id}
                      onClick={() => pilihTagihan(t)}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:bg-gray-50',
                        selectedTagihan?.id === t.id && 'bg-blue-50 border-l-4 border-blue-500'
                      )}>
                      <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold',
                        t.is_overdue ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      )}>
                        {t.is_overdue ? '!' : '◉'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-900 truncate">
                          {t.jenis}
                          {t.nama_bulan && <span className="text-gray-500 font-normal"> — {t.nama_bulan} {t.tahun}</span>}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">{t.kode}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={cn('text-xs font-bold', t.is_overdue ? 'text-red-600' : 'text-gray-900')}>
                          {t.sisa_format}
                        </p>
                        {t.is_overdue && (
                          <p className="text-[10px] text-red-500">Jatuh tempo!</p>
                        )}
                      </div>
                      {selectedTagihan?.id === t.id && (
                        <ArrowRight className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {!siswa && (
            <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
              <Search className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Cari nama atau NIS siswa untuk melihat tagihan</p>
            </div>
          )}
        </div>

        {/* Kanan — Form Pembayaran */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-gray-100 sticky top-6">
            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                <Wallet className="w-4 h-4 text-green-600" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">Form Pembayaran Tunai</h3>
            </div>

            {!selectedTagihan ? (
              <div className="p-10 text-center">
                <ReceiptText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Pilih tagihan dari daftar di kiri untuk melanjutkan</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* Info tagihan terpilih */}
                <div className={cn(
                  'p-4 rounded-xl border',
                  selectedTagihan.is_overdue ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
                )}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-gray-500 mb-0.5">Tagihan terpilih</p>
                      <p className="text-sm font-bold text-gray-900">{selectedTagihan.jenis}
                        {selectedTagihan.nama_bulan && ` — ${selectedTagihan.nama_bulan} ${selectedTagihan.tahun}`}
                      </p>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">{selectedTagihan.kode}</p>
                    </div>
                    <button type="button" onClick={() => { setSelectedTagihan(null); setForm(f => ({ ...f, tagihan_id: '', jumlah: '' })) }}
                      className="p-1 rounded hover:bg-gray-200 text-gray-400">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex gap-4 mt-3 pt-3 border-t border-gray-200/60">
                    <div>
                      <p className="text-[10px] text-gray-400">Total Tagihan</p>
                      <p className="text-sm font-semibold text-gray-700">{formatRp(selectedTagihan.jumlah)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Sisa Tagihan</p>
                      <p className={cn('text-sm font-bold', selectedTagihan.is_overdue ? 'text-red-600' : 'text-amber-600')}>
                        {selectedTagihan.sisa_format}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Jumlah bayar */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Jumlah Bayar <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">Rp</span>
                    <input type="text"
                      value={form.jumlah ? parseInt(form.jumlah.replace(/\D/g,'')||'0').toLocaleString('id-ID') : ''}
                      onChange={e => setForm(f => ({ ...f, jumlah: formatJumlahInput(e.target.value) }))}
                      placeholder="0"
                      className={cn(
                        'w-full h-12 pl-10 pr-3 rounded-xl border text-lg font-bold outline-none transition-all',
                        errors.jumlah || isLebih ? 'border-red-400 bg-red-50' :
                        jumlahNum > 0 ? 'border-green-400 bg-green-50 text-green-700' :
                        'border-gray-300 focus:border-blue-500'
                      )} />
                  </div>
                  {errors.jumlah && <p className="mt-1 text-xs text-red-600">{errors.jumlah}</p>}

                  {/* Quick amount buttons */}
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button type="button"
                      onClick={() => setForm(f => ({ ...f, jumlah: String(Math.round(selectedTagihan.sisa)) }))}
                      className="text-xs px-3 py-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-medium transition-colors">
                      Lunas Penuh ({selectedTagihan.sisa_format})
                    </button>
                    {[50000, 100000, 200000].filter(v => v < selectedTagihan.sisa).map(v => (
                      <button key={v} type="button"
                        onClick={() => setForm(f => ({ ...f, jumlah: String(v) }))}
                        className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 font-medium transition-colors">
                        {formatRp(v)}
                      </button>
                    ))}
                  </div>

                  {/* Warning jumlah kurang/lebih */}
                  {isLebih && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      Jumlah melebihi sisa tagihan ({selectedTagihan.sisa_format})
                    </div>
                  )}
                  {isKurang && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                      Pembayaran sebagian — sisa {formatRp(sisaNum - jumlahNum)}
                    </div>
                  )}
                  {jumlahNum > 0 && jumlahNum === Math.round(sisaNum) && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-green-600 bg-green-50 p-2 rounded-lg">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      Tagihan akan lunas setelah pembayaran ini
                    </div>
                  )}
                </div>

                {/* Tanggal bayar */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Tanggal Bayar <span className="text-red-500">*</span>
                  </label>
                  <input type="date" value={form.tanggal_bayar}
                    onChange={e => setForm(f => ({ ...f, tanggal_bayar: e.target.value }))}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                </div>

                {/* Catatan */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Catatan</label>
                  <input type="text" value={form.catatan}
                    onChange={e => setForm(f => ({ ...f, catatan: e.target.value }))}
                    placeholder="Opsional — catatan untuk pembayaran ini"
                    className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
                </div>

                {/* Info metode */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                  <CreditCard className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-gray-700">Metode: Tunai (Cash)</p>
                    <p className="text-[10px] text-gray-400">Pembayaran akan langsung terverifikasi</p>
                  </div>
                </div>

                {/* Summary sebelum simpan */}
                {jumlahNum > 0 && !isLebih && (
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200 space-y-2">
                    <p className="text-xs font-bold text-green-800 mb-2">Ringkasan Pembayaran:</p>
                    <div className="flex justify-between text-xs text-green-700">
                      <span>Siswa</span>
                      <span className="font-medium">{siswa?.nama}</span>
                    </div>
                    <div className="flex justify-between text-xs text-green-700">
                      <span>Tagihan</span>
                      <span className="font-medium">{selectedTagihan.jenis} {selectedTagihan.nama_bulan && `— ${selectedTagihan.nama_bulan}`}</span>
                    </div>
                    <div className="flex justify-between text-xs text-green-700 font-bold border-t border-green-200 pt-2">
                      <span>Jumlah Bayar</span>
                      <span className="text-green-800 text-sm">{formatRp(jumlahNum)}</span>
                    </div>
                  </div>
                )}

                <button type="submit" disabled={processing || !form.tagihan_id || !jumlahNum || isLebih}
                  className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm disabled:opacity-40 flex items-center justify-center gap-2 transition-colors">
                  {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  <Wallet className="w-4 h-4" />
                  {processing ? 'Menyimpan...' : 'Simpan Pembayaran Cash'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
