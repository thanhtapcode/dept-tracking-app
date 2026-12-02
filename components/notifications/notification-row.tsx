import Link from 'next/link'
import { FriendAvatar } from '@/components/friend-avatar'
import type { NotificationItem } from '@/lib/notifications'

interface NotificationRowProps {
  item: NotificationItem
  message: string
  timeLabel: string
  unreadLabel: string
  onOpen: (id: string) => void
}

export function NotificationRow({ item, message, timeLabel, unreadLabel, onOpen }: NotificationRowProps) {
  const unread = item.read_at === null
  const friendId = typeof item.params.friendId === 'string' ? item.params.friendId : null
  const href = friendId ? `/friends/${friendId}` : item.type.startsWith('FRIEND_') ? '/friends' : '/activity'

  return (
    <li>
      <Link
        href={href}
        onClick={() => {
          if (unread) onOpen(item.id)
        }}
        className="flex items-start gap-3 px-4 py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <FriendAvatar name={item.actor_name} />
        <span className="min-w-0 flex-1">
          <span className={unread ? 'block text-[15px] font-semibold text-foreground' : 'block text-[15px] text-muted-foreground'}>
            {message}
          </span>
          <span className="mt-1 block text-[13px] text-muted-foreground">{timeLabel}</span>
        </span>
        {unread && <span role="img" aria-label={unreadLabel} className="mt-2 size-2.5 shrink-0 rounded-full bg-primary" />}
      </Link>
    </li>
  )
}
