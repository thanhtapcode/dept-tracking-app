'use client'

import { useEffect, useId, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateSharedTransaction } from '@/app/actions'
import { useT } from '@/lib/i18n'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { useToast } from '@/lib/toast'
import { AmountField } from './amount-field'
import { FieldError, FieldLabel, SheetFooter, textInputClass } from './form-parts'
import { Button } from './ui/button'

export function EditDebtForm() {
  const { t, money } = useT()
  const { transactions } = useDebts()
  const { closeSheet, prefillTransactionId } = useSheets()
  const router = useRouter()
  const { showToast } = useToast()
  const [isSaving, startSaving] = useTransition()

  const transaction = transactions.find((item) => item.id === prefillTransactionId)
  const [amount, setAmount] = useState(transaction?.amount ?? 0)
  const [note, setNote] = useState(transaction?.note ?? '')
  const [amountTouched, setAmountTouched] = useState(false)

  const amountRef = useRef<HTMLInputElement>(null)
  const amountErrorId = useId()
  const noteId = useId()

  useEffect(() => {
    const timer = window.setTimeout(() => amountRef.current?.focus({ preventScroll: true }), 200)
    return () => window.clearTimeout(timer)
  }, [])

  if (!transaction) return null
  const transactionId = transaction.id

  const amountError = amountTouched && amount === 0 ? t('debt.amountError', { amount: money(0) }) : null
  const canSave = amount > 0

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (amount <= 0 || isSaving) return

    startSaving(async () => {
      const result = await updateSharedTransaction({
        transactionId,
        amount,
        note: note.trim() || undefined,
      })
      if (!result.ok) {
        showToast(t('common.saveFailed'))
        return
      }
      router.refresh()
      closeSheet()
      showToast(t('debtEdit.updated'))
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

      <div className="flex flex-col gap-2">
        <FieldLabel htmlFor={noteId} optional>
          {t('debt.whatFor')}
        </FieldLabel>
        <input
          id={noteId}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={200}
          placeholder={t('debt.placeholder')}
          autoComplete="off"
          enterKeyHint="done"
          className={textInputClass}
        />
      </div>

      <SheetFooter>
        <Button type="submit" size="lg" className="w-full" disabled={!canSave || isSaving}>
          {t('common.save')}
        </Button>
      </SheetFooter>
    </form>
  )
}
