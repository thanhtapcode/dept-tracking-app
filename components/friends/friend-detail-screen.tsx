'use client'

import { Fragment, useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'motion/react'
import { ArrowLeft, HandCoins, MessageCircleHeart, Plus, UserX } from 'lucide-react'
import { deleteSharedTransaction, removeFriendship } from '@/app/actions'
import { friendTimeline } from '@/lib/balances'
import { balanceSentence, describeTransaction } from '@/lib/describe'
import { formatMonthYear, formatShortDate } from '@/lib/format'
import { useT } from '@/lib/i18n'
import { easeOut } from '@/lib/motion'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useToast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { Button, buttonVariants } from '@/components/ui/button'
import { iconButtonVariants } from '@/components/icon-button'
import { EmptyState } from '@/components/empty-state'
import { FriendAvatar } from '@/components/friend-avatar'
import { AnimatedMoney } from '@/components/money'
import { TransactionItem } from '@/components/transaction-item'

function BackLink() {
  const { t } = useT()
  return (
    <Link href="/friends" aria-label={t('friend.back')} className={cn(iconButtonVariants({ variant: 'secondary' }))}>
      <ArrowLeft aria-hidden />
    </Link>
  )
}

function UnfriendSection({ friendId, name }: { friendId: string; name: string }) {
  const { t } = useT()
  const router = useRouter()
  const { showToast } = useToast()
  const [confirming, setConfirming] = useState(false)
  const [isRemoving, startRemoving] = useTransition()

  function handleConfirm() {
    if (isRemoving) return
    startRemoving(async () => {
      const result = await removeFriendship({ friendId })
      if (!result.ok) {
        showToast(t('common.saveFailed'))
        return
      }
      router.push('/friends')
      router.refresh()
      showToast(t('unfriend.done', { name }))
    })
  }

  if (!confirming) {
    return (
      <Button size="lg" variant="secondary" className="w-full" onClick={() => setConfirming(true)}>
        <UserX aria-hidden />
        {t('unfriend.action')}
      </Button>
    )
  }

  return (
    <form
      aria-labelledby="unfriend-title"
      onSubmit={(event) => {
        event.preventDefault()
        handleConfirm()
      }}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4"
    >
      <h3 id="unfriend-title" className="text-[17px] leading-snug font-semibold text-balance">
        {t('unfriend.title', { name })}
      </h3>
      <p className="text-[14px] text-pretty text-muted-foreground">{t('unfriend.body')}</p>
      <div className="flex flex-col gap-3 min-[420px]:flex-row">
        <Button
          type="button"
          size="lg"
          variant="secondary"
          className="min-w-0 min-[420px]:flex-1"
          disabled={isRemoving}
          onClick={() => setConfirming(false)}
        >
          {t('common.cancel')}
        </Button>
        <Button
          type="submit"
          size="lg"
          variant="secondary"
          className="min-w-0 text-negative min-[420px]:flex-1"
          disabled={isRemoving}
        >
          {t('unfriend.confirm')}
        </Button>
      </div>
    </form>
  )
}

export function FriendDetailScreen({ id }: { id: string }) {
  const i18n = useT()
  const { t, locale } = i18n
  const router = useRouter()
  const { getFriend, transactions, balances } = useDebts()
  const { openSheet } = useSheets()
  const { showToast } = useToast()
  const [, startDeleting] = useTransition()
  const friend = getFriend(id)

  const months = useMemo(() => {
    const groups: { label: string; entries: ReturnType<typeof friendTimeline> }[] = []
    for (const entry of friendTimeline(transactions, id)) {
      const label = formatMonthYear(entry.transaction.date, locale)
      const current = groups[groups.length - 1]
      if (current?.label === label) current.entries.push(entry)
      else groups.push({ label, entries: [entry] })
    }
    return groups
  }, [transactions, id, locale])

  if (!friend) {
    return (
      <>
        <BackLink />
        <EmptyState icon={UserX} title={t('friend.notFoundTitle')} description={t('friend.notFoundBody')}>
          <Link href="/friends" className={buttonVariants({ variant: 'secondary' })}>
            {t('friend.back')}
          </Link>
        </EmptyState>
      </>
    )
  }

  const balance = balances[friend.id] ?? 0
  const balanceTone = balance > 0 ? 'text-positive' : balance < 0 ? 'text-negative' : 'text-foreground'

  function handleDelete(transactionId: string) {
    startDeleting(async () => {
      const result = await deleteSharedTransaction({ transactionId })
      if (!result.ok) {
        showToast(t('common.saveFailed'))
        return
      }
      router.refresh()
      showToast(t('debtEdit.deleted'))
    })
  }

  return (
    <>
      <BackLink />

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: easeOut }}
        aria-labelledby="friend-name"
        className="mt-4 flex flex-col items-center text-center"
      >
        <FriendAvatar name={friend.fullName} size="xl" />
        <h1 id="friend-name" className="mt-4 max-w-full text-[28px] leading-snug font-semibold text-balance">
          {friend.fullName}
        </h1>
        <AnimatedMoney amount={Math.abs(balance)} className={cn('mt-2 text-[40px] leading-tight font-semibold', balanceTone)} />
        <p className="mt-2 text-[17px] text-pretty text-muted-foreground">{balanceSentence(friend.name, balance, i18n)}</p>

        <div className="mt-6 flex w-full flex-col gap-3">
          <div className="flex flex-col gap-3 min-[420px]:flex-row">
            <Button size="lg" className="min-w-0 px-4 min-[420px]:flex-1" onClick={() => openSheet('add-debt', { friendId: friend.id })}>
              <Plus aria-hidden />
              {t('action.addDebt')}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="min-w-0 px-4 min-[420px]:flex-1"
              onClick={() => openSheet('record-repayment', { friendId: friend.id })}
            >
              <HandCoins aria-hidden />
              {t('action.recordRepayment')}
            </Button>
          </div>
          {balance > 0 && (
            <Button
              size="lg"
              variant="secondary"
              aria-haspopup="dialog"
              onClick={() => openSheet('nudge', { friendId: friend.id })}
            >
              <MessageCircleHeart aria-hidden />
              {t('friend.nudge')}
            </Button>
          )}
        </div>
      </motion.section>

      <section aria-labelledby="history-heading" className="mt-10">
        <h2 id="history-heading" className="text-xl font-semibold">
          {t('friend.history')}
        </h2>

        {months.length === 0 ? (
          <EmptyState
            icon={HandCoins}
            title={t('friend.noTxTitle')}
            description={t('friend.noTxBody', { name: friend.name })}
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
                  {month.entries.map(({ transaction: tx, delta, balanceAfter }, index) => {
                    const editable = tx.type === 'lent' || tx.type === 'borrowed'
                    return (
                      <TransactionItem
                        key={tx.id}
                        index={index}
                        type={tx.type}
                        description={describeTransaction(tx, friend.name, tx.direction === 'received', t)}
                        delta={delta}
                        dateLabel={formatShortDate(tx.date, locale)}
                        note={tx.note}
                        status={tx.status}
                        balanceAfter={balanceAfter}
                        onEdit={editable ? () => openSheet('edit-debt', { transactionId: tx.id }) : undefined}
                        onDelete={() => handleDelete(tx.id)}
                      />
                    )
                  })}
                </ul>
              </Fragment>
            ))}
          </div>
        )}
      </section>

      <section aria-label={t('unfriend.action')} className="mt-10">
        <UnfriendSection friendId={friend.id} name={friend.name} />
      </section>
    </>
  )
}
