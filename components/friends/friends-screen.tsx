'use client'

import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { SearchX, UserPlus, Users } from 'lucide-react'
import { sortNewestFirst } from '@/lib/balances'
import { lastTransactionLabel } from '@/lib/describe'
import { normalizeText } from '@/lib/format'
import { useT } from '@/lib/i18n'
import { easeOut } from '@/lib/motion'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useNow } from '@/lib/use-now'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/empty-state'
import { FilterChips } from '@/components/filter-chips'
import { FriendListItem } from '@/components/friend-list-item'
import { FriendRequests } from '@/components/friends/friend-requests'
import { HeaderActions } from '@/components/header-actions'
import { SearchInput } from '@/components/search-input'

type Filter = 'all' | 'owed' | 'owe' | 'settled'

const filterValues: Filter[] = ['all', 'owed', 'owe', 'settled']

const matchesFilter = (filter: Filter, balance: number) =>
  filter === 'all' ||
  (filter === 'owed' && balance > 0) ||
  (filter === 'owe' && balance < 0) ||
  (filter === 'settled' && balance === 0)

export function FriendsScreen() {
  const now = useNow()
  const i18n = useT()
  const { t, locale } = i18n
  const { friends, transactions, balances } = useDebts()
  const { openSheet } = useSheets()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const filterOptions = filterValues.map((value) => ({ value, label: t(`filter.${value}`) }))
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
      <header className="flex items-start justify-between gap-3">
        <h1 className="min-w-0 pt-0.5 text-[34px] leading-tight font-semibold">{t('friends.title')}</h1>
        <HeaderActions />
      </header>

      <Button className="mt-4 w-full sm:w-auto" onClick={() => openSheet('add-friend')}>
        <UserPlus aria-hidden />
        {t('action.addFriend')}
      </Button>

      <FriendRequests />

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: easeOut }}
        className="mt-5 flex flex-col gap-3"
      >
        <SearchInput value={query} onChange={setQuery} label={t('friends.search')} placeholder={t('friends.search')} />
        <FilterChips label={t('friends.filterLabel')} options={filterOptions} value={filter} onChange={setFilter} />
      </motion.div>

      <p role="status" className="sr-only">
        {t(visible.length === 1 ? 'friends.shownOne' : 'friends.shownMany', { count: visible.length })}
      </p>

      <div className="mt-5">
        {visible.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
            {visible.map((friend, index) => {
              const last = newestFirst.find((tx) => tx.friendId === friend.id)
              return (
                <FriendListItem
                  key={friend.id}
                  index={index}
                  id={friend.id}
                  name={friend.name}
                  fullName={friend.fullName}
                  balance={balances[friend.id] ?? 0}
                  context={last ? lastTransactionLabel(last, now, i18n) : t('tx.noneYet')}
                />
              )
            })}
          </ul>
        ) : hasNoFriends ? (
          <EmptyState icon={Users} title={t('friends.emptyTitle')} description={t('friends.emptyBody')}>
            <Button onClick={() => openSheet('add-friend')}>{t('action.addFriend')}</Button>
          </EmptyState>
        ) : (
          <EmptyState
            icon={SearchX}
            title={t('friends.noMatchTitle')}
            description={
              query.trim()
                ? t('friends.noMatchQuery', { query: query.trim() })
                : t('friends.noMatchFilter')
            }
          >
            {isFiltering && (
              <Button variant="secondary" onClick={resetFilters}>
                {t('friends.clearFilters')}
              </Button>
            )}
          </EmptyState>
        )}
      </div>
    </>
  )
}
