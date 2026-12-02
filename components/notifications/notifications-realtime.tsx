'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { mutate } from 'swr'
import { createClient } from '@/lib/supabase/client'

const NOTIFICATIONS_KEY = 'notifications'

export function NotificationsRealtime() {
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()
    let cancelled = false
    let channel: ReturnType<typeof supabase.channel> | undefined

    function refreshNotifications() {
      void mutate(NOTIFICATIONS_KEY)
    }

    // Friends, requests, and debts appear in several views and in server-rendered pages,
    // so revalidate every mounted SWR key and re-run the server components for the current route.
    function refreshAppData() {
      void mutate(() => true)
      router.refresh()
    }

    async function subscribe() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user || cancelled) return

      channel = supabase
        .channel(`app-realtime:${user.id}`)
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` },
          refreshNotifications,
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'friends', filter: `owner_id=eq.${user.id}` },
          refreshAppData,
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'transactions', filter: `owner_id=eq.${user.id}` },
          refreshAppData,
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'friend_requests', filter: `from_user_id=eq.${user.id}` },
          refreshAppData,
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'friend_requests', filter: `to_user_id=eq.${user.id}` },
          refreshAppData,
        )
        .subscribe((status, error) => {
          // Refresh on every (re)subscribe: events sent while the connection was down are not replayed.
          if (status === 'SUBSCRIBED') refreshAppData()
          if (error) console.error('[v0] Realtime error:', status, error.message)
        })
    }

    void subscribe()

    return () => {
      cancelled = true
      if (channel) void supabase.removeChannel(channel)
    }
  }, [router])

  return null
}
