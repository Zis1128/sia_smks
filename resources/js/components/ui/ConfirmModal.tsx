import { cn } from '@/lib/utils'
import { AlertTriangle, CheckCircle2, Info, Trash2, X } from 'lucide-react'

interface ConfirmModalProps {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title?: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  type?: 'danger' | 'success' | 'warning' | 'info'
  loading?: boolean
}

const config = {
  danger: {
    icon: Trash2,
    iconBg: 'bg-red-100 dark:bg-red-900/30',
    iconColor: 'text-red-600 dark:text-red-400',
    btn: 'bg-red-600 hover:bg-red-700',
    ring: 'ring-red-100 dark:ring-red-900/20',
  },
  success: {
    icon: CheckCircle2,
    iconBg: 'bg-green-100 dark:bg-green-900/30',
    iconColor: 'text-green-600 dark:text-green-400',
    btn: 'bg-green-600 hover:bg-green-700',
    ring: 'ring-green-100 dark:ring-green-900/20',
  },
  warning: {
    icon: AlertTriangle,
    iconBg: 'bg-amber-100 dark:bg-amber-900/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    btn: 'bg-amber-600 hover:bg-amber-700',
    ring: 'ring-amber-100 dark:ring-amber-900/20',
  },
  info: {
    icon: Info,
    iconBg: 'bg-blue-100 dark:bg-blue-900/30',
    iconColor: 'text-blue-600 dark:text-blue-400',
    btn: 'bg-blue-600 hover:bg-blue-700',
    ring: 'ring-blue-100 dark:ring-blue-900/20',
  },
}

export function ConfirmModal({
  open, onConfirm, onCancel,
  title = 'Konfirmasi',
  message = 'Apakah Anda yakin?',
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  type = 'warning',
  loading = false,
}: ConfirmModalProps) {
  if (!open) return null

  const cfg  = config[type]
  const Icon = cfg.icon

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className={cn(
        'relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm',
        'ring-4', cfg.ring,
        'animate-in fade-in zoom-in-95 duration-200'
      )}>
        {/* Close button */}
        <button
          onClick={onCancel}
          className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 text-center">
          {/* Icon */}
          <div className={cn(
            'w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4',
            cfg.iconBg
          )}>
            <Icon className={cn('w-7 h-7', cfg.iconColor)} />
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">
            {title}
          </h3>

          {/* Message */}
          <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 px-6 pb-6">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 h-10 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 disabled:opacity-50 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'flex-1 h-10 rounded-xl text-white text-sm font-medium',
              'disabled:opacity-60 flex items-center justify-center gap-2 transition-colors',
              cfg.btn
            )}
          >
            {loading && (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
