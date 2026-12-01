export type TransactionType = 'lent' | 'borrowed' | 'repayment'
export type TransactionStatus = 'pending' | 'confirmed' | 'disputed'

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
  note?: string
  status: TransactionStatus
  /** ISO date string; set once the other person confirmed the entry */
  confirmedAt?: string
}
