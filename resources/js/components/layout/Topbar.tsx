import { Link, router, usePage } from '@inertiajs/react'
import {
  Menu, LogOut, User,
  ChevronDown, Settings,
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import NotificationBell from '@/components/NotificationBell'
import { ThemeToggle } from '@/components/ThemeToggle'
import { cn, getInitials } from '@/lib/utils'
import type { PageProps } from '@/types'

interface TopbarProps {
  onMenuClick: () => void
  title?: string
}

function useClickOutside(ref: React.RefObject<HTMLElement>, handler: () => void) {
  useEffect(() => {
    const listener = (e: MouseEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return
      handler()
    }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler])
}

function useDarkMode() {
  const [isDark, setIsDark] = useState(
    () => document.documentElement.classList.contains('dark')
  )
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'))
    })
    observer.observe(document.documentElement, { attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])
  return isDark
}

export function Topbar({ onMenuClick, title }: TopbarProps) {
  const isDark = useDarkMode()
  const { auth, flash } = usePage<PageProps>().props
  const user = auth.user

  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null!)
  useClickOutside(profileRef, () => setProfileOpen(false))

  function handleLogout() {
    router.post('/logout')
  }

  return (
    <>   

      <header
  className="h-16 flex items-center justify-between px-4 lg:px-6 gap-4 flex-shrink-0 border-b border-gray-100 dark:bg-gray-900 dark:border-gray-800 transition-colors duration-200"
  style={{ backgroundColor: isDark ? undefined : 'var(--color-topbar)' }}
>
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          {title && (
            <h1 className="text-base font-semibold text-gray-900 dark:text-white hidden sm:block">
              {title}
            </h1>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center gap-1">

          {/* ✅ ThemeToggle — 3 mode: Terang / Gelap / Sistem, persist localStorage */}
          <ThemeToggle />

          {/* Notifikasi */}
          <NotificationBell />

          {/* Profile dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className={cn(
                'flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg transition-colors',
                'hover:bg-gray-100 dark:hover:bg-white/10'
              )}
            >
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {user?.photo ? (
                  <img src={user.photo} className="w-7 h-7 object-cover" alt="" />
                ) : (
                  <span className="text-white text-xs font-semibold">
                    {getInitials(user?.name ?? '?')}
                  </span>
                )}
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden sm:block max-w-28 truncate">
                {user?.name}
              </span>
              <ChevronDown className={cn(
                'w-3.5 h-3.5 text-gray-400 transition-transform hidden sm:block',
                profileOpen && 'rotate-180'
              )} />
            </button>

            {profileOpen && (
              <div className={cn(
                'absolute right-0 top-11 w-56 rounded-xl shadow-lg border z-50 py-1',
                'bg-white border-gray-100',
                'dark:bg-gray-800 dark:border-gray-700'
              )}>
                {/* Info user */}
                <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.email}</p>
                </div>

                {/* Menu items */}
                <button
                  onClick={() => { router.visit('/profile'); setProfileOpen(false) }}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-left',
                    'text-gray-700 hover:bg-gray-50',
                    'dark:text-gray-300 dark:hover:bg-white/5'
                  )}
                >
                  <User className="w-4 h-4 text-gray-400" />
                  Profil Saya
                </button>

                <Link
                  href="/superadmin/settings"
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                    'text-gray-700 hover:bg-gray-50',
                    'dark:text-gray-300 dark:hover:bg-white/5'
                  )}
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings className="w-4 h-4 text-gray-400" />
                  Pengaturan
                </Link>

                <div className="border-t border-gray-100 dark:border-gray-700 mt-1 pt-1">
                  <button
                    onClick={handleLogout}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                      'text-red-600 hover:bg-red-50',
                      'dark:text-red-400 dark:hover:bg-red-500/10'
                    )}
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  )
}