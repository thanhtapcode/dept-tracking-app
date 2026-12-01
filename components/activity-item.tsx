'use client'

import { motion } from 'motion/react'
import type { ActivityTone } from '@/lib/activity'
import { itemMotion } from '@/lib/motion'
import type { TransactionStatus } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Badge } from './badge'
import { FriendAvatar } from './friend-avatar'
import { Money } from './money'

const toneClass: Record<ActivityTone, string> = {
  positive: 'text-positive',
  negative: 'text-negative',
  neutral: '',
}

export function ActivityItem({
  friendFullName,
  sentence,
  amount,
  timeLabel,
  status,
  tone = 'neutral',
  index = 0,
}: {
  friendFullName: string
  sentence: string
  amount?: number
  timeLabel: string
  status?: TransactionStatus
  tone?: ActivityTone
  index?: number
}) {
  return (
    <motion.li {...itemMotion(index)} className="flex min-h-[72px] items-center gap-3 px-4 py-3">
      <FriendAvatar name={friendFullName} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-snug font-medium text-pretty">{sentence}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[13px] text-muted-foreground" suppressHydrationWarning>
            {timeLabel}
          </span>
          {status && <Badge status={status} />}
        </div>
      </div>
      {amount !== undefined && (
        <Money amount={amount} className={cn('shrink-0 text-[15px] font-semibold', toneClass[tone])} />
      )}
    </motion.li>
  )
}
