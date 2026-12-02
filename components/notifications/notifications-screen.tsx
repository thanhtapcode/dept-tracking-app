'use client'

import { useMemo, useState } from 'react'
import { Bell, SearchX } from 'lucide-react'
import { formatTime } from '@/lib/activity'
import { formatMoney } from '@/lib/format'
import { useT } from '@/lib/i18n'
import { useNotifications } from '@/lib/use-notifications'
import type { NotificationFilter, NotificationItem } from '@/lib/notifications'
import { EmptyState } from '@/components/empty-state'
import { FilterChips } from '@/components/filter-chips'
import { HeaderActions } from '@/components/header-actions'
import { NotificationRow } from '@/components/notifications/notification-row'
import { Button } from '@/components/ui/button'

const filterValues: NotificationFilter[] = ['all', 'friends']

function matches(item: NotificationItem, filter: NotificationFilter) {
  return filter === 'all' || item.type.startsWith('FRIEND_')
}

export function NotificationsScreen() {
  const { t, locale } = useT()
  const { items, unreadCount, error, isLoading, markRead, markAllRead } = useNotifications()
  const [filter, setFilter] = useState<NotificationFilter>('all')

  const filterOptions = filterValues.map((value) => ({
    value,
    label: t(value === 'all' ? 'filter.all' : 'notifications.filterFriends'),
  }))

  const visible = useMemo(() => items.filter((item) => matches(item, filter)), [items, filter])

  const describe = (item: NotificationItem) => {
    const name = item.actor_name
    const amount = typeof item.params.amount === 'number' ? formatMoney(item.params.amount, { locale }) : ''

    switch (item.type) {
      case 'FRIEND_REQUEST_RECEIVED':
        return t('notifications.friendRequestReceived', { name })
      case 'FRIEND_REQUEST_ACCEPTED':
        return t('notifications.friendRequestAccepted', { name })
      case 'DEBT_CREATED':
        return item.params.type === 'borrowed'
          ? t('notifications.debtCreatedOwe', { name, amount })
          : t('notifications.debtCreatedOwed', { name, amount })
      case 'DEBT_UPDATED':
        return t('notifications.debtUpdated', { name, amount })
      case 'DEBT_DELETED':
        return t('notifications.debtDeleted', { name, amount })
      case 'REPAYMENT_CREATED':
        return item.params.type === 'repayment_received'
          ? t('notifications.repaymentReceived', { name, amount })
          : t('notifications.repaymentSent', { name, amount })
      case 'DEBT_SETTLED':
        return t('notifications.debtSettled', { name })
    }
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <h1 className="min-w-0 pt-0.5 text-[34px] leading-tight font-bold">{t('notifications.title')}</h1>
        <HeaderActions />
      </header>

      <div className="mt-4">
        <FilterChips label={t('notifications.filterLabel')} options={filterOptions} value={filter} onChange={setFilter} />
      </div>

      {unreadCount > 0 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{t('notifications.unreadCount', { count: unreadCount })}</p>
          <Button variant="secondary" onClick={() => void markAllRead()}>
            {t('notifications.markAllRead')}
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {t('notifications.loadFailed')}
        </p>
      )}

      {!isLoading && !error && visible.length === 0 && (
        <EmptyState
          icon={filter === 'all' ? Bell : SearchX}
          title={filter === 'all' ? t('notifications.emptyTitle') : t('notifications.nothingTitle')}
          description={filter === 'all' ? t('notifications.emptyBody') : t('notifications.nothingBody')}
          className="mt-6"
        />
      )}

      {visible.length > 0 && (
        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
          {visible.map((item) => (
            <NotificationRow
              key={item.id}
              item={item}
              message={describe(item)}
              timeLabel={formatTime(item.created_at, locale)}
              unreadLabel={t('notifications.unread')}
              onOpen={(id) => void markRead(id)}
            />
          ))}
        </ul>
      )}
    </>
  )
}
