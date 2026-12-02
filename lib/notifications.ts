export type NotificationType =
  | 'FRIEND_REQUEST_RECEIVED'
  | 'FRIEND_REQUEST_ACCEPTED'
  | 'DEBT_CREATED'
  | 'DEBT_UPDATED'
  | 'DEBT_DELETED'
  | 'REPAYMENT_CREATED'
  | 'DEBT_SETTLED'

export interface NotificationItem {
  id: string
  actor_name: string
  type: NotificationType
  params: Record<string, string | number | boolean | null>
  related_id: string | null
  read_at: string | null
  created_at: string
}

export type NotificationFilter = 'all' | 'friends'
