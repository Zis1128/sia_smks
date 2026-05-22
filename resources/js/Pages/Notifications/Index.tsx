import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { PageHeader } from '@/components/ui/page-header'
import {
  Bell, CheckCircle2, Clock, AlertCircle,
  ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NotifItem {
  id: string; type: string; icon: string; color: string
  title: string; message: string; url: string | null
  read_at: string | null; created_at: string; diff: string
}
interface PageProps { notifications: { data: NotifItem[]; current_page: number; last_page: number } }

const iconMap: Record<string, React.ElementType> = {
  'check-circle': CheckCircle2,
  'clock':        Clock,
  'alert-circle': AlertCircle,
  'bell':         Bell,
}

const colorMap: Record<string, string> = {
  green:  'bg-green-100 text-green-600',
  amber:  'bg-amber-100 text-amber-600',
  red:    'bg-red-100 text-red-600',
  blue:   'bg-blue-100 text-blue-600',
  gray:   'bg-gray-100 text-gray-500',
}

export default function NotificationsIndex({ notifications }: PageProps) {
  return (
    <AppLayout title="Notifikasi">
      <Head title="Notifikasi" />
      <PageHeader title="Notifikasi" description="Semua aktivitas dan pemberitahuan" />

      <div className="max-w-2xl">
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {notifications.data.length === 0 ? (
            <div className="text-center py-16">
              <Bell className="w-12 h-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400">Tidak ada notifikasi</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {notifications.data.map(notif => {
                const Icon  = iconMap[notif.icon] ?? Bell
                const color = colorMap[notif.color] ?? colorMap.gray
                return (
                  <div key={notif.id}
                    onClick={() => notif.url && router.visit(notif.url)}
                    className={cn(
                      'flex items-start gap-4 px-5 py-4 transition-colors',
                      notif.url && 'cursor-pointer hover:bg-gray-50',
                      !notif.read_at && 'bg-blue-50/30'
                    )}>
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', color)}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900">{notif.title}</p>
                        {!notif.read_at && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-0.5">{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-1.5">{notif.created_at} · {notif.diff}</p>
                    </div>
                    {notif.url && <ExternalLink className="w-4 h-4 text-gray-300 flex-shrink-0 mt-1" />}
                  </div>
                )
              })}
            </div>
          )}

          {notifications.last_page > 1 && (
            <div className="flex justify-center gap-2 p-4 border-t border-gray-100">
              {notifications.current_page > 1 && (
                <button onClick={() => router.get('/notifications', { page: notifications.current_page - 1 })}
                  className="h-8 px-4 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">← Prev</button>
              )}
              {notifications.current_page < notifications.last_page && (
                <button onClick={() => router.get('/notifications', { page: notifications.current_page + 1 })}
                  className="h-8 px-4 rounded-lg border border-gray-300 text-xs text-gray-600 hover:bg-gray-50">Next →</button>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
