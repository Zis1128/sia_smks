import { Head, router } from '@inertiajs/react'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  CheckCircle2, Clock, FileX, Heart,
  AlertCircle, Calendar, ChevronLeft,
  ChevronRight, TrendingUp,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SiswaInfo {
  nama: string; nis: string
  kelas: string | null; jurusan: string | null
}
interface HariIni {
  status: string; status_label: string; status_color: string
  jam_masuk: string | null; jam_keluar: string | null
}
interface AbsensiItem {
  id: number; tanggal: string; tanggal_label: string; hari: string
  jam_masuk: string | null; jam_keluar: string | null
  status: string; status_label: string; status_color: string
  keterangan: string | null
}
interface Summary {
  hadir: number; terlambat: number; izin: number
  sakit: number; alfa: number; total: number
}
interface StatsTotal { hadir: number; tidak_hadir: number; total: number; pct: number }
interface KalenderDay {
  tanggal: string; hari: number; bulan_ini: boolean
  is_today: boolean; is_weekend: boolean
  status: string | null; status_color: string | null; jam_masuk: string | null
}
interface IzinItem {
  id: number; jenis: string
  tanggal_mulai_label: string; tanggal_selesai_label: string
  keterangan: string; status: string; status_color: string; durasi: number
}
interface Props {
  siswa: SiswaInfo; hariIni: HariIni | null
  absensiList: AbsensiItem[]; summary: Summary
  statsTotal: StatsTotal; kalender: KalenderDay[]
  riwayatIzin: IzinItem[]
  filters: { bulan: number; tahun: number }
  tahunAktif: { id: number; tahun: string; semester: number } | null
  error?: string
}

const statusConfig = {
  hadir:     { label: 'Hadir',     color: 'bg-green-500',  light: 'bg-green-100 text-green-700',  icon: CheckCircle2 },
  terlambat: { label: 'Terlambat', color: 'bg-amber-500',  light: 'bg-amber-100 text-amber-700',  icon: Clock },
  izin:      { label: 'Izin',      color: 'bg-blue-500',   light: 'bg-blue-100 text-blue-700',    icon: FileX },
  sakit:     { label: 'Sakit',     color: 'bg-violet-500', light: 'bg-violet-100 text-violet-700',icon: Heart },
  alfa:      { label: 'Alfa',      color: 'bg-red-500',    light: 'bg-red-100 text-red-700',      icon: AlertCircle },
}

const BULAN = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember',
]
const HARI_LABEL = ['Sen','Sel','Rab','Kam','Jum','Sab','Min']

