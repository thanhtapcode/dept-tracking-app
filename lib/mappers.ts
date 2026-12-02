import { toInputDate } from './dates'
import { givenNameOf } from './format'
import type { Friend, FriendRow, Transaction, TransactionRow } from './types'

export function toFriend(row: FriendRow): Friend {
  return { id: row.id, fullName: row.name, name: givenNameOf(row.name) }
}

/**
 * The database stores a calendar day. Entries made today keep their creation time
 * so they sort and read like before; other days sit at noon local time.
 */
export function toTransaction(row: TransactionRow): Transaction {
  const created = new Date(row.created_at)
  const date =
    toInputDate(created) === row.occurred_on ? created : new Date(`${row.occurred_on}T12:00:00`)

  const isRepayment = row.type === 'repayment_received' || row.type === 'repayment_sent'

  return {
    id: row.id,
    friendId: row.friend_id,
    type: isRepayment ? 'repayment' : row.type === 'lent' ? 'lent' : 'borrowed',
    amount: Number(row.amount),
    date: date.toISOString(),
    createdAt: row.created_at,
    note: row.note ?? undefined,
    status: row.status ?? undefined,
    direction: isRepayment ? (row.type === 'repayment_received' ? 'received' : 'paid') : undefined,
  }
}
