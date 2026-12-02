import type { Friend, Transaction } from './types'

/** Time of the latest transaction with each friend. */
export function lastActivityByFriend(transactions: Transaction[]) {
  const last: Record<string, number> = {}
  for (const tx of transactions) {
    last[tx.friendId] = Math.max(last[tx.friendId] ?? 0, new Date(tx.date).getTime())
  }
  return last
}

/** Most recently used first. Friends with no history yet (just added) lead. */
export function friendsByRecency(friends: Friend[], transactions: Transaction[]) {
  const last = lastActivityByFriend(transactions)
  return friends
    .map((friend, index) => ({ friend, index, score: last[friend.id] ?? Number.POSITIVE_INFINITY }))
    .sort((a, b) => (a.score === b.score ? b.index - a.index : b.score - a.score))
    .map((entry) => entry.friend)
}
