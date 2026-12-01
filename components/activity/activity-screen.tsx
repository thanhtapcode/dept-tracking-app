'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { motion } from 'motion/react'
import { Activity, SearchX } from 'lucide-react'
import { buildActivity, formatTime, groupByDay, type ActivityEvent } from '@/lib/activity'
import { useDebts } from '@/lib/store'
import { useNow } from '@/lib/use-now'
import { ActivityItem } from '@/components/activity-item'
import { EmptyState } from '@/components/empty-state'
import { FilterChips } from '@/components/filter-chips'
import { Button } from '@/components/ui/button'

type Filter = 'all' | 'debts' | 'repayments' | 'confirmations'

const filterOptions: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'debts', label: 'Debts' },
  { value: 'repayments', label: 'Repayments' },
  { value: 'confirmations', label: 'Confirmations' },
]

const emptyCopy: Record<Exclude<Filter, 'all'>, string> = {
  debts: 'No debts have been added yet.',
  repayments: 'No repayments have been recorded yet.',
  confirmations: 'Nothing has been confirmed yet.',
}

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
  const { friends, transactions, repayments } = useDebts()
  const [filter, setFilter] = useState<Filter>('all')

  const events = useMemo(() => buildActivity(transactions, repayments, friends), [transactions, repayments, friends])
  const visible = useMemo(() => events.filter((event) => matches(event, filter)), [events, filter])
  const groups = useMemo(() => groupByDay(visible, now), [visible, now])

  return (
    <>
      <header>
        <h1 className="text-[34px] leading-tight font-bold">Activity</h1>
      </header>

      <div className="mt-4">
        <FilterChips label="Filter activity" options={filterOptions} value={filter} onChange={setFilter} />
      </div>

      <p role="status" className="sr-only">
        {mounted ? `${visible.length} ${visible.length === 1 ? 'event' : 'events'} shown` : ''}
      </p>

      {mounted && visible.length === 0 && (
        <EmptyState
          icon={filter === 'all' ? Activity : SearchX}
          title={filter === 'all' ? 'No activity yet' : 'Nothing to show'}
          description={filter === 'all' ? 'Debts, repayments and confirmations will show up here.' : emptyCopy[filter]}
          className="mt-6"
        >
          {filter !== 'all' && (
            <Button variant="secondary" onClick={() => setFilter('all')}>
              Show all activity
            </Button>
          )}
        </EmptyState>
      )}

      {mounted &&
        groups.map((group, index) => (
          <motion.section
            key={`${filter}-${group.key}`}
            aria-labelledby={`day-${group.key}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(index, 4) * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6"
          >
            <h2 id={`day-${group.key}`} className="mb-2 px-1 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
              {group.label}
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
              {group.events.map((event) => (
                <ActivityItem
                  key={event.id}
                  friendFullName={event.friendFullName}
                  sentence={event.sentence}
                  amount={event.amount}
                  timeLabel={formatTime(event.date)}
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
