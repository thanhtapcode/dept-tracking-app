'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { motion } from 'motion/react'
import { Activity, SearchX } from 'lucide-react'
import { buildActivity, formatTime, groupByDay, type ActivityEvent } from '@/lib/activity'
import { useT } from '@/lib/i18n'
import { easeOut } from '@/lib/motion'
import { useDebts } from '@/lib/store'
import { useNow } from '@/lib/use-now'
import { ActivityItem } from '@/components/activity-item'
import { EmptyState } from '@/components/empty-state'
import { HeaderActions } from '@/components/header-actions'
import { FilterChips } from '@/components/filter-chips'
import { Button } from '@/components/ui/button'

type Filter = 'all' | 'debts' | 'repayments' | 'confirmations'

const filterValues: Filter[] = ['all', 'debts', 'repayments', 'confirmations']

const emptyKeys = {
  debts: 'activity.emptyDebts',
  repayments: 'activity.emptyRepayments',
  confirmations: 'activity.emptyConfirmations',
} as const

function matches(event: ActivityEvent, filter: Filter) {
  if (filter === 'all') return true
  if (filter === 'debts') return event.kind === 'debt'
  if (filter === 'repayments') return event.kind === 'repayment' || event.kind === 'settlement'
  return event.kind === 'confirmation'
}

const subscribe = () => () => {}

export function ActivityScreen() {
  // Day groups and times depend on the visitor's time zone, so the feed renders after mount.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  const now = useNow()
  const i18n = useT()
  const { t, locale } = i18n
  const { friends, transactions } = useDebts()
  const [filter, setFilter] = useState<Filter>('all')

  const filterOptions = filterValues.map((value) => ({
    value,
    label: t(value === 'all' ? 'filter.all' : `filter.${value}`),
  }))

  const events = useMemo(() => buildActivity(transactions, friends, t), [transactions, friends, t])
  const visible = useMemo(() => events.filter((event) => matches(event, filter)), [events, filter])
  const groups = useMemo(() => groupByDay(visible, now, i18n), [visible, now, i18n])

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <h1 className="min-w-0 pt-0.5 text-[34px] leading-tight font-bold">{t('activity.title')}</h1>
        <HeaderActions />
      </header>

      <div className="mt-4">
        <FilterChips label={t('activity.filterLabel')} options={filterOptions} value={filter} onChange={setFilter} />
      </div>

      <p role="status" className="sr-only">
        {mounted ? t(visible.length === 1 ? 'activity.shownOne' : 'activity.shownMany', { count: visible.length }) : ''}
      </p>

      {mounted && visible.length === 0 && (
        <EmptyState
          icon={filter === 'all' ? Activity : SearchX}
          title={filter === 'all' ? t('activity.emptyTitle') : t('activity.nothingTitle')}
          description={filter === 'all' ? t('activity.emptyBody') : t(emptyKeys[filter])}
          className="mt-6"
        >
          {filter !== 'all' && (
            <Button variant="secondary" onClick={() => setFilter('all')}>
              {t('activity.showAll')}
            </Button>
          )}
        </EmptyState>
      )}

      {mounted &&
        groups.map((group, index) => (
          <motion.section
            key={`${filter}-${group.key}`}
            aria-labelledby={`day-${group.key}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: Math.min(index, 4) * 0.03, ease: easeOut }}
            className="mt-6"
          >
            <h2 id={`day-${group.key}`} className="mb-2 px-1 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
              {group.label}
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
              {group.events.map((event, eventIndex) => (
                <ActivityItem
                  key={event.id}
                  index={eventIndex}
                  friendFullName={event.friendFullName}
                  sentence={event.sentence}
                  amount={event.amount}
                  timeLabel={formatTime(event.date, locale)}
                  status={event.status}
                  tone={event.tone}
                />
              ))}
            </ul>
          </motion.section>
        ))}
    </>
  )
}
