import { formatMoney, formatRelativeDate } from './format'
import type { Transaction } from './types'

export function describeTransaction(tx: Transaction, friendName: string, repaymentReceived: boolean) {
  if (tx.type === 'lent') return `You lent ${friendName}`
  if (tx.type === 'borrowed') return `You borrowed from ${friendName}`
  return repaymentReceived ? `${friendName} repaid you` : `You repaid ${friendName}`
}

const typeLabel = { lent: 'lent', borrowed: 'borrowed', repayment: 'repayment' } as const

/** "Last: taxi · 3 days ago" */
export function lastTransactionLabel(tx: Transaction, now: Date) {
  const what = tx.note ? tx.note.toLocaleLowerCase() : typeLabel[tx.type]
  return `Last: ${what} · ${formatRelativeDate(tx.date, now)}`
}

/** One plain sentence about where you stand with a friend. */
export function balanceSentence(friendName: string, balance: number) {
  if (balance > 0) return `${friendName} owes you ${formatMoney(balance)}`
  if (balance < 0) return `You owe ${friendName} ${formatMoney(-balance)}`
  return `You and ${friendName} are all settled up`
}
