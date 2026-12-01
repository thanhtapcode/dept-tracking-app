import type { I18n, TFn } from '@/locales'
import { formatMoney, formatRelativeDate } from './format'
import type { Transaction } from './types'

export function describeTransaction(tx: Transaction, friendName: string, repaymentReceived: boolean, t: TFn) {
  if (tx.type === 'lent') return t('tx.youLent', { name: friendName })
  if (tx.type === 'borrowed') return t('tx.youBorrowed', { name: friendName })
  return repaymentReceived ? t('tx.repaidYou', { name: friendName }) : t('tx.youRepaid', { name: friendName })
}

/** "Last: taxi · 3 days ago" */
export function lastTransactionLabel(tx: Transaction, now: Date, { t, locale }: I18n) {
  const what = tx.note ? tx.note.toLocaleLowerCase(locale) : t(`type.${tx.type}`)
  return t('tx.last', { what, when: formatRelativeDate(tx.date, now, locale) })
}

/** One plain sentence about where you stand with a friend. */
export function balanceSentence(friendName: string, balance: number, { t, locale }: I18n) {
  if (balance > 0) return t('balance.owesYou', { name: friendName, amount: formatMoney(balance, { locale }) })
  if (balance < 0) return t('balance.youOwe', { name: friendName, amount: formatMoney(-balance, { locale }) })
  return t('balance.settled', { name: friendName })
}
