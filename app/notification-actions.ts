'use server'

import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import type { NotificationItem } from '@/lib/notifications'

type NotificationResult<T> = { ok: true; data: T } | { ok: false; error: 'not_signed_in' | 'load_failed' | 'update_failed' }

const NOTIFICATION_COLUMNS = 'id, actor_name, type, params, related_id, read_at, created_at'
const notificationIdSchema = z.string().uuid()

export async function listNotifications(): Promise<NotificationResult<NotificationItem[]>> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not_signed_in' }

  const { data, error } = await supabase
    .from('notifications')
    .select(NOTIFICATION_COLUMNS)
    .eq('recipient_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) return { ok: false, error: 'load_failed' }
  return { ok: true, data: (data ?? []) as NotificationItem[] }
}

export async function markNotificationRead(id: string): Promise<NotificationResult<null>> {
  const parsedId = notificationIdSchema.safeParse(id)
  if (!parsedId.success) return { ok: false, error: 'update_failed' }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not_signed_in' }

  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', parsedId.data)
    .eq('recipient_id', user.id)
    .is('read_at', null)

  if (error) return { ok: false, error: 'update_failed' }
  return { ok: true, data: null }
}

export async function markAllNotificationsRead(): Promise<NotificationResult<null>> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, error: 'not_signed_in' }

  const { error } = await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_id', user.id)
    .is('read_at', null)

  if (error) return { ok: false, error: 'update_failed' }
  return { ok: true, data: null }
}
