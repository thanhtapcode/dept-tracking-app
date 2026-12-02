'use client'

import { useEffect, useId, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { recordRepayment } from '@/app/actions'
import { toInputDate } from '@/lib/dates'
import { balanceSentence } from '@/lib/describe'
import { useT } from '@/lib/i18n'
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
  const i18n = useT()
  const { t, money } = i18n
  const { friends, transactions, balances } = useDebts()
  const router = useRouter()
  const [isSaving, startSaving] = useTransition()
  const [idempotencyKey] = useState(() => crypto.randomUUID())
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
    message = { tone: 'error', text: t('repay.tooMuch', { outstanding: money(outstanding) }) }
  } else if (emptyError) {
    message = { tone: 'error', text: t('debt.amountError', { amount: money(0) }) }
  } else if (friend && amount > 0) {
    const remaining = outstanding - amount
    message =
      remaining === 0
        ? { tone: 'ok', text: t('repay.settled') }
        : { tone: 'info', text: t('repay.remaining', { amount: money(remaining) }) }
  } else if (prefillSettled && !friend && prefill) {
    message = { tone: 'info', text: t('repay.prefillSettled', { name: prefill.name }) }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!friend || !canSave || isSaving) return

    const savedName = friend.name
    const settles = amount === outstanding
    const savedAmount = amount
    startSaving(async () => {
      const result = await recordRepayment({
        friendId: friend.id,
        amount: savedAmount,
        note: note.trim() || undefined,
        occurredOn: effectiveDate,
        idempotencyKey,
      })
      if (!result.ok) {
        showToast(t('common.saveFailed'))
        return
      }
      const text = received
        ? t('repay.recordedFrom', { amount: money(savedAmount), name: savedName })
        : t('repay.recordedTo', { amount: money(savedAmount), name: savedName })
      router.refresh()
      closeSheet()
      showToast(settles ? t('repay.allSettled', { text }) : text)
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FriendPicker
        friends={orderedFriends}
        value={friendId}
        onChange={setFriendId}
        caption={(item) => (outstandingOf(item.id) === 0 ? t('direction.settled') : money(outstandingOf(item.id)))}
        isDisabled={(item) => outstandingOf(item.id) === 0}
      />

      {friend && (
        <p className="rounded-2xl bg-secondary px-4 py-3 text-[15px]">{balanceSentence(friend.name, balance, i18n)}</p>
      )}

      <div className="flex flex-col gap-2">
        <AmountField
          value={amount}
          onChange={setAmount}
          onBlur={() => setAmountTouched(true)}
          inputRef={amountRef}
          invalid={message?.tone === 'error'}
          describedBy={message ? messageId : undefined}
          label={t('repay.amountLabel')}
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
          {t('repay.settleFull', { amount: money(outstanding) })}
        </Button>
      )}

      <DateField value={effectiveDate} onChange={setDate} min={minDate} />

      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={noteId} optional>
          {t('repay.note')}
        </FieldLabel>
        <input
          id={noteId}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={80}
          placeholder={t('repay.notePlaceholder')}
          autoComplete="off"
          enterKeyHint="done"
          className={textInputClass}
        />
      </div>

      <SheetFooter>
        <Button type="submit" size="lg" className="w-full" disabled={!canSave || isSaving}>
          {t('repay.save')}
        </Button>
      </SheetFooter>
    </form>
  )
}
