import type { RepaymentDirection, Transaction } from './types'

export type { RepaymentDirection }

export interface Totals {
  owedToYou: number
  youOwe: number
  net: number
}

/** Oldest first; entries on the same day keep the order they were created in. */
export function compareChronological(a: Transaction, b: Transaction) {
  const byDate = new Date(a.date).getTime() - new Date(b.date).getTime()
  if (byDate !== 0) return byDate
  return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
}

/** Effect of one transaction on the balance: positive means they owe you more. */
export function transactionDelta(tx: Transaction) {
  if (tx.type === 'lent') return tx.amount
  if (tx.type === 'borrowed') return -tx.amount
  return tx.direction === 'paid' ? tx.amount : -tx.amount
}

export interface TimelineEntry {
  transaction: Transaction
  /** Effect on the balance: positive means they owe you more. */
  delta: number
  /** Signed balance with this friend right after the transaction. */
  balanceAfter: number
}

/** One friend's history with the running balance after each entry, newest first. */
export function friendTimeline(transactions: Transaction[], friendId: string): TimelineEntry[] {
  const chronological = transactions.filter((tx) => tx.friendId === friendId).sort(compareChronological)

  let balance = 0
  const entries: TimelineEntry[] = chronological.map((transaction) => {
    const delta = transactionDelta(transaction)
    balance += delta
    return { transaction, delta, balanceAfter: balance }
  })

  return entries.reverse()
}

export function computeTotals(balances: Record<string, number>): Totals {
  let owedToYou = 0
  let youOwe = 0
  for (const balance of Object.values(balances)) {
    if (balance > 0) owedToYou += balance
    else youOwe += -balance
  }
  return { owedToYou, youOwe, net: owedToYou - youOwe }
}

export function sortNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => compareChronological(b, a))
}
