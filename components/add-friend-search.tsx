'use client'

import { useId, useState, useTransition } from 'react'
import { mutate } from 'swr'
import { searchUserByContact, sendFriendRequest } from '@/app/actions'
import { FRIEND_REQUESTS_KEY } from '@/lib/friend-requests'
import { useT } from '@/lib/i18n'
import { useToast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'

type Match = { userId: string; displayName: string }

export function AddFriendSearch() {
  const { t } = useT()
  const { showToast } = useToast()
  const [isSearching, startSearch] = useTransition()
  const [isSending, startSending] = useTransition()
  const [contact, setContact] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [matches, setMatches] = useState<Match[] | null>(null)
  const headingId = useId()
  const inputId = useId()
  const errorId = useId()

  function handleSearch(event: React.FormEvent) {
    event.preventDefault()
    if (isSearching) return
    const query = contact.trim()
    if (query.length < 3) {
      setError(t('addFriend.contactError'))
      setMatches(null)
      return
    }
    setError(null)

    startSearch(async () => {
      const result = await searchUserByContact({ contact: query })
      if (!result.ok) {
        setMatches(null)
        showToast(t('common.saveFailed'))
        return
      }
      setMatches(result.matches)
    })
  }

  function handleSend(match: Match) {
    startSending(async () => {
      const result = await sendFriendRequest({ userId: match.userId })
      if (!result.ok) {
        const errorKey =
          result.error === 'already_requested'
            ? 'addFriend.alreadyRequested'
            : result.error === 'already_friends'
              ? 'addFriend.alreadyFriends'
              : 'common.saveFailed'
        showToast(t(errorKey))
        return
      }
      showToast(t('addFriend.requestSent', { name: match.displayName || contact.trim() }))
      setMatches((current) => current?.filter((item) => item.userId !== match.userId) ?? null)
      await mutate(FRIEND_REQUESTS_KEY)
    })
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="text-[15px] font-medium">
        {t('addFriend.searchTitle')}
      </h3>
      <form onSubmit={handleSearch} noValidate className="flex flex-col gap-3">
        <label htmlFor={inputId} className="sr-only">
          {t('addFriend.searchPlaceholder')}
        </label>
        <input
          id={inputId}
          type="text"
          value={contact}
          onChange={(event) => {
            setContact(event.target.value)
            if (error) setError(null)
          }}
          placeholder={t('addFriend.searchPlaceholder')}
          autoComplete="off"
          aria-invalid={error !== null}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-12 w-full rounded-2xl border bg-card px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring',
            error ? 'border-negative' : 'border-border',
          )}
        />
        {error && (
          <p id={errorId} role="alert" className="text-[14px] text-negative">
            {error}
          </p>
        )}
        <Button type="submit" variant="secondary" className="w-full" disabled={isSearching}>
          {t('addFriend.searchAction')}
        </Button>
      </form>

      {matches?.length === 0 && <p className="text-[14px] text-muted-foreground">{t('addFriend.searchEmpty')}</p>}
      {matches && matches.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
          {matches.map((match) => (
            <li key={match.userId} className="flex flex-col gap-3 p-4">
              <span className="truncate font-medium">{match.displayName}</span>
              <Button disabled={isSending} onClick={() => handleSend(match)}>
                {t('addFriend.sendRequest')}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
