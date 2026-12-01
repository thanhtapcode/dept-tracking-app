import type { Transaction } from './types'

export type RepaymentDirection = 'received' | 'paid'

export interface Totals {
  owedToYou: number
  youOwe: number
  net: number
}

export interface BalanceAnalysis {
  /** friendId -> signed balance. Positive: they owe you. Negative: you owe them. */
  balances: Record<string, number>
  /** repayment transaction id -> who paid whom */
  repayments: Record<string, RepaymentDirection>
  totals: Totals
}

/**
 * Walks every transaction oldest-first. A repayment always moves a friend's
 * balance toward zero, which also tells us who paid whom.
 */
export function analyzeTransactions(transactions: Transaction[]): BalanceAnalysis {
  const balances: Record<string, number> = {}
  const repayments: Record<string, RepaymentDirection> = {}

  const chronological = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  for (const tx of chronological) {
    const current = balances[tx.friendId] ?? 0
    if (tx.type === 'lent') {
      balances[tx.friendId] = current + tx.amount
    } else if (tx.type === 'borrowed') {
      balances[tx.friendId] = current - tx.amount
    } else if (current >= 0) {
      repayments[tx.id] = 'received'
      balances[tx.friendId] = current - tx.amount
    } else {
      repayments[tx.id] = 'paid'
      balances[tx.friendId] = current + tx.amount
    }
  }

  return { balances, repayments, totals: computeTotals(balances) }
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
  const chronological = transactions
    .filter((tx) => tx.friendId === friendId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  let balance = 0
  const entries: TimelineEntry[] = chronological.map((transaction) => {
    let delta: number
    if (transaction.type === 'lent') delta = transaction.amount
    else if (transaction.type === 'borrowed') delta = -transaction.amount
    else delta = balance >= 0 ? -transaction.amount : transaction.amount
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
  return [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
}
