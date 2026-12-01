'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { givenNameOf, normalizeText } from '@/lib/format'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { cn } from '@/lib/utils'
import { Button } from './ui/button'

export function AddFriendForm() {
  const router = useRouter()
  const { friends, addFriend } = useDebts()
  const { closeSheet } = useSheets()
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
    const fullName = value.trim().replace(/\s+/g, ' ')

    if (!fullName) {
      setError('Enter your friend\u2019s name.')
      inputRef.current?.focus()
      return
    }
    if (friends.some((friend) => normalizeText(friend.fullName) === normalizeText(fullName))) {
      setError(`You already have a friend named ${fullName}.`)
      inputRef.current?.focus()
      return
    }

    const created = addFriend({ fullName, name: givenNameOf(fullName) })
    closeSheet()
    router.push(`/friends/${created.id}`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor={inputId} className="text-[15px] font-medium">
          Name
        </label>
        <input
          ref={inputRef}
          id={inputId}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            if (error) setError(null)
          }}
          placeholder="e.g. Nguyễn Văn Minh"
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
      <Button type="submit" size="lg" className="w-full">
        Add friend
      </Button>
    </form>
  )
}
