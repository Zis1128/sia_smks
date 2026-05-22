import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import { Clock, MapPin, User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface JadwalItem {
  id: number; hari: string; jam_mulai: string; jam_selesai: string
  ruang: string | null; mata_pelajaran: string; kode: string; guru: string
}
interface Props {
  jadwal: Record<string, JadwalItem[]>
  kelas:  string | null
}

const HARI = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']

const hariColors: Record<string, string> = {
  Senin:  'border-l-blue-500',
  Selasa: 'border-l-violet-500',
  Rabu:   'border-l-amber-500',
  Kamis:  'border-l-green-500',
  Jumat:  'border-l-rose-500',
  Sabtu:  'border-l-teal-500',
}

export default function JadwalSiswa({ jadwal, kelas }: Props) {
  const totalSesi = Object.values(jadwal).reduce((a, b) => a + b.length, 0)

  return (
    <AppLayout title="Jadwal Pelajaran">
      <Head title="Jadwal Pelajaran" />
      <PageHeader
        title="Jadwal Pelajaran"
        description={`Kelas ${kelas ?? ''} — ${totalSesi} sesi per minggu`}
      />

      {totalSesi === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-16 text-center">
          <p className="text-gray-400 text-sm">Belum ada jadwal pelajaran.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {HARI.map(hari => {
            const items = jadwal[hari] ?? []
            if (items.length === 0) return null
            return (
              <div key={hari} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{hari}</span>
                  <span className="text-xs text-gray-400">{items.length} sesi</span>
                </div>
                <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                  {items.map(item => (
                    <div key={item.id} className={cn('flex items-center gap-4 px-4 py-3 border-l-4', hariColors[hari])}>
                      <div className="w-24 flex-shrink-0">
                        <div className="flex items-center gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                          <Clock className="w-3 h-3" />
                          {item.jam_mulai}
                        </div>
                        <div className="text-xs text-gray-400 ml-4">{item.jam_selesai}</div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.mata_pelajaran}</p>
                        <p className="text-xs text-gray-400">[{item.kode}]</p>
                      </div>
                      <div className="text-right hidden sm:block">
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 justify-end">
                          <User className="w-3 h-3" />
                          {item.guru}
                        </div>
                        {item.ruang && (
                          <div className="flex items-center gap-1 text-xs text-gray-400 justify-end mt-0.5">
                            <MapPin className="w-3 h-3" />
                            {item.ruang}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </AppLayout>
  )
}