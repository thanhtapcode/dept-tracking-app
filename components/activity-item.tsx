import type { TransactionStatus } from '@/lib/types'
import { Badge } from './badge'
import { FriendAvatar } from './friend-avatar'
import { Money } from './money'

export function ActivityItem({
  friendFullName,
  sentence,
  amount,
  relativeDate,
  status,
}: {
  friendFullName: string
  sentence: string
  amount: number
  relativeDate: string
  status: TransactionStatus
}) {
  return (
    <li className="flex min-h-[72px] items-center gap-3 px-4 py-3">
      <FriendAvatar name={friendFullName} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-snug font-medium text-pretty">{sentence}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[13px] text-muted-foreground" suppressHydrationWarning>
            {relativeDate}
          </span>
          <Badge status={status} />
        </div>
      </div>
      <Money amount={amount} className="shrink-0 text-[15px] font-semibold" />
    </li>
  )
}
