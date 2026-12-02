'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { usePreferences } from '@/lib/preferences'
import { useNotifications } from '@/lib/use-notifications'
import { FriendAvatar } from '@/components/friend-avatar'

export function HeaderActions() {
  const { t } = useT()
  const { profileName } = usePreferences()
  const { unreadCount } = useNotifications()
  const notificationsLabel =
    unreadCount > 0 ? `${t('home.notifications')}, ${t('notifications.unreadCount', { count: unreadCount })}` : t('home.notifications')

  return (
    <div className="flex shrink-0 items-center gap-2">
      <Link
        href="/notifications"
        aria-label={notificationsLabel}
        className="relative flex size-11 items-center justify-center rounded-full border border-border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Bell aria-hidden className="size-5" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </Link>
      <Link
        href="/settings"
        aria-label={t('home.profile')}
        className="flex size-11 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <FriendAvatar name={profileName} />
      </Link>
    </div>
  )
}
