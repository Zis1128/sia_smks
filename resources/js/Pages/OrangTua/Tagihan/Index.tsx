import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  ReceiptText, CheckCircle2, AlertCircle,
  Clock, TrendingUp, Wallet,
  ChevronDown, ChevronUp, GraduationCap,
  Phone, MessageCircle,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface OrangTuaInfo { nama: string; hubungan: string }
interface SiswaInfo    { nama: string; nis: string; kelas: string | null; jurusan: string | null }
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
  orangTua: OrangTuaInfo; siswa: SiswaInfo
  tagihan: TagihanItem[]; tagihanMendesak: TagihanItem[]
  byKategori: ByKategori; summary: Summary
  tahunAktif: { id: number; tahun: string; semester: number } | null
  tahunAkademik: TahunOption[]
  filters: { tahun_akademik_id?: number }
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
  spp:      'bg-blue-50 border-blue-200',
  du:       'bg-amber-50 border-amber-200',
  seragam:  'bg-teal-50 border-teal-200',
  kegiatan: 'bg-violet-50 border-violet-200',
  lainnya:  'bg-gray-50 border-gray-200',
}

export default function OrangTuaTagihanIndex({
  orangTua, siswa, tagihan, tagihanMendesak, byKategori,
  summary, tahunAktif, tahunAkademik, filters, error,
}: Props) {
  const [filterStatus,   setFilterStatus]   = useState('')
  const [filterKategori, setFilterKategori] = useState('')
  const [expanded,       setExpanded]       = useState<number | null>(null)
  const [selectedTahun,  setSelectedTahun]  = useState(String(filters.tahun_akademik_id ?? tahunAktif?.id ?? ''))

  function loadTahun(tahunId: string) {
    setSelectedTahun(tahunId)
    router.get('/orang-tua/tagihan', { tahun_akademik_id: tahunId }, { preserveState: true, replace: true })
  }

  const filtered = tagihan.filter(t => {
    if (filterStatus    && t.status   !== filterStatus)    return false
    if (filterKategori  && t.kategori !== filterKategori)  return false
    return true
  })

  if (error) {
    return (
      <AppLayout title="Tagihan Anak">
        <Head title="Tagihan Anak" />
        <div className="text-center py-20">
          <GraduationCap className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-red-500 text-sm">{error}</p>
          <p className="text-gray-400 text-xs mt-2">Hubungi admin sekolah untuk menghubungkan akun Anda dengan data siswa.</p>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Tagihan Anak">
      <Head title="Tagihan Anak" />

      <PageHeader
        title="Tagihan Anak"
        description={`Pantau pembayaran putra/putri Anda`}
        actions={
          <select value={selectedTahun} onChange={e => loadTahun(e.target.value)}
            className="h-9 px-3 rounded-lg border border-gray-300 text-sm outline-none focus:border-blue-500 bg-white">
            {tahunAkademik.map(t => (
              <option key={t.id} value={t.id}>{t.tahun} Sem {t.semester}</option>
            ))}
          </select>
        }
      />

      {/* Info anak */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center flex-shrink-0">
            <GraduationCap className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900">{siswa.nama}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              NIS: {siswa.nis} • {siswa.kelas} • {siswa.jurusan}
            </p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-xs text-gray-400">{orangTua.hubungan} dari</p>
            <p className="text-sm font-medium text-gray-700">{orangTua.nama}</p>
          </div>
        </div>
      </div>

      {/* Alert tagihan mendesak */}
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
              <p className={cn('text-sm font-semibold mb-2',
                summary.jumlah_overdue > 0 ? 'text-red-800' : 'text-amber-800'
              )}>
                {summary.jumlah_overdue > 0
                  ? `⚠️ ${summary.jumlah_overdue} tagihan anak Anda sudah melewati jatuh tempo!`
                  : '🔔 Tagihan yang perlu segera dilunasi:'
                }
              </p>
              <div className="space-y-2">
                {tagihanMendesak.map(t => (
                  <div key={t.id} className={cn(
                    'flex items-center justify-between p-2.5 rounded-lg',
                    t.is_overdue ? 'bg-red-100/60' : 'bg-amber-100/60'
                  )}>
                    <div>
                      <p className={cn('text-xs font-semibold',
                        t.is_overdue ? 'text-red-800' : 'text-amber-800'
                      )}>
                        {t.jenis} {t.nama_bulan && `— ${t.nama_bulan} ${t.tahun}`}
                      </p>
                      {t.jatuh_tempo_label && (
                        <p className={cn('text-[10px] mt-0.5',
                          t.is_overdue ? 'text-red-600' : 'text-amber-600'
                        )}>
                          {t.is_overdue ? 'Lewat jatuh tempo:' : 'Jatuh tempo:'} {t.jatuh_tempo_label}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className={cn('text-sm font-bold',
                        t.is_overdue ? 'text-red-700' : 'text-amber-700'
                      )}>
                        {t.sisa_format}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Info cara bayar */}
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <div className="flex items-center gap-1.5 bg-white/70 rounded-lg px-3 py-1.5">
                  <Phone className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-gray-600">Hubungi bendahara sekolah</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white/70 rounded-lg px-3 py-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-green-500" />
                  <span className="text-gray-600">Konfirmasi via WhatsApp</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          {
            label: 'Total Tagihan', value: formatRp(summary.total_tagihan),
            sub: `${summary.total_count} tagihan`, color: 'text-gray-600', icon: Wallet, bg: 'bg-gray-100',
          },
          {
            label: 'Sudah Dibayar', value: formatRp(summary.total_bayar),
            sub: `${summary.jumlah_lunas} lunas`, color: 'text-green-600', icon: CheckCircle2, bg: 'bg-green-50',
          },
          {
            label: 'Sisa Tagihan', value: formatRp(summary.total_sisa),
            sub: `${summary.jumlah_belum} belum lunas`, color: 'text-red-600', icon: AlertCircle, bg: 'bg-red-50',
          },
          {
            label: 'Progress', value: `${summary.pct_lunas}%`,
            sub: 'tagihan dilunasi', color: summary.pct_lunas >= 80 ? 'text-green-600' : summary.pct_lunas >= 50 ? 'text-amber-600' : 'text-red-600',
            icon: TrendingUp, bg: summary.pct_lunas >= 80 ? 'bg-green-50' : summary.pct_lunas >= 50 ? 'bg-amber-50' : 'bg-red-50',
          },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', s.bg, s.color)}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs text-gray-500">{s.label}</span>
            </div>
            <p className={cn('text-lg font-bold', s.color)}>{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
            {s.label === 'Progress' && (
              <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className={cn('h-full rounded-full',
                  summary.pct_lunas >= 80 ? 'bg-green-500' : summary.pct_lunas >= 50 ? 'bg-amber-500' : 'bg-red-500'
                )} style={{ width: `${summary.pct_lunas}%` }} />
              </div>
            )}
          </div>
        ))}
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
                      <span className="text-xs font-medium text-gray-700">{kat.toUpperCase()}</span>
                      <span className="text-[10px] text-gray-400">({data.count} tagihan)</span>
                    </div>
                    <div className="text-xs text-right">
                      <span className="font-semibold text-gray-900">{formatRp(data.bayar)}</span>
                      <span className="text-gray-400"> / {formatRp(data.total)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full', kategoriColor[kat] ?? 'bg-gray-400')}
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
        <div className="flex flex-wrap gap-2 p-4 border-b border-gray-100 items-center">
          <h3 className="text-sm font-semibold text-gray-900 flex-1">
            Rincian Tagihan
            <span className="ml-2 text-xs font-normal text-gray-400">({filtered.length})</span>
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
              const scfg      = statusConfig[item.status as keyof typeof statusConfig]
              const SIcon     = scfg?.icon ?? AlertCircle
              const isExpanded = expanded === item.id

              return (
                <div key={item.id}>
                  <button
                    onClick={() => setExpanded(isExpanded ? null : item.id)}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50/50 transition-colors text-left',
                      item.is_overdue && 'bg-red-50/30'
                    )}>
                    {/* Kategori icon */}
                    <div className={cn(
                      'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold',
                      kategoriColor[item.kategori ?? ''] ?? 'bg-gray-400'
                    )}>
                      {(item.kategori ?? 'L').toUpperCase().slice(0, 2)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-gray-900">{item.jenis}</p>
                        {item.bulan && (
                          <span className="text-xs text-gray-400">{item.nama_bulan} {item.tahun}</span>
                        )}
                        {item.is_overdue && (
                          <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium animate-pulse">
                            Jatuh Tempo!
                          </span>
                        )}
                      </div>
                      {item.jatuh_tempo_label && item.status !== 'lunas' && (
                        <p className={cn('text-[10px] mt-0.5',
                          item.is_overdue ? 'text-red-500 font-medium' : 'text-gray-400'
                        )}>
                          {item.is_overdue ? '⚠ Lewat: ' : 'Tempo: '}
                          {item.jatuh_tempo_label}
                        </p>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-bold text-gray-900">{item.jumlah_format}</p>
                      <span className={cn('inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-0.5', scfg?.color)}>
                        <SIcon className="w-2.5 h-2.5" />{scfg?.label}
                      </span>
                    </div>

                    <div className="flex-shrink-0 ml-1 text-gray-400">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {/* Detail */}
                  {isExpanded && (
                    <div className={cn('px-4 pb-4 border-t border-gray-100', kategoriLight[item.kategori ?? ''] ?? 'bg-gray-50')}>
                      <div className="pt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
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
                            <p className={cn('text-sm font-medium', item.is_overdue ? 'text-red-600 font-bold' : 'text-gray-700')}>
                              {item.jatuh_tempo_label} {item.is_overdue && '⚠'}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold mb-0.5">Kode Tagihan</p>
                          <p className="text-xs font-mono text-gray-600">{item.kode_tagihan}</p>
                        </div>
                      </div>

                      {/* Progress bar pembayaran */}
                      {item.status === 'sebagian' && item.jumlah > 0 && (
                        <div className="mb-3">
                          <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                            <span>Progress pembayaran</span>
                            <span>{Math.round((item.jumlah_bayar / item.jumlah) * 100)}%</span>
                          </div>
                          <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-amber-500 transition-all"
                              style={{ width: `${Math.round((item.jumlah_bayar / item.jumlah) * 100)}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Cara bayar */}
                      {item.status !== 'lunas' && (
                        <div className="p-3 rounded-xl bg-white/70 border border-white text-xs text-gray-600">
                          <p className="font-semibold text-gray-800 mb-1.5">📍 Cara Pembayaran:</p>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0">1</span>
                              <span>Datang langsung ke <strong>bendahara sekolah</strong> dengan membawa kode tagihan</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-4 h-4 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0">2</span>
                              <span>Transfer ke rekening sekolah, lalu konfirmasi ke bendahara</span>
                            </div>
                          </div>
                          <p className="text-gray-400 mt-2">Kode: <code className="font-mono bg-gray-100 px-1 rounded">{item.kode_tagihan}</code></p>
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
    </AppLayout>
  )
}
