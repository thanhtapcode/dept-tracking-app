'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { Activity, House, Plus, Settings, Users, type LucideIcon } from 'lucide-react'
import { useSheets } from '@/lib/sheets'
import { cn } from '@/lib/utils'
import { GlassSurface } from './glass-surface'

const tabs: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/', label: 'Home', icon: House },
  { href: '/friends', label: 'Friends', icon: Users },
  { href: '/activity', label: 'Activity', icon: Activity },
  { href: '/settings', label: 'Settings', icon: Settings },
]

function Tab({ href, label, icon: Icon, active }: (typeof tabs)[number] & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className="relative flex h-14 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {active && (
        <motion.span
          layoutId="nav-pill"
          className="absolute inset-0 rounded-full bg-primary/12"
          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
        />
      )}
      <Icon
        aria-hidden
        className={cn('relative size-[22px]', active ? 'text-primary' : 'text-muted-foreground')}
        strokeWidth={active ? 2.4 : 2}
      />
      <span className={cn('relative text-xs leading-none font-medium', active ? 'text-primary' : 'text-muted-foreground')}>
        {label}
      </span>
    </Link>
  )
}

export function BottomNavigation() {
  const pathname = usePathname()
  const { openSheet } = useSheets()

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] px-4 pb-[calc(env(safe-area-inset-bottom)+var(--nav-offset))]">
      <GlassSurface className="pointer-events-auto rounded-full p-2">
        <nav aria-label="Main" className="flex items-center">
          {tabs.slice(0, 2).map((tab) => (
            <Tab key={tab.href} {...tab} active={isActive(tab.href)} />
          ))}
          <button
            type="button"
            aria-label="Add debt"
            aria-haspopup="dialog"
            onClick={() => openSheet('add-debt')}
            className="mx-1 flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95"
          >
            <Plus aria-hidden className="size-7" strokeWidth={2.4} />
          </button>
          {tabs.slice(2).map((tab) => (
            <Tab key={tab.href} {...tab} active={isActive(tab.href)} />
          ))}
        </nav>
      </GlassSurface>
    </div>
  )
}
