'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { friends as mockFriends, transactions as mockTransactions } from '@/data/mock'
import { analyzeTransactions, type BalanceAnalysis } from './balances'
import type { Friend, Transaction } from './types'

interface DebtStore extends BalanceAnalysis {
  friends: Friend[]
  transactions: Transaction[]
  getFriend: (id: string) => Friend | undefined
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void
  addFriend: (friend: Omit<Friend, 'id'>) => Friend
}

const DebtContext = createContext<DebtStore | null>(null)

export function DebtProvider({ children }: { children: React.ReactNode }) {
  const [friends, setFriends] = useState<Friend[]>(mockFriends)
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions)

  const analysis = useMemo(() => analyzeTransactions(transactions), [transactions])

  const getFriend = useCallback((id: string) => friends.find((f) => f.id === id), [friends])

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    setTransactions((prev) => [...prev, { ...transaction, id: `t${Date.now()}-${prev.length}` }])
  }, [])

  const addFriend = useCallback((friend: Omit<Friend, 'id'>) => {
    const created = { ...friend, id: `f${Date.now()}` }
    setFriends((prev) => [...prev, created])
    return created
  }, [])

  const value = useMemo<DebtStore>(
    () => ({ friends, transactions, ...analysis, getFriend, addTransaction, addFriend }),
    [friends, transactions, analysis, getFriend, addTransaction, addFriend],
  )

  return <DebtContext.Provider value={value}>{children}</DebtContext.Provider>
}

export function useDebts() {
  const context = useContext(DebtContext)
  if (!context) throw new Error('useDebts must be used inside DebtProvider')
  return context
}
