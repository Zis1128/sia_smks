import { useState, useRef, useEffect } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme, type Theme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'

const options: { value: Theme; label: string; icon: React.ElementType }[] = [
  { value: 'light',  label: 'Terang',  icon: Sun     },
  { value: 'dark',   label: 'Gelap',   icon: Moon    },
  { value: 'system', label: 'Sistem',  icon: Monitor },
]

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [open, setOpen]     = useState(false)
  const ref                 = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  const current = options.find(o => o.value === theme) ?? options[0]
  const Icon    = current.icon

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(v => !v)}
        className={cn(
          'w-9 h-9 rounded-xl flex items-center justify-center transition-colors',
          'text-gray-500 hover:text-gray-700 hover:bg-gray-100',
          'dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-white/10',
          open && 'bg-gray-100 dark:bg-white/10'
        )}
        title="Ganti tema">
        <Icon className="w-4 h-4" />
      </button>

      {open && (
        <div className={cn(
          'absolute right-0 top-11 w-36 rounded-xl shadow-lg border overflow-hidden z-50',
          'bg-white border-gray-200',
          'dark:bg-gray-800 dark:border-gray-700'
        )}>
          {options.map(opt => {
            const OptIcon = opt.icon
            const active  = theme === opt.value
            return (
              <button key={opt.value}
                onClick={() => { setTheme(opt.value); setOpen(false) }}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors',
                  active
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                    : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-white/5'
                )}>
                <OptIcon className="w-4 h-4 flex-shrink-0" />
                {opt.label}
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
