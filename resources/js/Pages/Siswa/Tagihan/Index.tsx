import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  ReceiptText, CheckCircle2, AlertCircle,
  Clock, CreditCard, TrendingUp,
  ChevronDown, ChevronUp, Wallet,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import TransferModal from './TransferModal'
import MidtransButton from './MidtransButton'

interface SiswaInfo { nama: string; nis: string; kelas: string | null; jurusan: string | null }
interface TagihanItem {
  id: number; kode_tagihan: string
  jenis: string | null; kategori: string | null; kategori_label: string | null
  bulan: number | null; nama_bulan: string; tahun: number
  jumlah: number; jumlah_format: string
  jumlah_bayar: number; jumlah_bayar_format: string
  sisa: number; sisa_format: string; diskon: number
  status: string; status_label: string; status_color: string
  jatuh_tempo: string | null; jatuh_tempo_label: string | null; is_overdue: boolean
}
interface ByKategori {
  [key: string]: { total: number; bayar: number; sisa: number; count: number; lunas: number }
}
interface Summary {
  total_tagihan: number; total_bayar: number; total_sisa: number
  jumlah_lunas: number; jumlah_belum: number; jumlah_overdue: number
  total_count: number; pct_lunas: number
}
interface TahunOption { id: number; tahun: string; semester: number }
interface Props {
  siswa: SiswaInfo; tagihan: TagihanItem[]
  tagihanMendesak: TagihanItem[]
  byKategori: ByKategori; summary: Summary
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tahunAkademik: TahunOption[]
  filters: { tahun_akademik_id?: number }
  snapUrl: string
  clientKey: string
  error?: string
}

function formatRp(val: number): string {
  return 'Rp ' + val.toLocaleString('id-ID')
}

