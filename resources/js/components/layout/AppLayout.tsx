import { useState, useEffect } from 'react'
import { usePage } from '@inertiajs/react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { ToastContainer } from '@/components/ui/Toast'
import SplashScreen from '@/components/ui/SplashScreen'

interface AppLayoutProps {
  children: React.ReactNode
  title?: string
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

export default function AppLayout({ children, title }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { url } = usePage()
  const isDark = useDarkMode()

  // ✅ Splash screen
  const { schoolLogo, appTitle, schoolName, justLoggedIn } =
    usePage<any>().props

  const [showSplash, setShowSplash] = useState<boolean>(
    () => justLoggedIn === true
  )

  useEffect(() => {
    setSidebarOpen(false)
  }, [url])

  return (
    <div
      className="flex h-screen overflow-hidden transition-colors duration-200 dark:bg-gray-900"
      style={{ backgroundColor: isDark ? undefined : 'var(--color-content)' }}
    >
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} title={title} />

        <main
          className="flex-1 overflow-y-auto p-4 lg:p-6 transition-colors duration-200 dark:bg-gray-900"
          style={{ backgroundColor: isDark ? undefined : 'var(--color-content)' }}
        >
          {children}
        </main>
      </div>

      <ToastContainer />

      {/* ✅ Splash screen setelah login */}
      {showSplash && (
        <SplashScreen
          schoolLogo={schoolLogo}
          appTitle={appTitle ?? 'SIA'}
          schoolName={schoolName ?? 'SMKS Islam YPI 2'}
          onComplete={() => setShowSplash(false)}
        />
      )}
    </div>
  )
}