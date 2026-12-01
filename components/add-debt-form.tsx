'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { formatMoney } from '@/lib/format'
import { dateInputToIso, toInputDate } from '@/lib/dates'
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

const directions: { value: Direction; label: string }[] = [
  { value: 'lent', label: 'They owe me' },
  { value: 'borrowed', label: 'I owe them' },
]

const suggestions = ['Dinner', 'Coffee', 'Taxi', 'Tickets']

export function AddDebtForm() {
  const { friends, transactions, addTransaction } = useDebts()
  const { closeSheet, prefillFriendId } = useSheets()
  const { showToast } = useToast()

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
  const amountError = amountTouched && amount === 0 ? 'Enter an amount above ₫0.' : null
  const canSave = friend !== undefined && amount > 0

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!friend || amount <= 0) return

    addTransaction({
      friendId: friend.id,
      type: direction,
      amount,
      date: dateInputToIso(date),
      note: description.trim() || undefined,
      status: 'pending',
    })
    closeSheet()
    showToast(`Added ${formatMoney(amount)} for ${friend.name}`)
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

      <SegmentedControl label="Direction" options={directions} value={direction} onChange={setDirection} />

      <div className="flex flex-col gap-1">
        <FriendPicker friends={orderedFriends} value={friendId} onChange={setFriendId} />
        {amount > 0 && !friend && <p className="text-[14px] text-muted-foreground">Pick a friend to save.</p>}
      </div>

      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={descriptionId} optional>
          What for?
        </FieldLabel>
        <input
          id={descriptionId}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={60}
          placeholder="e.g. Dinner"
          autoComplete="off"
          enterKeyHint="done"
          className={textInputClass}
        />
        <div role="group" aria-label="Suggestions" className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => {
            const selected = description === suggestion
            return (
              <button
                key={suggestion}
                type="button"
                aria-pressed={selected}
                onClick={() => setDescription(selected ? '' : suggestion)}
                className={cn(
                  'h-10 rounded-full border px-4 text-[15px] font-medium outline-none transition-[background-color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-95',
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
        <Button type="submit" size="lg" className="w-full" disabled={!canSave}>
          Save
        </Button>
      </SheetFooter>
    </form>
  )
}
