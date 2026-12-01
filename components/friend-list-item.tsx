import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FriendAvatar } from './friend-avatar'
import { AnimatedMoney } from './money'

export function FriendListItem({
  id,
  name,
  fullName,
  balance,
  context,
}: {
  id: string
  name: string
  fullName: string
  /** Signed: positive means they owe you, zero means settled */
  balance: number
  context?: string
}) {
  const direction = balance > 0 ? 'Owes you' : balance < 0 ? 'You owe' : 'Settled'
  const tone = balance > 0 ? 'text-positive' : balance < 0 ? 'text-negative' : 'text-muted-foreground'

  return (
    <li>
      <Link
        href={`/friends/${id}`}
        className="flex min-h-[72px] items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-secondary"
      >
        <FriendAvatar name={fullName} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] leading-snug font-medium">{name}</p>
          {context && (
            <p className="truncate text-[13px] leading-snug text-muted-foreground" suppressHydrationWarning>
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
    </li>
  )
}
