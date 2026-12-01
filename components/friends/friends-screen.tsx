'use client'

import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { SearchX, UserPlus, Users } from 'lucide-react'
import { sortNewestFirst } from '@/lib/balances'
import { lastTransactionLabel } from '@/lib/describe'
import { normalizeText } from '@/lib/format'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useNow } from '@/lib/use-now'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'
import { FilterChips } from '@/components/filter-chips'
import { FriendListItem } from '@/components/friend-list-item'
import { SearchInput } from '@/components/search-input'

type Filter = 'all' | 'owed' | 'owe' | 'settled'

const filterOptions: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'owed', label: 'They owe me' },
  { value: 'owe', label: 'I owe them' },
  { value: 'settled', label: 'Settled' },
]

const matchesFilter = (filter: Filter, balance: number) =>
  filter === 'all' ||
  (filter === 'owed' && balance > 0) ||
  (filter === 'owe' && balance < 0) ||
  (filter === 'settled' && balance === 0)

export function FriendsScreen() {
  const now = useNow()
  const { friends, transactions, balances } = useDebts()
  const { openSheet } = useSheets()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const newestFirst = useMemo(() => sortNewestFirst(transactions), [transactions])

  const visible = useMemo(() => {
    const needle = normalizeText(query.trim())
    return friends
      .filter((friend) => matchesFilter(filter, balances[friend.id] ?? 0))
      .filter((friend) => !needle || normalizeText(friend.fullName).includes(needle))
      .sort((a, b) => {
        const aBalance = Math.abs(balances[a.id] ?? 0)
        const bBalance = Math.abs(balances[b.id] ?? 0)
        return bBalance - aBalance || a.name.localeCompare(b.name, 'vi')
      })
  }, [friends, balances, filter, query])

  const hasNoFriends = friends.length === 0
  const isFiltering = query.trim() !== '' || filter !== 'all'

  function resetFilters() {
    setQuery('')
    setFilter('all')
  }

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-[34px] leading-tight font-semibold">Friends</h1>
        <Button onClick={() => openSheet('add-friend')}>
          <UserPlus aria-hidden />
          Add friend
        </Button>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mt-5 flex flex-col gap-3"
      >
        <SearchInput value={query} onChange={setQuery} label="Search friends" placeholder="Search friends" />
        <FilterChips label="Filter friends" options={filterOptions} value={filter} onChange={setFilter} />
      </motion.div>

      <p role="status" className="sr-only">
        {visible.length} {visible.length === 1 ? 'friend' : 'friends'} shown
      </p>

      <div className="mt-5">
        {visible.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
            {visible.map((friend) => {
              const last = newestFirst.find((tx) => tx.friendId === friend.id)
              return (
                <FriendListItem
                  key={friend.id}
                  id={friend.id}
                  name={friend.name}
                  fullName={friend.fullName}
                  balance={balances[friend.id] ?? 0}
                  context={last ? lastTransactionLabel(last, now) : 'No transactions yet'}
                />
              )
            })}
          </ul>
        ) : hasNoFriends ? (
          <EmptyState
            icon={Users}
            title="No friends yet"
            description="Add a friend to start keeping track of what you owe each other."
          >
            <Button onClick={() => openSheet('add-friend')}>Add friend</Button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={SearchX}
            title="No friends found"
            description={
              query.trim()
                ? `Nobody matches \u201C${query.trim()}\u201D with this filter.`
                : 'Nobody fits this filter right now.'
            }
          >
            {isFiltering && (
              <Button variant="secondary" onClick={resetFilters}>
                Clear search and filters
              </Button>
            )}
          </EmptyState>
        )}
      </div>
    </>
  )
}
