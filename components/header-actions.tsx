'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { usePreferences } from '@/lib/preferences'
import { FriendAvatar } from '@/components/friend-avatar'
import { IconButton } from '@/components/icon-button'

export function HeaderActions() {
  const { t } = useT()
  const { profileName } = usePreferences()

  return (
    <div className="flex shrink-0 items-center gap-2">
      <IconButton label={t('home.notifications')}>
        <Bell aria-hidden />
      </IconButton>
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
