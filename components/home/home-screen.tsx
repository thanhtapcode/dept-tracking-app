'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { Bell, HandCoins, Plus, UserPlus } from 'lucide-react'
import { sortNewestFirst } from '@/lib/balances'
import { describeTransaction, lastTransactionLabel } from '@/lib/describe'
import { formatRelativeDate, getGreeting } from '@/lib/format'
import { useT } from '@/lib/i18n'
import { easeOut } from '@/lib/motion'
import { usePreferences } from '@/lib/preferences'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useNow } from '@/lib/use-now'
import type { Friend } from '@/lib/types'
import { ActivityItem } from '@/components/activity-item'
import { BalanceSummary } from '@/components/balance-summary'
import { Button } from '@/components/ui/button'
import { FriendAvatar } from '@/components/friend-avatar'
import { FriendListItem } from '@/components/friend-list-item'
import { IconButton } from '@/components/icon-button'

const listCard = 'divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card'

function Section({
  title,
  action,
  index,
  children,
}: {
  title: string
  action?: React.ReactNode
  index: number
  children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: 0.04 * index, ease: easeOut }}
      className="mt-8"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </motion.section>
  )
}

export function HomeScreen() {
  const now = useNow()
  const i18n = useT()
  const { t, locale } = i18n
  const { friends, transactions, balances, totals, repayments, getFriend } = useDebts()
  const { openSheet } = useSheets()
  const { profileName } = usePreferences()

  const outstanding = friends
    .filter((f) => (balances[f.id] ?? 0) !== 0)
    .sort((a, b) => Math.abs(balances[b.id]) - Math.abs(balances[a.id]))

  const newestFirst = sortNewestFirst(transactions)
  const recent = newestFirst.slice(0, 4)

  const contextFor = (friend: Friend) => {
    const last = newestFirst.find((tx) => tx.friendId === friend.id)
    return last ? lastTransactionLabel(last, now, i18n) : undefined
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <h1 className="min-w-0 pt-0.5 text-[30px] leading-tight font-semibold text-balance" suppressHydrationWarning>
          {t('home.greeting', { greeting: getGreeting(now, t), name: profileName })}
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <IconButton label={t('home.notifications')}>
            <Bell aria-hidden />
          </IconButton>
          <Link
            href="/settings"
            aria-label={t('home.profile')}
            className="flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <FriendAvatar name={profileName} />
          </Link>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: easeOut }}
        className="mt-6"
      >
        <BalanceSummary totals={totals} />
      </motion.div>

      <Section title={t('home.quickActions')} index={1}>
        <div className="flex gap-2">
          <Button size="tile" onClick={() => openSheet('add-debt')}>
            <Plus aria-hidden />
            {t('action.addDebt')}
          </Button>
          <Button size="tile" variant="secondary" onClick={() => openSheet('record-repayment')}>
            <HandCoins aria-hidden />
            {t('action.recordRepayment')}
          </Button>
          <Button size="tile" variant="secondary" onClick={() => openSheet('add-friend')}>
            <UserPlus aria-hidden />
            {t('action.addFriend')}
          </Button>
        </div>
      </Section>

      <Section title={t('home.outstanding')} index={2}>
        <ul className={listCard}>
          {outstanding.map((friend, index) => (
            <FriendListItem
              key={friend.id}
              index={index}
              id={friend.id}
              name={friend.name}
              fullName={friend.fullName}
              balance={balances[friend.id]}
              context={contextFor(friend)}
            />
          ))}
        </ul>
      </Section>

      <Section
        title={t('home.recent')}
        index={3}
        action={
          <Link
            href="/activity"
            className="-mr-2 flex min-h-11 items-center rounded-full px-2 text-[15px] font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('home.seeAll')}
          </Link>
        }
      >
        <ul className={listCard}>
          {recent.map((tx, index) => {
            const friend = getFriend(tx.friendId)
            if (!friend) return null
            return (
              <ActivityItem
                key={tx.id}
                index={index}
                friendFullName={friend.fullName}
                sentence={describeTransaction(tx, friend.name, repayments[tx.id] === 'received', t)}
                amount={tx.amount}
                timeLabel={formatRelativeDate(tx.date, now, locale)}
                status={tx.status}
              />
            )
          })}
        </ul>
      </Section>
    </>
  )
}
