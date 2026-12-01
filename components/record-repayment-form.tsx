'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { dateInputToIso, toInputDate } from '@/lib/dates'
import { balanceSentence } from '@/lib/describe'
import { formatMoney } from '@/lib/format'
import { friendsByRecency, lastActivityByFriend } from '@/lib/recent'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useToast } from '@/lib/toast'
import { AmountField, QuickAmounts } from './amount-field'
import { DateField } from './date-field'
import { FieldError, FieldLabel, SheetFooter, textInputClass } from './form-parts'
import { FriendPicker } from './friend-picker'
import { Button } from './ui/button'

export function RecordRepaymentForm() {
  const { friends, transactions, balances, addTransaction } = useDebts()
  const { closeSheet, prefillFriendId } = useSheets()
  const { showToast } = useToast()

  const outstandingOf = (id: string) => Math.abs(balances[id] ?? 0)

  // People you still have a balance with come first, settled friends last.
  const orderedFriends = useMemo(() => {
    const recent = friendsByRecency(friends, transactions)
    const open = recent.filter((friend) => (balances[friend.id] ?? 0) !== 0)
    const settled = recent.filter((friend) => (balances[friend.id] ?? 0) === 0)
    return [...open, ...settled]
  }, [friends, transactions, balances])

  const prefill = prefillFriendId ? friends.find((friend) => friend.id === prefillFriendId) : undefined
  const prefillSettled = prefill !== undefined && (balances[prefill.id] ?? 0) === 0

  const [friendId, setFriendId] = useState<string | null>(prefill && !prefillSettled ? prefill.id : null)
  const [amount, setAmount] = useState(0)
  const [amountTouched, setAmountTouched] = useState(false)
  const [date, setDate] = useState(() => toInputDate(new Date()))
  const [note, setNote] = useState('')

  const amountRef = useRef<HTMLInputElement>(null)
  const messageId = useId()
  const noteId = useId()

  useEffect(() => {
    const timer = window.setTimeout(() => amountRef.current?.focus({ preventScroll: true }), 200)
    return () => window.clearTimeout(timer)
  }, [])

  const friend = friends.find((item) => item.id === friendId)
  const balance = friend ? (balances[friend.id] ?? 0) : 0
  const outstanding = Math.abs(balance)
  const received = balance > 0

  // A repayment can't be dated before the friend's latest entry, or the balance would read backwards.
  const lastActivity = friend ? (lastActivityByFriend(transactions)[friend.id] ?? 0) : 0
  const minDate = lastActivity ? toInputDate(new Date(lastActivity)) : undefined
  const effectiveDate = minDate && date < minDate ? minDate : date

  const overpaid = friend !== undefined && amount > outstanding
  const emptyError = amountTouched && amount === 0
  const canSave = friend !== undefined && amount > 0 && !overpaid

  let message: { tone: 'error' | 'ok' | 'info'; text: string } | null = null
  if (overpaid) {
    message = {
      tone: 'error',
      text: `That's more than the ${formatMoney(outstanding)} outstanding. Enter ${formatMoney(outstanding)} or less.`,
    }
  } else if (emptyError) {
    message = { tone: 'error', text: 'Enter an amount above ₫0.' }
  } else if (friend && amount > 0) {
    const remaining = outstanding - amount
    message =
      remaining === 0
        ? { tone: 'ok', text: 'Fully settled' }
        : { tone: 'info', text: `Remaining after this: ${formatMoney(remaining)}` }
  } else if (prefillSettled && !friend && prefill) {
    message = { tone: 'info', text: `${prefill.name} is all settled up, so there's nothing to repay.` }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!friend || !canSave) return

    let timestamp = new Date(dateInputToIso(effectiveDate)).getTime()
    if (timestamp <= lastActivity) timestamp = lastActivity + 1000

    addTransaction({
      friendId: friend.id,
      type: 'repayment',
      amount,
      date: new Date(timestamp).toISOString(),
      note: note.trim() || undefined,
      status: 'pending',
    })

    const settled = amount === outstanding
    const text = received
      ? `Recorded ${formatMoney(amount)} from ${friend.name}`
      : `Recorded ${formatMoney(amount)} paid to ${friend.name}`
    closeSheet()
    showToast(settled ? `${text}. All settled.` : text)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FriendPicker
        friends={orderedFriends}
        value={friendId}
        onChange={setFriendId}
        caption={(item) => (outstandingOf(item.id) === 0 ? 'Settled' : formatMoney(outstandingOf(item.id)))}
        isDisabled={(item) => outstandingOf(item.id) === 0}
      />

      {friend && (
        <p className="rounded-2xl bg-secondary px-4 py-3 text-[15px]">{balanceSentence(friend.name, balance)}</p>
      )}

      <div className="flex flex-col gap-2">
        <AmountField
          value={amount}
          onChange={setAmount}
          onBlur={() => setAmountTouched(true)}
          inputRef={amountRef}
          invalid={message?.tone === 'error'}
          describedBy={message ? messageId : undefined}
          label="Repayment amount in dong"
        />
        {message &&
          (message.tone === 'error' ? (
            <FieldError id={messageId}>{message.text}</FieldError>
          ) : (
            <p
              id={messageId}
              aria-live="polite"
              className={
                message.tone === 'ok'
                  ? 'text-[15px] font-medium text-positive'
                  : 'text-[15px] text-muted-foreground'
              }
            >
              {message.text}
            </p>
          ))}
      </div>

      <QuickAmounts value={amount} onPick={setAmount} max={friend ? outstanding : undefined} />

      {friend && outstanding > 0 && (
        <Button type="button" variant="secondary" onClick={() => setAmount(outstanding)}>
          Settle in full · {formatMoney(outstanding)}
        </Button>
      )}

      <DateField value={effectiveDate} onChange={setDate} min={minDate} />

      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={noteId} optional>
          Note
        </FieldLabel>
        <input
          id={noteId}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={80}
          placeholder="e.g. Bank transfer"
          autoComplete="off"
          enterKeyHint="done"
          className={textInputClass}
        />
      </div>

      <SheetFooter>
        <Button type="submit" size="lg" className="w-full" disabled={!canSave}>
          Save repayment
        </Button>
      </SheetFooter>
    </form>
  )
}
