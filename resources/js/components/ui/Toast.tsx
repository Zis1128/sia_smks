import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ToastItem {
  id: number
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
}

const config = {
  success: { icon: CheckCircle2, style: 'bg-green-50 border-green-200 dark:bg-green-900/30 dark:border-green-700', text: 'text-green-800 dark:text-green-300', icon_: 'text-green-600', bar: 'bg-green-500' },
  error:   { icon: XCircle,      style: 'bg-red-50 border-red-200 dark:bg-red-900/30 dark:border-red-700',         text: 'text-red-800 dark:text-red-300',     icon_: 'text-red-600',   bar: 'bg-red-500'   },
  warning: { icon: AlertTriangle,style: 'bg-amber-50 border-amber-200 dark:bg-amber-900/30 dark:border-amber-700', text: 'text-amber-800 dark:text-amber-300', icon_: 'text-amber-600', bar: 'bg-amber-500' },
  info:    { icon: Info,         style: 'bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-700',     text: 'text-blue-800 dark:text-blue-300',   icon_: 'text-blue-600',  bar: 'bg-blue-500'  },
}

let _id = 0
const DURATION = 4000

function SingleToast({ toast, onRemove }: { toast: ToastItem; onRemove: (id: number) => void }) {
  const [visible,  setVisible]  = useState(false)
  const [progress, setProgress] = useState(100)
  const cfg = config[toast.type]
  const Icon = cfg.icon

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))

    const interval = setInterval(() => {
      setProgress(p => Math.max(0, p - (100 / (DURATION / 100))))
    }, 100)

    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(() => onRemove(toast.id), 300)
    }, DURATION)

    return () => { clearInterval(interval); clearTimeout(timer) }
  }, [])

  return (
    <div className={cn(
      'relative flex items-start gap-3 w-80 px-4 py-3.5 rounded-xl border shadow-lg overflow-hidden',
      'transition-all duration-300 ease-out',
      cfg.style,
      visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
    )}>
      <Icon className={cn('w-5 h-5 flex-shrink-0 mt-0.5', cfg.icon_)} />
      <p className={cn('flex-1 text-sm font-medium leading-snug pr-5', cfg.text)}>{toast.message}</p>
      <button onClick={() => { setVisible(false); setTimeout(() => onRemove(toast.id), 300) }}
        className={cn('absolute top-2.5 right-2.5 opacity-50 hover:opacity-100 transition-opacity', cfg.text)}>
        <X className="w-3.5 h-3.5" />
      </button>
      {/* Progress bar */}
      <div className={cn('absolute bottom-0 left-0 h-0.5 rounded-full transition-all duration-100', cfg.bar)}
        style={{ width: `${progress}%` }} />
    </div>
  )
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  function addToast(type: ToastItem['type'], message: string) {
    if (!message) return
    const id = ++_id
    setToasts(t => [...t, { id, type, message }])
  }

  function removeToast(id: number) {
    setToasts(t => t.filter(x => x.id !== id))
  }

  useEffect(() => {
    // ✅ Listen ke Inertia router events — paling reliable
    const unsubSuccess = router.on('success', (event) => {
      const flash = (event.detail.page.props as any).flash
      if (flash?.success) addToast('success', flash.success)
      if (flash?.error)   addToast('error',   flash.error)
      if (flash?.warning) addToast('warning', flash.warning)
      if (flash?.info)    addToast('info',    flash.info)
    })

    // ✅ Handle custom events (untuk trigger manual)
    const handleCustom = (e: Event) => {
      const { type, message } = (e as CustomEvent).detail
      addToast(type, message)
    }
    window.addEventListener('toast', handleCustom)

    // ✅ Handle flash saat halaman pertama kali load
    const initialFlash = (window as any).__inertia_flash
    if (initialFlash?.success) addToast('success', initialFlash.success)
    if (initialFlash?.error)   addToast('error',   initialFlash.error)

    return () => {
      unsubSuccess()
      window.removeEventListener('toast', handleCustom)
    }
  }, [])

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <SingleToast toast={toast} onRemove={removeToast} />
        </div>
      ))}
    </div>
  )
}

// Helper manual trigger dari komponen manapun
export const toast = {
  success: (msg: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'success', message: msg } })),
  error:   (msg: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'error',   message: msg } })),
  warning: (msg: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'warning', message: msg } })),
  info:    (msg: string) => window.dispatchEvent(new CustomEvent('toast', { detail: { type: 'info',    message: msg } })),
}