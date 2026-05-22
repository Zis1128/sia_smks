import { LucideIcon } from 'lucide-react'

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
  badge?: string | number
  permission?: string
  children?: NavItem[]
  exact?: boolean 
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}