const statusConfig = {
  lunas:       { label: 'Lunas',       color: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  sebagian:    { label: 'Sebagian',    color: 'bg-amber-100 text-amber-700',  icon: Clock },
  belum_lunas: { label: 'Belum Lunas', color: 'bg-red-100 text-red-700',      icon: AlertCircle },
}

const kategoriColor: Record<string, string> = {
  spp:      'bg-blue-500',
  du:       'bg-amber-500',
  seragam:  'bg-teal-500',
  kegiatan: 'bg-violet-500',
  lainnya:  'bg-gray-400',
}

const kategoriLight: Record<string, string> = {
  spp:      'bg-blue-50 text-blue-700 border-blue-200',
  du:       'bg-amber-50 text-amber-700 border-amber-200',
  seragam:  'bg-teal-50 text-teal-700 border-teal-200',
  kegiatan: 'bg-violet-50 text-violet-700 border-violet-200',
  lainnya:  'bg-gray-50 text-gray-600 border-gray-200',
}

export default function SiswaTagihanIndex({
  siswa, tagihan, tagihanMendesak, byKategori, summary,
  tahunAktif, tahunAkademik, filters,snapUrl, clientKey, error,
}: Props) {
  const [filterStatus, setFilterStatus] = useState('')
  const [filterKategori, setFilterKategori] = useState('')
  const [expanded, setExpanded] = useState<number | null>(null)
  const [transferTagihan, setTransferTagihan] = useState<TagihanItem | null>(null)
  const [selectedTahun, setSelectedTahun] = useState(String(filters.tahun_akademik_id ?? tahunAktif?.id ?? ''))

  function loadTahun(tahunId: string) {
    setSelectedTahun(tahunId)
    router.get('/siswa/tagihan', { tahun_akademik_id: tahunId }, { preserveState: true, replace: true })
  }

  const filtered = tagihan.filter(t => {
    if (filterStatus && t.status !== filterStatus) return false
    if (filterKategori && t.kategori !== filterKategori) return false
    return true
  })

  if (error) {
    return (
      <AppLayout title="Tagihan Saya">
        <Head title="Tagihan Saya" />
        <div className="text-center py-20"><p className="text-red-500">{error}</p></div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Tagihan Saya">
      <Head title="Tagihan Saya" />

      <PageHeader
        title="Tagihan Saya"
        description={`${siswa.kelas ?? '-'} — ${siswa.jurusan ?? '-'}`}
        actions={
          <select value={selectedTahun} onChange={e => loadTahun(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            {tahunAkademik.map(t => (
              <option key={t.id} value={t.id}>{t.tahun} Sem {t.semester}</option>
            ))}
          </select>
        }
      />

      {/* Tagihan mendesak / overdue */}
      {(tagihanMendesak.length > 0 || summary.jumlah_overdue > 0) && (
        <div className={cn(
          'rounded-2xl p-4 mb-6 border-2',
          summary.jumlah_overdue > 0 ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'
        )}>
          <div className="flex items-start gap-3">
            <AlertCircle className={cn('w-5 h-5 mt-0.5 flex-shrink-0',
              summary.jumlah_overdue > 0 ? 'text-red-600' : 'text-amber-600'
            )} />
            <div className="flex-1">
              <p className={cn('text-sm font-semibold',
                summary.jumlah_overdue > 0 ? 'text-red-800' : 'text-amber-800'
              )}>
                {summary.jumlah_overdue > 0
                  ? `${summary.jumlah_overdue} tagihan sudah melewati jatuh tempo!`
                  : 'Tagihan yang perlu segera dibayar:'
                }
              </p>
              <div className="mt-2 space-y-1.5">
                {tagihanMendesak.map(t => (
                  <div key={t.id} className="flex items-center justify-between text-xs">
                    <span className={cn(t.is_overdue ? 'text-red-700 font-medium' : 'text-amber-700')}>
                      {t.jenis} {t.nama_bulan && `— ${t.nama_bulan} ${t.tahun}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{t.sisa_format}</span>
                      {t.jatuh_tempo_label && (
                        <span className={cn('px-1.5 py-0.5 rounded text-[10px]',
                          t.is_overdue ? 'bg-red-200 text-red-700' : 'bg-amber-200 text-amber-700'
                        )}>
                          {t.is_overdue ? 'Lewat' : ''} {t.jatuh_tempo_label}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-gray-400" />
            <span className="text-xs text-gray-500">Total Tagihan</span>
          </div>
          <p className="text-lg font-bold text-gray-900">{formatRp(summary.total_tagihan)}</p>
          <p className="text-xs text-gray-400 mt-0.5">{summary.total_count} tagihan</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span className="text-xs text-gray-500">Sudah Dibayar</span>
          </div>
          <p className="text-lg font-bold text-green-700">{formatRp(summary.total_bayar)}</p>
          <p className="text-xs text-gray-400 mt-0.5">{summary.jumlah_lunas} tagihan lunas</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="text-xs text-gray-500">Sisa Tagihan</span>
          </div>
          <p className="text-lg font-bold text-red-700">{formatRp(summary.total_sisa)}</p>
          <p className="text-xs text-gray-400 mt-0.5">{summary.jumlah_belum} belum lunas</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-gray-500">Progress Lunas</span>
          </div>
          <p className={cn('text-lg font-bold',
            summary.pct_lunas >= 80 ? 'text-green-700' : summary.pct_lunas >= 50 ? 'text-amber-700' : 'text-red-700'
          )}>{summary.pct_lunas}%</p>
          <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={cn('h-full rounded-full transition-all',
              summary.pct_lunas >= 80 ? 'bg-green-500' : summary.pct_lunas >= 50 ? 'bg-amber-500' : 'bg-red-500'
            )} style={{ width: `${summary.pct_lunas}%` }} />
          </div>
        </div>
      </div>

      {/* Progress per kategori */}
      {Object.keys(byKategori).length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-900 mb-4">Ringkasan per Jenis Pembayaran</h3>
          <div className="space-y-3">
            {Object.entries(byKategori).map(([kat, data]) => {
              const pct = data.total > 0 ? Math.round((data.bayar / data.total) * 100) : 0
              return (
                <div key={kat}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2.5 h-2.5 rounded-sm', kategoriColor[kat] ?? 'bg-gray-400')} />
                      <span className="text-xs font-medium text-gray-700 capitalize">{kat.toUpperCase()}</span>
                      <span className="text-[10px] text-gray-400">{data.count} tagihan</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-gray-900">{formatRp(data.bayar)}</span>
                      <span className="text-[10px] text-gray-400"> / {formatRp(data.total)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all', kategoriColor[kat] ?? 'bg-gray-400')}
                        style={{ width: `${pct}%` }} />
                    </div>
                    <span className={cn('text-xs font-bold w-8 text-right',
                      pct >= 100 ? 'text-green-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'
                    )}>{pct}%</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Daftar tagihan */}
      <div className="bg-white rounded-xl border border-gray-100">
        {/* Filter */}
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 self-center flex-1">
            Daftar Tagihan
            <span className="ml-2 text-xs font-normal text-gray-400">({filtered.length} tagihan)</span>
          </h3>
          <select value={filterKategori} onChange={e => setFilterKategori(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-gray-300 text-xs outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Jenis</option>
            <option value="spp">SPP</option>
            <option value="du">Dana Ujian</option>
            <option value="seragam">Seragam</option>
            <option value="kegiatan">Kegiatan</option>
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="h-8 px-2.5 rounded-lg border border-gray-300 text-xs outline-none focus:border-blue-500 bg-white">
            <option value="">Semua Status</option>
            <option value="belum_lunas">Belum Lunas</option>
            <option value="sebagian">Sebagian</option>
            <option value="lunas">Lunas</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <ReceiptText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Belum ada tagihan.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map(item => {
              const scfg  = statusConfig[item.status as keyof typeof statusConfig]
              const SIcon = scfg?.icon ?? AlertCircle
              const isExpanded = expanded === item.id

              return (
                <div key={item.id}>
                  {/* Row utama */}
                  <button
                    onClick={() => setExpanded(isExpanded ? null : item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50/50 transition-colors text-left',
                      item.is_overdue && 'bg-red-50/30'
                    )}>

                    {/* Ikon kategori */}
                    <div className={cn(
                      'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold',
                      kategoriColor[item.kategori ?? ''] ?? 'bg-gray-400'
                    )}>
                      {(item.kategori ?? 'L').toUpperCase().slice(0, 2)}
                    </div>

                    {/* Info utama */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{item.jenis}</p>
                        {item.bulan && (
                          <span className="text-xs text-gray-400">{item.nama_bulan} {item.tahun}</span>
                        )}
                        {item.is_overdue && (
                          <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">
                            Jatuh Tempo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 font-mono">{item.kode_tagihan}</p>
                    </div>

                    {/* Nominal & status */}
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-gray-900">{item.jumlah_format}</p>
                      <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-0.5', scfg?.color)}>
                        <SIcon className="w-2.5 h-2.5" />{scfg?.label}
                      </span>
                    </div>

                    {/* Expand icon */}
                    <div className="flex-shrink-0 ml-1 text-gray-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {/* Detail expand */}
                  {isExpanded && (
                    <div className={cn(
                      'px-4 pb-4 border-t border-gray-100',
                      kategoriLight[item.kategori ?? ''] ?? 'bg-gray-50'
                    )}>
                      <div className="pt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">Total Tagihan</p>
                          <p className="text-sm font-bold text-gray-900">{item.jumlah_format}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">Sudah Dibayar</p>
                          <p className="text-sm font-bold text-green-700">{item.jumlah_bayar_format}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">Sisa</p>
                          <p className={cn('text-sm font-bold', item.status === 'lunas' ? 'text-green-600' : 'text-red-600')}>
                            {item.status === 'lunas' ? '✓ Lunas' : item.sisa_format}
                          </p>
                        </div>
                        {item.diskon > 0 && (
                          <div>
                            <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">Diskon</p>
                            <p className="text-sm font-bold text-teal-600">{formatRp(item.diskon)}</p>
                          </div>
                        )}
                        {item.jatuh_tempo_label && (
                          <div>
                            <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">Jatuh Tempo</p>
                            <p className={cn('text-sm font-medium', item.is_overdue ? 'text-red-600' : 'text-gray-700')}>
                              {item.jatuh_tempo_label}
                              {item.is_overdue && ' ⚠'}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Progress bar jika sebagian */}
                      {item.status === 'sebagian' && item.jumlah > 0 && (
                        <div className="mt-3">
                          <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                            <span>Progress pembayaran</span>
                            <span>{Math.round((item.jumlah_bayar / item.jumlah) * 100)}%</span>
                          </div>
                          <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-amber-500 transition-all"
                              style={{ width: `${Math.round((item.jumlah_bayar / item.jumlah) * 100)}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Info cara bayar */}
                      {item.status !== 'lunas' && (
                        <div className="mt-3 p-2.5 rounded-lg bg-white/70 border border-white text-xs text-gray-600">
                          <p className="font-semibold mb-0.5">📍 Cara Pembayaran:</p>
                          <p>Bayar langsung ke <strong>bendahara sekolah</strong> atau transfer ke rekening yang tertera.</p>
                          <p className="text-gray-400 mt-1">Kode tagihan: <code className="font-mono">{item.kode_tagihan}</code></p>
                        
                         {/* Tombol upload bukti transfer */}
                          <button
                            onClick={() => setTransferTagihan(item)}
                            className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition text-xs font-medium">
                            <CreditCard className="w-3.5 h-3.5" />
                            Upload Bukti Transfer
                          </button>
                          {/* Midtrans */}
                          <MidtransButton
                            tagihanId={item.id}
                            sisaFormat={item.sisa_format}
                            snapUrl={snapUrl}
                            clientKey={clientKey}/>
                        </div>
                      )}

                      
                    </div>
                    
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
      <TransferModal
  open={!!transferTagihan}
  onClose={() => setTransferTagihan(null)}
  tagihan={transferTagihan}/>
    </AppLayout>
  )
}
