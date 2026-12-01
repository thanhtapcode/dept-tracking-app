'use client'

import { Fragment, useMemo } from 'react'
import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowLeft, HandCoins, Plus, UserX } from 'lucide-react'
import { friendTimeline } from '@/lib/balances'
import { balanceSentence, describeTransaction } from '@/lib/describe'
import { formatMonthYear, formatShortDate } from '@/lib/format'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button, buttonVariants } from '@/components/ui/button'
import { iconButtonVariants } from '@/components/icon-button'
import { EmptyState } from '@/components/empty-state'
import { FriendAvatar } from '@/components/friend-avatar'
import { AnimatedMoney } from '@/components/money'
import { TransactionItem } from '@/components/transaction-item'

function BackLink() {
  return (
    <Link href="/friends" aria-label="Back to friends" className={cn(iconButtonVariants({ variant: 'secondary' }))}>
      <ArrowLeft aria-hidden />
    </Link>
  )
}

export function FriendDetailScreen({ id }: { id: string }) {
  const { getFriend, transactions, balances, repayments } = useDebts()
  const { openSheet } = useSheets()
  const friend = getFriend(id)

  const months = useMemo(() => {
    const groups: { label: string; entries: ReturnType<typeof friendTimeline> }[] = []
    for (const entry of friendTimeline(transactions, id)) {
      const label = formatMonthYear(entry.transaction.date)
      const current = groups[groups.length - 1]
      if (current?.label === label) current.entries.push(entry)
      else groups.push({ label, entries: [entry] })
    }
    return groups
  }, [transactions, id])

  if (!friend) {
    return (
      <>
        <BackLink />
        <EmptyState
          icon={UserX}
          title="Friend not found"
          description={'This friend doesn\u2019t exist or was removed.'}
        >
          <Link href="/friends" className={buttonVariants({ variant: 'secondary' })}>
            Back to friends
          </Link>
        </EmptyState>
      </>
    )
  }

  const balance = balances[friend.id] ?? 0
  const balanceTone = balance > 0 ? 'text-positive' : balance < 0 ? 'text-negative' : 'text-foreground'

  return (
    <>
      <BackLink />

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        aria-labelledby="friend-name"
        className="mt-4 flex flex-col items-center text-center"
      >
        <FriendAvatar name={friend.fullName} size="xl" />
        <h1 id="friend-name" className="mt-4 text-[28px] leading-tight font-semibold text-balance">
          {friend.fullName}
        </h1>
        <AnimatedMoney amount={Math.abs(balance)} className={cn('mt-2 text-[40px] leading-none font-semibold', balanceTone)} />
        <p className="mt-2 text-[17px] text-pretty text-muted-foreground">{balanceSentence(friend.name, balance)}</p>

        <div className="mt-6 flex w-full gap-3">
          <Button size="lg" className="flex-1 px-4" onClick={() => openSheet('add-debt', { friendId: friend.id })}>
            <Plus aria-hidden />
            Add debt
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="flex-1 px-4"
            onClick={() => openSheet('record-repayment', { friendId: friend.id })}
          >
            <HandCoins aria-hidden />
            Record repayment
          </Button>
        </div>
      </motion.section>

      <section aria-labelledby="history-heading" className="mt-10">
        <h2 id="history-heading" className="text-xl font-semibold">
          History
        </h2>

        {months.length === 0 ? (
          <EmptyState
            icon={HandCoins}
            title="No transactions yet"
            description={`Add a debt to start the history with ${friend.name}.`}
          />
        ) : (
          <div className="relative mt-4">
            <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-px bg-border" />
            {months.map((month) => (
              <Fragment key={month.label}>
                <h3 className="relative mt-6 mb-3 pl-9 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase first:mt-0">
                  {month.label}
                </h3>
                <ul className="flex flex-col gap-3">
                  {month.entries.map(({ transaction: tx, delta, balanceAfter }) => (
                    <TransactionItem
                      key={tx.id}
                      type={tx.type}
                      description={describeTransaction(tx, friend.name, repayments[tx.id] === 'received')}
                      delta={delta}
                      dateLabel={formatShortDate(tx.date)}
                      note={tx.note}
                      status={tx.status}
                      balanceAfter={balanceAfter}
                    />
                  ))}
                </ul>
              </Fragment>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
