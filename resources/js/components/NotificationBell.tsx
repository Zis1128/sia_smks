import { useState, useEffect, useRef } from 'react'
import { usePage, router } from '@inertiajs/react'
import {
  Bell, CheckCircle2, Clock, AlertCircle,
  CheckCheck, X, ExternalLink,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import axios from 'axios'

interface NotifItem {
  id: string; type: string; icon: string; color: string
  title: string; message: string; url: string | null
  read_at: string | null; created_at: string
}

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

export default function NotificationBell() {
  const { props }   = usePage<any>()
  const [open,      setOpen]    = useState(false)
  const [notifs,    setNotifs]  = useState<NotifItem[]>([])
  // ✅ Sesudah — safe parse, handle undefined/null/NaN
const [unread, setUnread] = useState<number>(
  Number.isFinite(Number(props.notif_count)) ? Number(props.notif_count) : 0
)
  const [loading,   setLoading] = useState(false)
  const dropRef = useRef<HTMLDivElement>(null)

  // Sync unread count dari shared props
  useEffect(() => {
    setUnread(props.notif_count ?? 0)
  }, [props.notif_count])

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  async function loadNotifs() {
    setLoading(true)
    try {
      const { data } = await axios.get('/notifications/fetch')
      setNotifs(data.notifications)
      setUnread(data.unread_count)
    } catch (e) {
      console.error('Failed to load notifications', e)
    } finally {
      setLoading(false)
    }
  }

  function handleOpen() {
    setOpen(v => {
      if (!v) loadNotifs()
      return !v
    })
  }

  async function markRead(id: string) {
    await axios.patch(`/notifications/${id}/read`)
    setNotifs(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    setUnread(prev => Math.max(0, prev - 1))
  }

  async function markAllRead() {
    await axios.patch('/notifications/read-all')
    setNotifs(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })))
    setUnread(0)
  }

  async function dismiss(id: string, e: React.MouseEvent) {
    e.stopPropagation()
    await axios.delete(`/notifications/${id}`)
    setNotifs(prev => prev.filter(n => n.id !== id))
  }

  function handleClick(notif: NotifItem) {
    if (!notif.read_at) markRead(notif.id)
    if (notif.url) {
      setOpen(false)
      router.visit(notif.url)
    }
  }

  return (
    <div className="relative" ref={dropRef}>
      {/* Bell Button */}
      <button onClick={handleOpen}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors">
        <Bell className="w-5 h-5" />
        
{unread > 0 && (
  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
    {unread > 99 ? '99+' : String(unread)}
  </span>
)}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-gray-600" />
              <h3 className="text-sm font-semibold text-gray-900">Notifikasi</h3>
              {unread > 0 && (
                <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-medium">
                  {unread} baru
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unread > 0 && (
                <button onClick={markAllRead}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors">
                  <CheckCheck className="w-3.5 h-3.5" /> Baca Semua
                </button>
              )}
              <button onClick={() => { setOpen(false); router.visit('/notifications') }}
                className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-50">
                Lihat Semua
              </button>
            </div>
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              </div>
            ) : notifs.length === 0 ? (
              <div className="text-center py-8">
                <Bell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Tidak ada notifikasi</p>
              </div>
            ) : (
              notifs.map(notif => {
                const Icon  = iconMap[notif.icon] ?? Bell
                const color = colorMap[notif.color] ?? colorMap.gray
                return (
                  <div key={notif.id}
                    onClick={() => handleClick(notif)}
                    className={cn(
                      'flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50',
                      !notif.read_at && 'bg-blue-50/40'
                    )}>
                    {/* Icon */}
                    <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5', color)}>
                      <Icon className="w-4 h-4" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-semibold text-gray-900">{notif.title}</p>
                        {!notif.read_at && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.message}</p>
                      <p className="text-[10px] text-gray-400 mt-1">{notif.created_at}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0 ml-1">
                      {notif.url && <ExternalLink className="w-3 h-3 text-gray-300" />}
                      <button onClick={e => dismiss(notif.id, e)}
                        className="p-1 rounded-lg hover:bg-gray-200 text-gray-300 hover:text-gray-500 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Footer */}
          {notifs.length > 0 && (
            <div className="border-t border-gray-100 px-4 py-2.5 text-center">
              <button onClick={() => { setOpen(false); router.visit('/notifications') }}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium">
                Lihat semua notifikasi →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
