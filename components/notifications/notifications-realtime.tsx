'use client'

import { useEffect } from 'react'
import { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'

const NOTIFICATIONS_KEY = 'notifications'

export function NotificationsRealtime() {
  useEffect(() => {
    const supabase = createClient()
    let cancelled = false
    let channel: ReturnType<typeof supabase.channel> | undefined

    async function subscribe() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user || cancelled) return

      channel = supabase
        .channel(`notifications:${user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` },
          () => {
            void mutate(NOTIFICATIONS_KEY)
          },
        )
        .subscribe((status, error) => {
          // Refresh on every (re)subscribe: events sent while the connection was down are not replayed.
          if (status === 'SUBSCRIBED') void mutate(NOTIFICATIONS_KEY)
          if (error) console.error('[v0] Notifications realtime error:', status, error.message)
        })
    }

    void subscribe()

    return () => {
      cancelled = true
      if (channel) void supabase.removeChannel(channel)
    }
  }, [])

  return null
}
