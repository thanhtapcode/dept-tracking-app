export type TransactionType = 'lent' | 'borrowed' | 'repayment'
export type TransactionStatus = 'pending' | 'confirmed' | 'disputed'
/** Who paid whom in a repayment */
export type RepaymentDirection = 'received' | 'paid'

export interface Friend {
  id: string
  /** Vietnamese full name, family name first */
  fullName: string
  /** Given name shown in the UI */
  name: string
}

export interface Transaction {
  id: string
  friendId: string
  type: TransactionType
  /** Integer VND */
  amount: number
  /** ISO date string */
  date: string
  /** ISO timestamp the row was created; breaks ties between entries on the same day */
  createdAt: string
  note?: string
  /** Only set when the other person has responded; otherwise no badge is shown */
  status?: TransactionStatus
  /** ISO date string; set once the other person confirmed the entry */
  confirmedAt?: string
  /** Set on repayments only */
  direction?: RepaymentDirection
}

/** Rows as they come back from the database. */
export interface ProfileRow {
  name: string
  locale: 'en' | 'vi'
  currency: string
  hide_balances: boolean
}

export interface FriendRow {
  id: string
  name: string
  created_at: string
}

export interface TransactionRow {
  id: string
  friend_id: string
  type: 'lent' | 'borrowed' | 'repayment_received' | 'repayment_sent'
  amount: number
  note: string | null
  occurred_on: string
  status: TransactionStatus | null
  created_at: string
}

export interface AppData {
  profile: ProfileRow
  /** Phone number with everything but the last two digits hidden */
  maskedPhone: string
  friends: FriendRow[]
  /** friendId -> signed balance from the friend_balances view */
  balances: Record<string, number>
  transactions: TransactionRow[]
}
