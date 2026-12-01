import type { I18n, TFn } from '@/locales'
import { friendTimeline, type RepaymentDirection } from './balances'
import { describeTransaction } from './describe'
import { DEFAULT_LOCALE } from './format'
import { toInputDate } from './dates'
import type { Friend, Transaction, TransactionStatus } from './types'

export type ActivityKind = 'debt' | 'repayment' | 'confirmation' | 'settlement'
export type ActivityTone = 'positive' | 'negative' | 'neutral'

export interface ActivityEvent {
  id: string
  kind: ActivityKind
  friendFullName: string
  /** ISO date string */
  date: string
  sentence: string
  amount?: number
  status?: TransactionStatus
  tone: ActivityTone
}

function confirmationSentence(
  tx: Transaction,
  name: string,
  repayment: RepaymentDirection | undefined,
  t: TFn,
) {
  if (tx.type === 'lent') return t('activity.loanConfirmed', { name })
  if (tx.type === 'borrowed') return t('activity.debtConfirmed', { name })
  return repayment === 'received'
    ? t('activity.repaymentConfirmedByYou', { name })
    : t('activity.repaymentConfirmedByThem', { name })
}

/** Turns the transaction log into a feed: debts, repayments, confirmations and settlements. */
export function buildActivity(
  transactions: Transaction[],
  repayments: Record<string, RepaymentDirection>,
  friends: Friend[],
  t: TFn,
): ActivityEvent[] {
  const byId = new Map(friends.map((friend) => [friend.id, friend]))
  const events: ActivityEvent[] = []

  for (const tx of transactions) {
    const friend = byId.get(tx.friendId)
    if (!friend) continue

    const direction = repayments[tx.id]
    const tone: ActivityTone =
      tx.type === 'lent' ? 'positive' : tx.type === 'borrowed' ? 'negative' : direction === 'received' ? 'positive' : 'negative'

    events.push({
      id: `${tx.id}:created`,
      kind: tx.type === 'repayment' ? 'repayment' : 'debt',
      friendFullName: friend.fullName,
      date: tx.date,
      sentence: describeTransaction(tx, friend.name, direction === 'received', t),
      amount: tx.amount,
      status: tx.status,
      tone,
    })

    if (tx.confirmedAt && tx.status === 'confirmed') {
      events.push({
        id: `${tx.id}:confirmed`,
        kind: 'confirmation',
        friendFullName: friend.fullName,
        date: tx.confirmedAt,
        sentence: confirmationSentence(tx, friend.name, direction, t),
        amount: tx.amount,
        status: 'confirmed',
        tone,
      })
    }
  }

  for (const friend of friends) {
    for (const entry of friendTimeline(transactions, friend.id)) {
      if (entry.transaction.type !== 'repayment' || entry.balanceAfter !== 0) continue
      // One millisecond later so the settlement sorts just above the repayment that caused it.
      const settledAt = new Date(new Date(entry.transaction.date).getTime() + 1).toISOString()
      events.push({
        id: `${entry.transaction.id}:settled`,
        kind: 'settlement',
        friendFullName: friend.fullName,
        date: settledAt,
        sentence: t('balance.settled', { name: friend.name }),
        tone: 'neutral',
      })
    }
  }

  return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export interface ActivityGroup {
  key: string
  label: string
  events: ActivityEvent[]
}

function dayLabel(date: Date, now: Date, { t, locale }: I18n) {
  const key = toInputDate(date)
  if (key === toInputDate(now)) return t('common.today')
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (key === toInputDate(yesterday)) return t('common.yesterday')
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  }).format(date)
}

/** Groups an already sorted feed by local calendar day. */
export function groupByDay(events: ActivityEvent[], now: Date, i18n: I18n): ActivityGroup[] {
  const groups: ActivityGroup[] = []
  for (const event of events) {
    const date = new Date(event.date)
    const key = toInputDate(date)
    const last = groups[groups.length - 1]
    if (last?.key === key) last.events.push(event)
    else groups.push({ key, label: dayLabel(date, now, i18n), events: [event] })
  }
  return groups
}

export function formatTime(iso: string, locale = DEFAULT_LOCALE) {
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(iso))
}
