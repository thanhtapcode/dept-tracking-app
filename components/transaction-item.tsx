'use client'

import { motion } from 'motion/react'
import { useT } from '@/lib/i18n'
import { itemMotion } from '@/lib/motion'
import type { TransactionStatus, TransactionType } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Badge } from './badge'
import { Money } from './money'

const dotColor: Record<TransactionType, string> = {
  lent: 'bg-positive',
  borrowed: 'bg-negative',
  repayment: 'bg-primary',
}

export function TransactionItem({
  type,
  description,
  delta,
  dateLabel,
  note,
  status,
  balanceAfter,
  index = 0,
}: {
  type: TransactionType
  description: string
  /** Effect on the balance: positive means they owe you more */
  delta: number
  dateLabel: string
  note?: string
  status?: TransactionStatus
  /** Signed balance right after this transaction */
  balanceAfter: number
  index?: number
}) {
  const { t } = useT()
  const amountTone =
    type === 'repayment' ? 'text-foreground' : delta > 0 ? 'text-positive' : 'text-negative'
  const balanceTone =
    balanceAfter > 0 ? 'text-positive' : balanceAfter < 0 ? 'text-negative' : 'text-muted-foreground'
  const balanceLabel =
    balanceAfter > 0 ? t('direction.owesYou') : balanceAfter < 0 ? t('direction.youOwe') : t('direction.settled')

  return (
    <motion.li {...itemMotion(index)} className="relative pl-9">
      <span
        aria-hidden
        className={cn('absolute top-[22px] left-1.5 size-3 rounded-full ring-4 ring-background', dotColor[type])}
      />
      <div className="rounded-2xl border border-border bg-card px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 text-[16px] leading-snug font-medium text-pretty">{description}</p>
          <Money amount={delta} signed className={cn('shrink-0 text-[16px] leading-snug font-semibold', amountTone)} />
        </div>
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-[13px] leading-[1.4] text-muted-foreground" suppressHydrationWarning>
            {dateLabel}
            {note ? ` · ${note}` : ''}
          </p>
          {status && <Badge status={status} className="shrink-0" />}
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-2.5 text-[13px]">
          <span className="text-muted-foreground">{t('friend.balanceAfter')}</span>
          <span className={cn('font-medium', balanceTone)}>
            {balanceLabel}
            {balanceAfter !== 0 && (
              <>
                {' '}
                <Money amount={Math.abs(balanceAfter)} />
              </>
            )}
          </span>
        </div>
      </div>
    </motion.li>
  )
}
