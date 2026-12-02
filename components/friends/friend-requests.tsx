'use client'

import { useId, useState } from 'react'
import useSWR from 'swr'
import { cancelFriendRequest, respondToFriendRequest, type FriendRequestSummary } from '@/app/actions'
import { FRIEND_REQUESTS_KEY, fetchFriendRequests } from '@/lib/friend-requests'
import { useT } from '@/lib/i18n'
import { useToast } from '@/lib/toast'
import { Button } from '@/components/ui/button'

export function FriendRequests() {
  const { t } = useT()
  const { showToast } = useToast()
  const headingId = useId()
  const { data, error, mutate } = useSWR(FRIEND_REQUESTS_KEY, fetchFriendRequests)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function respond(request: FriendRequestSummary, accept: boolean) {
    setBusyId(request.id)
    const result = await respondToFriendRequest({ requestId: request.id, accept })
    setBusyId(null)
    if (!result.ok) {
      showToast(t('common.saveFailed'))
      return
    }
    showToast(accept ? t('requests.accepted', { name: request.displayName }) : t('requests.declined'))
    await mutate()
  }

  async function cancel(request: FriendRequestSummary) {
    setBusyId(request.id)
    const result = await cancelFriendRequest({ requestId: request.id })
    setBusyId(null)
    if (!result.ok) {
      showToast(t('common.saveFailed'))
      return
    }
    await mutate()
  }

  if (error) {
    return (
      <p role="alert" className="mt-5 text-[14px] text-negative">
        {t('requests.loadFailed')}
      </p>
    )
  }

  const incoming = data?.incoming ?? []
  const outgoing = data?.outgoing ?? []
  if (incoming.length === 0 && outgoing.length === 0) return null

  return (
    <section aria-labelledby={headingId} className="mt-5 flex flex-col gap-3">
      <h2 id={headingId} className="text-[15px] font-medium">
        {t('requests.title')}
      </h2>
      <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border bg-card">
        {incoming.map((request) => (
          <li key={request.id} className="flex flex-col gap-3 p-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-medium">{request.displayName}</span>
              <span className="text-[14px] text-muted-foreground">{t('requests.incoming')}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" disabled={busyId === request.id} onClick={() => respond(request, false)}>
                {t('requests.decline')}
              </Button>
              <Button disabled={busyId === request.id} onClick={() => respond(request, true)}>
                {t('requests.accept')}
              </Button>
            </div>
          </li>
        ))}
        {outgoing.map((request) => (
          <li key={request.id} className="flex min-w-0 flex-col gap-3 p-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate font-medium">{request.displayName}</span>
              <span className="text-[14px] text-muted-foreground">{t('requests.outgoing')}</span>
            </div>
            <Button variant="secondary" disabled={busyId === request.id} onClick={() => cancel(request)}>
              {t('requests.cancel')}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
