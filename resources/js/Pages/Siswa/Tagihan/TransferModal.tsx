import { router } from '@inertiajs/react'
import { useState } from 'react'
import { X, Upload, Building2, User, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface TagihanItem {
  id: number; kode_tagihan: string
  jenis: string | null; nama_bulan: string; tahun: number
  sisa: number; sisa_format: string
}

interface Props {
  open: boolean
  onClose: () => void
  tagihan: TagihanItem | null
}

const BANK_LIST = [
  'BRI', 'BNI', 'BCA', 'Mandiri', 'BSI',
  'BTN', 'CIMB Niaga', 'Bank Jatim', 'Lainnya',
]

export default function TransferModal({ open, onClose, tagihan }: Props) {
  const [form, setForm] = useState({
    jumlah:         '',
    bank_tujuan:    '',
    nama_pengirim:  '',
    tanggal_bayar:  new Date().toISOString().split('T')[0],
    catatan:        '',
  })
  const [bukti,      setBukti]    = useState<File | null>(null)
  const [preview,    setPreview]  = useState<string | null>(null)
  const [errors,     setErrors]   = useState<Record<string, string>>({})
  const [processing, setProc]     = useState(false)

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBukti(file)
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = ev => setPreview(ev.target?.result as string)
      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tagihan || !bukti) return
    setProc(true)

    const fd = new FormData()
    fd.append('tagihan_id',    String(tagihan.id))
    fd.append('jumlah',        form.jumlah.replace(/\D/g, ''))
    fd.append('bank_tujuan',   form.bank_tujuan)
    fd.append('nama_pengirim', form.nama_pengirim)
    fd.append('tanggal_bayar', form.tanggal_bayar)
    fd.append('catatan',       form.catatan)
    fd.append('bukti_transfer', bukti)

    router.post('/siswa/pembayaran/transfer', fd as any, {
      forceFormData: true,
      onError:   err => { setErrors(err); setProc(false) },
      onSuccess: () => { setProc(false); onClose() },
    })
  }

  if (!open || !tagihan) return null

  const jumlahNum = parseInt(form.jumlah.replace(/\D/g, '') || '0')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Upload Bukti Transfer</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {tagihan.jenis} {tagihan.nama_bulan && `— ${tagihan.nama_bulan} ${tagihan.tahun}`}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Info tagihan */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-700">
            Sisa tagihan: <strong>{tagihan.sisa_format}</strong>
            <span className="ml-2 text-amber-500">— transfer ke rekening sekolah</span>
          </div>

          {/* Jumlah */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Jumlah Transfer <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">Rp</span>
              <input type="text"
                value={jumlahNum > 0 ? jumlahNum.toLocaleString('id-ID') : ''}
                onChange={e => set('jumlah', e.target.value.replace(/\D/g, ''))}
                placeholder="0"
                className={cn('w-full h-10 pl-10 pr-3 rounded-lg border text-sm outline-none',
                  errors.jumlah ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
                )} />
            </div>
            <button type="button"
              onClick={() => set('jumlah', String(Math.round(tagihan.sisa)))}
              className="mt-1.5 text-xs text-blue-600 hover:underline">
              Bayar penuh ({tagihan.sisa_format})
            </button>
            {errors.jumlah && <p className="mt-1 text-xs text-red-600">{errors.jumlah}</p>}
          </div>

          {/* Bank & Nama Pengirim */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Building2 className="w-3.5 h-3.5 inline mr-1" />
                Bank Pengirim <span className="text-red-500">*</span>
              </label>
              <select value={form.bank_tujuan} onChange={e => set('bank_tujuan', e.target.value)}
                className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none bg-white',
                  errors.bank_tujuan ? 'border-red-400' : 'border-gray-300 focus:border-blue-500'
                )}>
                <option value="">-- Pilih --</option>
                {BANK_LIST.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              {errors.bank_tujuan && <p className="mt-1 text-xs text-red-600">{errors.bank_tujuan}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                <Calendar className="w-3.5 h-3.5 inline mr-1" />
                Tanggal Transfer <span className="text-red-500">*</span>
              </label>
              <input type="date" value={form.tanggal_bayar}
                onChange={e => set('tanggal_bayar', e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              <User className="w-3.5 h-3.5 inline mr-1" />
              Nama Pengirim <span className="text-red-500">*</span>
            </label>
            <input type="text" value={form.nama_pengirim} onChange={e => set('nama_pengirim', e.target.value)}
              placeholder="Sesuai nama di rekening"
              className={cn('w-full h-10 px-3 rounded-lg border text-sm outline-none',
                errors.nama_pengirim ? 'border-red-400 bg-red-50' : 'border-gray-300 focus:border-blue-500'
              )} />
            {errors.nama_pengirim && <p className="mt-1 text-xs text-red-600">{errors.nama_pengirim}</p>}
          </div>

          {/* Upload bukti */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Bukti Transfer <span className="text-red-500">*</span>
              <span className="text-xs text-gray-400 font-normal ml-1">(JPG/PNG/PDF, max 2MB)</span>
            </label>
            <div
              onClick={() => document.getElementById('bukti-input')?.click()}
              className={cn(
                'border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors',
                bukti ? 'border-green-400 bg-green-50' : 'border-gray-300 hover:border-blue-400',
                errors.bukti_transfer && 'border-red-400 bg-red-50'
              )}>
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-32 mx-auto rounded-lg object-contain" />
              ) : (
                <>
                  <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1.5" />
                  <p className="text-sm text-gray-500">
                    {bukti ? (
                      <span className="text-green-600 font-medium">{bukti.name}</span>
                    ) : (
                      'Klik untuk pilih file'
                    )}
                  </p>
                </>
              )}
              <input id="bukti-input" type="file" accept=".jpg,.jpeg,.png,.pdf"
                className="hidden" onChange={handleFilePick} />
            </div>
            {errors.bukti_transfer && <p className="mt-1 text-xs text-red-600">{errors.bukti_transfer}</p>}
          </div>

          {/* Catatan */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Catatan</label>
            <input type="text" value={form.catatan} onChange={e => set('catatan', e.target.value)}
              placeholder="No. referensi transfer, dll."
              className="w-full h-10 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 h-10 rounded-lg border border-gray-300 text-sm font-medium hover:bg-gray-50">Batal</button>
            <button type="submit" disabled={processing || !bukti || !form.bank_tujuan || !form.nama_pengirim || !jumlahNum}
              className="flex-1 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
              {processing && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <Upload className="w-4 h-4" /> Kirim Bukti
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
