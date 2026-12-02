export type NotificationType = 'FRIEND_REQUEST_RECEIVED' | 'FRIEND_REQUEST_ACCEPTED'

export interface NotificationItem {
  id: string
  actor_name: string
  type: NotificationType
  related_id: string | null
  read_at: string | null
  created_at: string
}

export type NotificationFilter = 'all' | 'friends'
