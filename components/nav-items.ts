import { Activity, House, Settings, Users, type LucideIcon } from 'lucide-react'
import type { TranslationKey } from '@/locales'

export interface NavItem {
  href: string
  labelKey: TranslationKey
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { href: '/', labelKey: 'nav.home', icon: House },
  { href: '/friends', labelKey: 'nav.friends', icon: Users },
  { href: '/activity', labelKey: 'nav.activity', icon: Activity },
  { href: '/settings', labelKey: 'nav.settings', icon: Settings },
]

export const isNavActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname.startsWith(href)
