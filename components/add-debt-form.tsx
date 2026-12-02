'use client'

import { useEffect, useId, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { addDebt } from '@/app/actions'
import { toInputDate } from '@/lib/dates'
import { useT } from '@/lib/i18n'
import { friendsByRecency } from '@/lib/recent'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useToast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { AmountField, QuickAmounts } from './amount-field'
import { DateField } from './date-field'
import { FieldError, FieldLabel, SheetFooter, textInputClass } from './form-parts'
import { FriendPicker } from './friend-picker'
import { SegmentedControl } from './segmented-control'
import { Button } from './ui/button'

type Direction = 'lent' | 'borrowed'

export function AddDebtForm() {
  const { t, money } = useT()
  const { friends, transactions } = useDebts()
  const router = useRouter()
  const [isSaving, startSaving] = useTransition()
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const { closeSheet, prefillFriendId } = useSheets()
  const { showToast } = useToast()

  const directions: { value: Direction; label: string }[] = [
    { value: 'lent', label: t('debt.theyOweMe') },
    { value: 'borrowed', label: t('debt.iOweThem') },
  ]
  const suggestions = [
    t('suggest.dinner'),
    t('suggest.coffee'),
    t('suggest.taxi'),
    t('suggest.tickets'),
  ]

  const orderedFriends = useMemo(() => friendsByRecency(friends, transactions), [friends, transactions])

  const [amount, setAmount] = useState(0)
  const [amountTouched, setAmountTouched] = useState(false)
  const [direction, setDirection] = useState<Direction>('lent')
  const [friendId, setFriendId] = useState<string | null>(
    prefillFriendId && friends.some((friend) => friend.id === prefillFriendId) ? prefillFriendId : null,
  )
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(() => toInputDate(new Date()))

  const amountRef = useRef<HTMLInputElement>(null)
  const amountErrorId = useId()
  const descriptionId = useId()

  // The sheet moves focus to its panel on open, so focus the amount just after.
  useEffect(() => {
    const timer = window.setTimeout(() => amountRef.current?.focus({ preventScroll: true }), 200)
    return () => window.clearTimeout(timer)
  }, [])

  const friend = friends.find((item) => item.id === friendId)
  const amountError = amountTouched && amount === 0 ? t('debt.amountError', { amount: money(0) }) : null
  const canSave = friend !== undefined && amount > 0

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!friend || amount <= 0 || isSaving) return

    const savedName = friend.name
    startSaving(async () => {
      const result = await addDebt({
        friendId: friend.id,
        type: direction,
        amount,
        note: description.trim() || undefined,
        occurredOn: date,
        idempotencyKey,
      })
      if (!result.ok) {
        showToast(t('common.saveFailed'))
        return
      }
      router.refresh()
      closeSheet()
      showToast(t('debt.added', { amount: money(amount), name: savedName }))
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <AmountField
          value={amount}
          onChange={setAmount}
          onBlur={() => setAmountTouched(true)}
          inputRef={amountRef}
          invalid={amountError !== null}
          describedBy={amountError ? amountErrorId : undefined}
        />
        {amountError && <FieldError id={amountErrorId}>{amountError}</FieldError>}
      </div>

      <QuickAmounts value={amount} onPick={setAmount} />

      <SegmentedControl label={t('debt.direction')} options={directions} value={direction} onChange={setDirection} />

      <div className="flex flex-col gap-1">
        <FriendPicker friends={orderedFriends} value={friendId} onChange={setFriendId} />
        {amount > 0 && !friend && <p className="text-[14px] text-muted-foreground">{t('debt.pickFriend')}</p>}
      </div>

      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={descriptionId} optional>
          {t('debt.whatFor')}
        </FieldLabel>
        <input
          id={descriptionId}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={60}
          placeholder={t('debt.placeholder')}
          autoComplete="off"
          enterKeyHint="done"
          className={textInputClass}
        />
        <div role="group" aria-label={t('debt.suggestions')} className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => {
            const selected = description === suggestion
            return (
              <button
                key={suggestion}
                type="button"
                aria-pressed={selected}
                onClick={() => setDescription(selected ? '' : suggestion)}
                className={cn(
                  'h-11 rounded-full border px-4 text-[15px] font-medium outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]',
                  selected
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-foreground hover:bg-secondary',
                )}
              >
                {suggestion}
              </button>
            )
          })}
        </div>
      </div>

      <DateField value={date} onChange={setDate} />

      <SheetFooter>
        <Button type="submit" size="lg" className="w-full" disabled={!canSave || isSaving}>
          {t('common.save')}
        </Button>
      </SheetFooter>
    </form>
  )
}
