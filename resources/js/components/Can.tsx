import { usePermission } from '@/hooks/usePermission'

interface CanProps {
  permission?: string
  role?: string | string[]
  anyPermission?: string[]
  fallback?: React.ReactNode
  children: React.ReactNode
}

export function Can({
  permission,
  role,
  anyPermission,
  fallback = null,
  children,
}: CanProps) {
  const { can, hasRole, hasAnyPermission } = usePermission()

  let allowed = false

  if (permission) {
    allowed = can(permission)
  } else if (role) {
    allowed = hasRole(role)
  } else if (anyPermission) {
    allowed = hasAnyPermission(anyPermission)
  }

  if (!allowed) return <>{fallback}</>

  return <>{children}</>
}