'use client'

import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addFriend } from '@/app/actions'
import { normalizeText } from '@/lib/format'
import { useT } from '@/lib/i18n'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useToast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { AddFriendSearch } from './add-friend-search'
import { Button } from './ui/button'

export function AddFriendForm() {
  const { t } = useT()
  const router = useRouter()
  const { friends } = useDebts()
  const { closeSheet } = useSheets()
  const { showToast } = useToast()
  const [isSaving, startSaving] = useTransition()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const errorId = useId()

  // The sheet moves focus to its panel on open, so focus the field just after.
  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 150)
    return () => window.clearTimeout(timer)
  }, [])

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (isSaving) return
    const fullName = value.trim().replace(/\s+/g, ' ')

    if (!fullName) {
      setError(t('addFriend.nameError'))
      inputRef.current?.focus()
      return
    }
    if (friends.some((friend) => normalizeText(friend.fullName) === normalizeText(fullName))) {
      setError(t('addFriend.duplicate', { name: fullName }))
      inputRef.current?.focus()
      return
    }

    startSaving(async () => {
      const result = await addFriend({ name: fullName })
      if (!result.ok) {
        showToast(t('common.saveFailed'))
        return
      }
      router.refresh()
      closeSheet()
      router.push(`/friends/${result.id}`)
    })
  }

  return (
    <div className="flex flex-col gap-8">
      <AddFriendSearch />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 border-t border-border pt-6">
        <h3 className="text-[15px] font-medium">{t('addFriend.orByName')}</h3>
        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-[15px] font-medium">
            {t('common.name')}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError(null)
            }}
            placeholder={t('addFriend.placeholder')}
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
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSaving}>
          {t('action.addFriend')}
        </Button>
      </form>
    </div>
  )
}
