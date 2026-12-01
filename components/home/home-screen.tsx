'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { Bell, HandCoins, Plus, UserPlus } from 'lucide-react'
import { sortNewestFirst } from '@/lib/balances'
import { formatRelativeDate, getGreeting } from '@/lib/format'
import { usePreferences } from '@/lib/preferences'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useNow } from '@/lib/use-now'
import type { Friend, Transaction } from '@/lib/types'
import { ActivityItem } from '@/components/activity-item'
import { BalanceSummary } from '@/components/balance-summary'
import { Button } from '@/components/ui/button'
import { FriendAvatar } from '@/components/friend-avatar'
import { FriendListItem } from '@/components/friend-list-item'
import { IconButton } from '@/components/icon-button'

const typeLabel = { lent: 'lent', borrowed: 'borrowed', repayment: 'repayment' } as const

function describe(tx: Transaction, friend: Friend, received: boolean) {
  if (tx.type === 'lent') return `You lent ${friend.name}`
  if (tx.type === 'borrowed') return `You borrowed from ${friend.name}`
  return received ? `${friend.name} repaid you` : `You repaid ${friend.name}`
}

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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.08 * index, ease: [0.22, 1, 0.36, 1] }}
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
    if (!last) return undefined
    const what = last.note ? last.note.toLocaleLowerCase() : typeLabel[last.type]
    return `Last: ${what} · ${formatRelativeDate(last.date, now)}`
  }

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <h1 className="min-w-0 pt-0.5 text-[30px] leading-tight font-semibold text-balance" suppressHydrationWarning>
          {getGreeting(now)}, {profileName}
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <IconButton label="Notifications">
            <Bell aria-hidden />
          </IconButton>
          <Link
            href="/settings"
            aria-label="Profile and settings"
            className="flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <FriendAvatar name={profileName} />
          </Link>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mt-6"
      >
        <BalanceSummary totals={totals} />
      </motion.div>

      <Section title="Quick actions" index={1}>
        <div className="flex gap-2">
          <Button size="tile" onClick={() => openSheet('add-debt')}>
            <Plus aria-hidden />
            Add debt
          </Button>
          <Button size="tile" variant="secondary" onClick={() => openSheet('record-repayment')}>
            <HandCoins aria-hidden />
            Record repayment
          </Button>
          <Button size="tile" variant="secondary" onClick={() => openSheet('add-friend')}>
            <UserPlus aria-hidden />
            Add friend
          </Button>
        </div>
      </Section>

      <Section title="Outstanding" index={2}>
        <ul className={listCard}>
          {outstanding.map((friend) => (
            <FriendListItem
              key={friend.id}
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
        title="Recent activity"
        index={3}
        action={
          <Link
            href="/activity"
            className="-mr-2 flex min-h-11 items-center rounded-full px-2 text-[15px] font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            See all
          </Link>
        }
      >
        <ul className={listCard}>
          {recent.map((tx) => {
            const friend = getFriend(tx.friendId)
            if (!friend) return null
            return (
              <ActivityItem
                key={tx.id}
                friendFullName={friend.fullName}
                sentence={describe(tx, friend, repayments[tx.id] === 'received')}
                amount={tx.amount}
                timeLabel={formatRelativeDate(tx.date, now)}
                status={tx.status}
              />
            )
          })}
        </ul>
      </Section>
    </>
  )
}
