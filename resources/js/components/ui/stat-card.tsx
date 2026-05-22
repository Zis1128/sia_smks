import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: { value: number; label: string }
  color?: 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'cyan'
  className?: string
}

const colorMap = {
  blue:   { bg: 'bg-blue-50',   icon: 'text-blue-600',   iconBg: 'bg-blue-100' },
  green:  { bg: 'bg-green-50',  icon: 'text-green-600',  iconBg: 'bg-green-100' },
  amber:  { bg: 'bg-amber-50',  icon: 'text-amber-600',  iconBg: 'bg-amber-100' },
  red:    { bg: 'bg-red-50',    icon: 'text-red-600',    iconBg: 'bg-red-100' },
  violet: { bg: 'bg-violet-50', icon: 'text-violet-600', iconBg: 'bg-violet-100' },
  cyan:   { bg: 'bg-cyan-50',   icon: 'text-cyan-600',   iconBg: 'bg-cyan-100' },
}

export function StatCard({
  title, value, description, icon: Icon,
  trend, color = 'blue', className,
}: StatCardProps) {
  const colors = colorMap[color]

  return (
    <div className={cn(
      'bg-white rounded-xl border border-gray-100 p-5 flex items-start gap-4 hover:shadow-sm transition-shadow',
      className
    )}>
      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', colors.iconBg)}>
        <Icon className={cn('w-5 h-5', colors.icon)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {description && (
          <p className="text-xs text-gray-400 mt-1">{description}</p>
        )}
        {trend && (
          <div className={cn(
            'inline-flex items-center gap-1 text-xs font-medium mt-1.5',
            trend.value >= 0 ? 'text-green-600' : 'text-red-600'
          )}>
            <span>{trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
            <span className="text-gray-400 font-normal">{trend.label}</span>
          </div>
        )}
      </div>
    </div>
  )
}