// ─── Kalender Component ───────────────────────────────────────────────────────
function KalenderAbsensi({ kalender }: { kalender: KalenderDay[] }) {
  const [tooltip, setTooltip] = useState<KalenderDay | null>(null)

  return (
    <div>
      {/* Header hari */}
      <div className="grid grid-cols-7 mb-1">
        {HARI_LABEL.map(h => (
          <div key={h} className={cn(
            'text-center text-[10px] font-semibold py-1',
            h === 'Min' ? 'text-red-400' : 'text-gray-400'
          )}>{h}</div>
        ))}
      </div>

      {/* Grid kalender */}
      <div className="grid grid-cols-7 gap-0.5">
        {kalender.map((day, i) => {
          const scfg = day.status ? statusConfig[day.status as keyof typeof statusConfig] : null

          return (
            <div
              key={i}
              onMouseEnter={() => day.bulan_ini && day.status && setTooltip(day)}
              onMouseLeave={() => setTooltip(null)}
              className={cn(
                'relative aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-all cursor-default',
                !day.bulan_ini && 'opacity-20',
                day.is_weekend && day.bulan_ini && !day.status && 'text-red-400',
                day.is_today && !day.status && 'ring-2 ring-blue-400 text-blue-600 font-bold',
                day.status && scfg && `${scfg.color} text-white`,
                !day.status && day.bulan_ini && !day.is_weekend && 'bg-gray-50 text-gray-600 hover:bg-gray-100',
              )}
            >
              {day.hari}
              {day.is_today && !day.status && (
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-blue-400" />
              )}
            </div>
          )
        })}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs">
          <p className="font-semibold text-gray-900 mb-1">
            {new Date(tooltip.tanggal).toLocaleDateString('id-ID', { weekday:'long', day:'2-digit', month:'long' })}
          </p>
          <div className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
            statusConfig[tooltip.status as keyof typeof statusConfig]?.light
          )}>
            {statusConfig[tooltip.status as keyof typeof statusConfig]?.label}
          </div>
          {tooltip.jam_masuk && (
            <p className="text-gray-500 mt-1">Masuk: {tooltip.jam_masuk}</p>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-2 mt-3">
        {Object.entries(statusConfig).map(([k, v]) => (
          <div key={k} className="flex items-center gap-1">
            <div className={cn('w-3 h-3 rounded-sm', v.color)} />
            <span className="text-[10px] text-gray-500">{v.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function SiswaAbsensiIndex({
  siswa, hariIni, absensiList, summary, statsTotal,
  kalender, riwayatIzin, filters, tahunAktif, error,
}: Props) {
  const [bulan, setBulan] = useState(filters.bulan)
  const [tahun, setTahun] = useState(filters.tahun)

  function navigateBulan(arah: -1 | 1) {
    let newBulan = bulan + arah
    let newTahun = tahun
    if (newBulan < 1)  { newBulan = 12; newTahun-- }
    if (newBulan > 12) { newBulan = 1;  newTahun++ }
    setBulan(newBulan); setTahun(newTahun)
    router.get('/siswa/absensi', { bulan: newBulan, tahun: newTahun },
      { preserveState: true, replace: true })
  }

  if (error) {
    return (
      <AppLayout title="Absensi Saya">
        <Head title="Absensi Saya" />
        <div className="text-center py-20">
          <p className="text-red-500">{error}</p>
        </div>
      </AppLayout>
    )
  }

  const pctHadir = summary.total > 0
    ? Math.round(((summary.hadir + summary.terlambat) / summary.total) * 100)
    : 0

  return (
    <AppLayout title="Absensi Saya">
      <Head title="Absensi Saya" />

      <PageHeader
        title="Absensi Saya"
        description={`${siswa.kelas ?? '-'} — ${siswa.jurusan ?? '-'}`}
      />

      {/* Status hari ini */}
      <div className={cn(
        'rounded-2xl p-5 mb-6 border-2',
        hariIni
          ? hariIni.status === 'hadir'     ? 'bg-green-50 border-green-200'
          : hariIni.status === 'terlambat' ? 'bg-amber-50 border-amber-200'
          : hariIni.status === 'alfa'      ? 'bg-red-50 border-red-200'
          : 'bg-blue-50 border-blue-200'
          : 'bg-gray-50 border-gray-200'
      )}>
        <div className="flex items-center gap-4">
          <div className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0',
            hariIni
              ? hariIni.status === 'hadir'     ? 'bg-green-100'
              : hariIni.status === 'terlambat' ? 'bg-amber-100'
              : hariIni.status === 'alfa'      ? 'bg-red-100'
              : 'bg-blue-100'
              : 'bg-gray-100'
          )}>
            {hariIni ? (() => {
              const Icon = statusConfig[hariIni.status as keyof typeof statusConfig]?.icon ?? Clock
              return <Icon className={cn('w-7 h-7',
                hariIni.status === 'hadir'     ? 'text-green-600'
              : hariIni.status === 'terlambat' ? 'text-amber-600'
              : hariIni.status === 'alfa'      ? 'text-red-600'
              : 'text-blue-600'
              )} />
            })() : <Calendar className="w-7 h-7 text-gray-400" />}
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium text-gray-500 mb-0.5">
              Status Hari Ini — {new Date().toLocaleDateString('id-ID', { weekday:'long', day:'2-digit', month:'long', year:'numeric' })}
            </p>
            <p className={cn('text-2xl font-bold',
              hariIni
                ? hariIni.status === 'hadir'     ? 'text-green-700'
                : hariIni.status === 'terlambat' ? 'text-amber-700'
                : hariIni.status === 'alfa'      ? 'text-red-700'
                : 'text-blue-700'
                : 'text-gray-500'
            )}>
              {hariIni ? hariIni.status_label : 'Belum Absen'}
            </p>
            {hariIni?.jam_masuk && (
              <p className="text-sm text-gray-500 mt-0.5">
                Masuk: <strong>{hariIni.jam_masuk}</strong>
                {hariIni.jam_keluar && <> · Keluar: <strong>{hariIni.jam_keluar}</strong></>}
              </p>
            )}
          </div>
          {/* Kehadiran total */}
          <div className="hidden sm:block text-right">
            <p className={cn(
              'text-3xl font-bold',
              statsTotal.pct >= 90 ? 'text-green-600' : statsTotal.pct >= 75 ? 'text-amber-600' : 'text-red-600'
            )}>
              {statsTotal.pct}%
            </p>
            <p className="text-xs text-gray-400">Kehadiran {new Date().getFullYear()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kiri: Kalender + Ringkasan */}
        <div className="lg:col-span-1 space-y-4">

          {/* Navigasi bulan */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => navigateBulan(-1)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <ChevronLeft className="w-4 h-4 text-gray-500" />
              </button>
              <h3 className="text-sm font-semibold text-gray-900">
                {BULAN[bulan - 1]} {tahun}
              </h3>
              <button onClick={() => navigateBulan(1)}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                <ChevronRight className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <KalenderAbsensi kalender={kalender} />
          </div>

          {/* Ringkasan bulan ini */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">Ringkasan {BULAN[bulan-1]}</h3>
              <span className={cn(
                'text-sm font-bold',
                pctHadir >= 90 ? 'text-green-600' : pctHadir >= 75 ? 'text-amber-600' : 'text-red-600'
              )}>{pctHadir}%</span>
            </div>

            {/* Progress */}
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
              <div className="h-full rounded-full bg-green-500 transition-all duration-500"
                style={{ width: `${pctHadir}%` }} />
            </div>

            <div className="space-y-1.5">
              {(Object.keys(statusConfig) as Array<keyof typeof statusConfig>).map(s => {
                const cfg = statusConfig[s]
                const count = summary[s] ?? 0
                return (
                  <div key={s} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-2.5 h-2.5 rounded-sm', cfg.color)} />
                      <span className="text-xs text-gray-600">{cfg.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full', cfg.color)}
                          style={{ width: summary.total > 0 ? `${(count / summary.total) * 100}%` : '0%' }} />
                      </div>
                      <span className="text-xs font-semibold text-gray-900 w-4 text-right">{count}</span>
                    </div>
                  </div>
                )
              })}
              <div className="border-t border-gray-100 pt-1.5 flex items-center justify-between">
                <span className="text-xs text-gray-400">Total hari tercatat</span>
                <span className="text-xs font-bold text-gray-900">{summary.total}</span>
              </div>
            </div>
          </div>

          {/* Stats tahunan */}
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-gray-900">Statistik {tahun}</h3>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <div className={cn(
                'text-3xl font-bold',
                statsTotal.pct >= 90 ? 'text-green-600' : statsTotal.pct >= 75 ? 'text-amber-600' : 'text-red-600'
              )}>
                {statsTotal.pct}%
              </div>
              <div className="text-xs text-gray-500">
                <p>{statsTotal.hadir} hari hadir</p>
                <p>{statsTotal.tidak_hadir} hari tidak hadir</p>
              </div>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-green-600 transition-all"
                style={{ width: `${statsTotal.pct}%` }} />
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5">
              {statsTotal.pct >= 90 ? '✓ Kehadiran sangat baik!' :
               statsTotal.pct >= 75 ? '⚠ Kehadiran cukup, pertahankan!' :
               '✗ Kehadiran perlu ditingkatkan'}
            </p>
          </div>
        </div>

        {/* Kanan: Riwayat + Izin */}
        <div className="lg:col-span-2 space-y-4">

          {/* Riwayat absensi bulan ini */}
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">
                Riwayat {BULAN[bulan-1]} {tahun}
                <span className="ml-2 text-xs text-gray-400 font-normal">({absensiList.length} catatan)</span>
              </h3>
            </div>

            {absensiList.length === 0 ? (
              <div className="text-center py-10">
                <Calendar className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">Belum ada data absensi bulan ini.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
                {absensiList.map(item => {
                  const scfg = statusConfig[item.status as keyof typeof statusConfig]
                  const SIcon = scfg?.icon ?? Clock
                  return (
                    <div key={item.id} className={cn(
                      'flex items-center gap-3 px-4 py-3 hover:bg-gray-50/50 transition-colors',
                    )}>
                      <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0', scfg?.light)}>
                        <SIcon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">{item.tanggal_label}</p>
                        {item.keterangan && (
                          <p className="text-xs text-gray-400 truncate">{item.keterangan}</p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', scfg?.light)}>
                          {scfg?.label ?? item.status_label}
                        </span>
                        {item.jam_masuk && (
                          <p className="text-[10px] text-gray-400 mt-0.5 font-mono">
                            {item.jam_masuk}{item.jam_keluar ? ` – ${item.jam_keluar}` : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Riwayat izin */}
          <div className="bg-white rounded-xl border border-gray-100">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900">Riwayat Pengajuan Izin</h3>
            </div>

            {riwayatIzin.length === 0 ? (
              <div className="text-center py-8">
                <FileX className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">Belum ada pengajuan izin.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {riwayatIzin.map(item => (
                  <div key={item.id} className="flex items-start gap-3 px-4 py-3">
                    <div className={cn(
                      'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold',
                      item.jenis === 'sakit' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700'
                    )}>
                      {item.jenis === 'sakit' ? 'S' : 'I'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 capitalize">{item.jenis}</p>
                      <p className="text-xs text-gray-500">
                        {item.tanggal_mulai_label}
                        {item.tanggal_mulai_label !== item.tanggal_selesai_label && (
                          <> — {item.tanggal_selesai_label}</>
                        )}
                        <span className="ml-1 text-gray-400">({item.durasi} hari)</span>
                      </p>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{item.keterangan}</p>
                    </div>
                    <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0', item.status_color)}>
                      {item.status === 'pending'   ? 'Menunggu' :
                       item.status === 'disetujui' ? 'Disetujui' : 'Ditolak'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
