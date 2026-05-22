import { usePage } from '@inertiajs/react'
import type { PageProps } from '@/types'

export function usePermission() {
  const { auth } = usePage<PageProps>().props

  const user = auth.user

  function can(permission: string): boolean {
    if (!user) return false
    return user.permissions.includes(permission)
  }

  function hasRole(role: string | string[]): boolean {
    if (!user) return false
    if (Array.isArray(role)) {
      return role.some((r) => user.roles.includes(r))
    }
    return user.roles.includes(role)
  }

  function hasAnyPermission(permissions: string[]): boolean {
    if (!user) return false
    return permissions.some((p) => user.permissions.includes(p))
  }

  function hasAllPermissions(permissions: string[]): boolean {
    if (!user) return false
    return permissions.every((p) => user.permissions.includes(p))
  }

  const isSuperadmin    = hasRole('superadmin')
  const isGuru          = hasRole('guru')
  const isWaliKelas     = hasRole('wali_kelas')
  const isWaka          = hasRole('waka_kurikulum')
  const isBendahara     = hasRole('bendahara')
  const isSiswa         = hasRole('siswa')
  const isOrangTua      = hasRole('orang_tua')

  return {
    can,
    hasRole,
    hasAnyPermission,
    hasAllPermissions,
    isSuperadmin,
    isGuru,
    isWaliKelas,
    isWaka,
    isBendahara,
    isSiswa,
    isOrangTua,
    user,
  }
}