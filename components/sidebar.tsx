'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Plus } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { useSheets } from '@/lib/sheets'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'
import { isNavActive, navItems } from './nav-items'

/** Desktop navigation, shown from 1024px; the floating bottom bar takes over below that. */
export function Sidebar() {
  const pathname = usePathname()
  const { openSheet } = useSheets()
  const { t } = useT()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-width)] flex-col gap-6 border-r border-border bg-card px-4 py-6 lg:flex">
      <p className="px-3 text-2xl font-bold tracking-tight text-primary">{t('sidebar.brand')}</p>

      <Button size="lg" aria-haspopup="dialog" onClick={() => openSheet('add-debt')} className="w-full">
        <Plus aria-hidden />
        {t('nav.addDebt')}
      </Button>

      <nav aria-label={t('nav.main')}>
        <ul className="flex flex-col gap-1">
          {navItems.map(({ href, labelKey, icon: Icon }) => {
            const active = isNavActive(pathname, href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-full px-4 text-base font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring',
                    active ? 'bg-primary/12 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  <Icon aria-hidden className="size-[22px]" strokeWidth={active ? 2.4 : 2} />
                  {t(labelKey)}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
