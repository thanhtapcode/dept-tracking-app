'use client'

import { createContext, useContext, useMemo } from 'react'
import { computeTotals, transactionDelta, type Totals } from './balances'
import { toFriend, toTransaction } from './mappers'
import type { Friend, FriendRow, Transaction, TransactionRow } from './types'

interface DebtStore {
  friends: Friend[]
  transactions: Transaction[]
  repayments: Transaction[]
  /** friendId -> signed balance: positive means they owe you */
  balances: Record<string, number>
  totals: Totals
  getFriend: (id: string) => Friend | undefined
}

const DebtContext = createContext<DebtStore | null>(null)

/** Read-only view of the signed-in user's data. Writes go through server actions followed by router.refresh(). */
export function DebtProvider({
  friends: friendRows,
  transactions: transactionRows,
  children,
}: {
  friends: FriendRow[]
  transactions: TransactionRow[]
  children: React.ReactNode
}) {
  const friends = useMemo(() => friendRows.map(toFriend), [friendRows])
  const transactions = useMemo(() => transactionRows.map(toTransaction), [transactionRows])

  const value = useMemo<DebtStore>(() => {
    const balances: Record<string, number> = {}
    for (const tx of transactions) {
      balances[tx.friendId] = (balances[tx.friendId] ?? 0) + transactionDelta(tx)
    }

    return {
      friends,
      transactions,
      repayments: transactions.filter((tx) => tx.type === 'repayment'),
      balances,
      totals: computeTotals(balances),
      getFriend: (id) => friends.find((friend) => friend.id === id),
    }
  }, [friends, transactions])

  return <DebtContext.Provider value={value}>{children}</DebtContext.Provider>
}

export function useDebts() {
  const context = useContext(DebtContext)
  if (!context) throw new Error('useDebts must be used inside DebtProvider')
  return context
}
