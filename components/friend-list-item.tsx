'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { itemMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { FriendAvatar } from './friend-avatar'
import { AnimatedMoney } from './money'

export function FriendListItem({
  id,
  name,
  fullName,
  balance,
  context,
  index = 0,
}: {
  id: string
  name: string
  fullName: string
  /** Signed: positive means they owe you, zero means settled */
  balance: number
  context?: string
  index?: number
}) {
  const { t } = useT()
  const direction =
    balance > 0 ? t('direction.owesYou') : balance < 0 ? t('direction.youOwe') : t('direction.settled')
  const tone = balance > 0 ? 'text-positive' : balance < 0 ? 'text-negative' : 'text-muted-foreground'

  return (
    <motion.li {...itemMotion(index)}>
      <Link
        href={`/friends/${id}`}
        className="flex min-h-[72px] items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-secondary"
      >
        <FriendAvatar name={fullName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] leading-[1.4] font-medium">{name}</p>
          {context && (
            <p className="truncate text-[13px] leading-[1.4] text-muted-foreground" suppressHydrationWarning>
              {context}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <div className="text-right">
            <AnimatedMoney amount={Math.abs(balance)} className={cn('block text-[17px] leading-snug font-semibold', tone)} />
            <p className="text-[13px] leading-snug text-muted-foreground">{direction}</p>
          </div>
          <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
        </div>
      </Link>
    </motion.li>
  )
}
