import { Link, usePage, router } from '@inertiajs/react'
import { GraduationCap, X, ChevronRight, ArrowLeftRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { NavGroup } from '@/types/nav'
import type { PageProps } from '@/types'
import {
  superadminNav, guruNav, waliKelasNav,
  wakaNav, bendaharaNav, siswaNav, orangTuaNav,
} from '@/config/navigation'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const roleLabels: Record<string, { label: string; color: string }> = {
  superadmin:     { label: 'Super Admin',    color: 'bg-violet-500' },
  guru:           { label: 'Guru',           color: 'bg-blue-500'   },
  wali_kelas:     { label: 'Wali Kelas',     color: 'bg-emerald-500'},
  waka_kurikulum: { label: 'Waka Kurikulum', color: 'bg-amber-500'  },
  bendahara:      { label: 'Bendahara',      color: 'bg-rose-500'   },
  siswa:          { label: 'Siswa',          color: 'bg-cyan-500'   },
  orang_tua:      { label: 'Orang Tua',      color: 'bg-teal-500'   },
}

const roleDashboards: Record<string, string> = {
  superadmin:     '/superadmin/dashboard',
  guru:           '/guru/dashboard',
  wali_kelas:     '/guru/wali-kelas',
  waka_kurikulum: '/guru/dashboard',
  bendahara:      '/bendahara/dashboard',
  siswa:          '/siswa/dashboard',
  orang_tua:      '/orang-tua/dashboard',
}

// URL yang tidak spesifik ke role tertentu
const genericUrls = ['/pengumuman', '/profile', '/notifikasi']

function detectActiveRole(url: string, roles: string[]): string {
  if (url.startsWith('/superadmin')      && roles.includes('superadmin'))   return 'superadmin'
  if (url.startsWith('/bendahara')       && roles.includes('bendahara'))    return 'bendahara'
  if (url.startsWith('/siswa')           && roles.includes('siswa'))        return 'siswa'
  if (url.startsWith('/orang-tua')       && roles.includes('orang_tua'))    return 'orang_tua'
  if (url.startsWith('/wali-kelas')      && roles.includes('wali_kelas'))   return 'wali_kelas'
  if (url.startsWith('/guru/wali-kelas') && roles.includes('wali_kelas'))   return 'wali_kelas'
  if (url.startsWith('/guru')            && roles.includes('guru'))         return 'guru'
  if (url.startsWith('/guru')            && roles.includes('wali_kelas'))   return 'wali_kelas'
  return roles[0] ?? ''
}

function getNavByRole(role: string): NavGroup[] {
  switch (role) {
    case 'superadmin':     return superadminNav
    case 'guru':           return guruNav
    case 'wali_kelas':     return waliKelasNav
    case 'waka_kurikulum': return wakaNav
    case 'bendahara':      return bendaharaNav
    case 'siswa':          return siswaNav
    case 'orang_tua':      return orangTuaNav
    default:               return []
  }
}

function getInitials(name: string): string {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { auth, schoolLogo, appTitle, schoolName } = usePage<PageProps>().props as any
  const { url } = usePage()

  const user  = auth.user
  const roles = (user?.roles ?? []) as string[]

  // Cek apakah URL adalah halaman generic
  const isGenericUrl = genericUrls.some(p => url.startsWith(p))

  // Tentukan role aktif
  const activeRole = (() => {
    if (!isGenericUrl) {
      const detected = detectActiveRole(url, roles)
      if (detected && typeof window !== 'undefined') {
        localStorage.setItem('sia_active_role', detected)
      }
      return detected
    }
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sia_active_role')
      if (saved && roles.includes(saved)) return saved
    }
    return detectActiveRole(url, roles)
  })()

  const navGroups  = getNavByRole(activeRole)
  const otherRoles = roles.filter(r => r !== activeRole)

  // App info dari settings
  const displayTitle  = appTitle  ?? 'SIA'
  const displaySchool = schoolName ?? 'SMKS Islam YPI 2'

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-30 flex flex-col w-64 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{ backgroundColor: 'var(--color-sidebar)' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/10 flex-shrink-0">
          <Link href="/" className="flex items-center gap-3">
            {/* ✅ Logo dari setting atau fallback icon */}
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {schoolLogo ? (
                <img
                  src={schoolLogo}
                  alt="Logo"
                  className="w-full h-full object-contain p-0.5"
                />
              ) : (
                <GraduationCap className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              {/* ✅ App title dari setting */}
              <p className="text-white text-sm font-semibold leading-tight">{displayTitle}</p>
              <p className="text-slate-400 text-[10px] leading-tight truncate max-w-[140px]">
                {displaySchool}
              </p>
            </div>
          </Link>
          <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-1 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-3 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
              {user?.profile ? (
                <img src={user.profile} className="w-9 h-9 rounded-full object-cover" alt="" />
              ) : (
                <span className="text-white text-xs font-semibold">
                  {getInitials(user?.name ?? '?')}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <div className="flex flex-wrap gap-1 mt-0.5">
                {roles.map(r => {
                  const ri = roleLabels[r] ?? { label: r, color: 'bg-gray-500' }
                  return (
                    <span key={r} className={cn(
                      'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium text-white',
                      r === activeRole ? ri.color : 'bg-slate-600'
                    )}>
                      {ri.label}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Role Switcher */}
          {otherRoles.length > 0 && (
            <div className="mt-2.5 space-y-1">
              <p className="text-[10px] text-slate-500 font-semibold uppercase">Ganti Tampilan</p>
              {otherRoles.map(r => {
                const ri   = roleLabels[r] ?? { label: r, color: 'bg-gray-500' }
                const href = roleDashboards[r] ?? '/'
                return (
                  <button key={r} onClick={() => {
                    if (typeof window !== 'undefined') {
                      localStorage.setItem('sia_active_role', r)
                    }
                    router.visit(href)
                  }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-left group">
                    <span className={cn('w-2 h-2 rounded-full flex-shrink-0', ri.color)} />
                    <span className="text-xs text-slate-300 group-hover:text-white flex-1">{ri.label}</span>
                    <ArrowLeftRight className="w-3 h-3 text-slate-500 group-hover:text-slate-300" />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1 scrollbar-thin">
          {navGroups.map((group, gi) => (
            <div key={gi} className="mb-1">
              {group.label && (
                <p className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const isActive = item.exact
                  ? url === item.href
                  : url === item.href || url.startsWith(item.href + '/')
                const Icon = item.icon
                return (
                  <Link key={item.href} href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 group',
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    )}>
                    <Icon className={cn(
                      'w-4 h-4 flex-shrink-0 transition-transform duration-150',
                      isActive ? 'text-white' : 'text-slate-500 group-hover:text-white',
                    )} />
                    <span className="flex-1 font-medium">{item.title}</span>
                    {item.badge && (
                      <span className="ml-auto bg-blue-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-3 h-3 text-white/60" />}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-white/10 flex-shrink-0">
          <p className="text-slate-600 text-[10px] text-center">
            © {new Date().getFullYear()} {displaySchool}
          </p>
        </div>
      </aside>
    </>
  )
}