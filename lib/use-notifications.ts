'use client'

import useSWR from 'swr'
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '@/app/notification-actions'
import type { NotificationItem } from '@/lib/notifications'

const NOTIFICATIONS_KEY = 'notifications'

async function fetchNotifications(): Promise<NotificationItem[]> {
  const result = await listNotifications()
  if (!result.ok) throw new Error(result.error)
  return result.data
}

export function useNotifications() {
  const { data, error, isLoading, mutate } = useSWR(NOTIFICATIONS_KEY, fetchNotifications)
  const items = data ?? []
  const unreadCount = items.filter((item) => item.read_at === null).length

  async function markRead(id: string) {
    const result = await markNotificationRead(id)
    if (result.ok) await mutate()
  }

  async function markAllRead() {
    const result = await markAllNotificationsRead()
    if (result.ok) await mutate()
  }

  return { items, unreadCount, error, isLoading, markRead, markAllRead }
}
