'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { useSheets } from '@/lib/sheets'
import { cn } from '@/lib/utils'
import { GlassSurface } from './glass-surface'
import { isNavActive, navItems, type NavItem } from './nav-items'

function Tab({ href, labelKey, icon: Icon, active }: NavItem & { active: boolean }) {
  const { t } = useT()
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
      <span
        className={cn(
          'relative max-w-full truncate text-[11px] leading-none font-medium min-[360px]:px-0.5 min-[360px]:text-xs',
          active ? 'text-primary' : 'text-muted-foreground',
        )}
      >
        {t(labelKey)}
      </span>
    </Link>
  )
}

export function BottomNavigation() {
  const pathname = usePathname()
  const { openSheet } = useSheets()
  const { t } = useT()

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[430px] px-3 min-[360px]:px-4 pb-[calc(env(safe-area-inset-bottom)+var(--nav-offset))] lg:hidden">
      <GlassSurface className="pointer-events-auto rounded-full p-1.5 min-[360px]:p-2">
        <nav aria-label={t('nav.main')} className="flex items-center">
          {navItems.slice(0, 2).map((item) => (
            <Tab key={item.href} {...item} active={isNavActive(pathname, item.href)} />
          ))}
          <button
            type="button"
            aria-label={t('nav.addDebt')}
            aria-haspopup="dialog"
            onClick={() => openSheet('add-debt')}
            className="mx-0.5 flex size-14 min-[360px]:mx-1 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97]"
          >
            <Plus aria-hidden className="size-7" strokeWidth={2.4} />
          </button>
          {navItems.slice(2).map((item) => (
            <Tab key={item.href} {...item} active={isNavActive(pathname, item.href)} />
          ))}
        </nav>
      </GlassSurface>
    </div>
  )
}
