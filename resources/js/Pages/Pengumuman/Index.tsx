import { Head } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Bell, AlertTriangle, Info, Calendar } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PengumumanItem {
  id: number; judul: string; isi: string
  sasaran: string; sasaran_label: string
  prioritas: string; prioritas_label: string; prioritas_color: string
  published_at: string | null; expired_at: string | null; dibuat_oleh: string | null
}
interface Props { pengumuman: PengumumanItem[]; role: string }

const prioritasIcon: Record<string, React.ElementType> = {
  normal: Info, penting: Bell, mendesak: AlertTriangle
}

export default function PengumumanPublic({ pengumuman }: Props) {
  return (
    <AppLayout title="Pengumuman">
      <Head title="Pengumuman Sekolah" />

      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600" /> Pengumuman Sekolah
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Informasi terbaru dari SMKS Islam YPI 2 Way Jepara</p>
      </div>

      {pengumuman.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <Bell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">Belum ada pengumuman.</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {pengumuman.map(item => {
            const Icon = prioritasIcon[item.prioritas] ?? Info
            return (
              <div key={item.id} className={cn(
                'bg-white rounded-2xl border p-5',
                item.prioritas === 'mendesak' ? 'border-red-200 shadow-red-50 shadow-sm' :
                item.prioritas === 'penting'  ? 'border-amber-200' : 'border-gray-100'
              )}>
                {/* Header */}
                <div className="flex items-start gap-3 mb-3">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border', item.prioritas_color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <h3 className="text-sm font-bold text-gray-900">{item.judul}</h3>
                      <span className={cn('text-[10px] font-medium px-2 py-0.5 rounded-full border', item.prioritas_color)}>
                        {item.prioritas_label}
                      </span>
                      {item.sasaran !== 'semua' && (
                        <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                          {item.sasaran_label}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {item.published_at}
                      {item.dibuat_oleh && <span>· {item.dibuat_oleh}</span>}
                    </div>
                  </div>
                </div>

                {/* Isi */}
                <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50 rounded-xl p-4">
                  {item.isi}
                </div>

                {item.expired_at && (
                  <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Berlaku hingga: {item.expired_at}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </AppLayout>
  )
}
