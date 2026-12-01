'use client'

import { useId, useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useT } from '@/lib/i18n'
import { useSheets } from '@/lib/sheets'
import { useDebts } from '@/lib/store'
import { Button } from './ui/button'
import { FieldError } from './form-parts'

/** A friendly, ready-to-send reminder for a friend who owes you. */
export function NudgeSheet() {
  const { t, money, locale } = useT()
  const { friends, transactions, balances } = useDebts()
  const { prefillFriendId } = useSheets()
  const [copied, setCopied] = useState(false)
  const [failed, setFailed] = useState(false)
  const messageId = useId()

  const friend = friends.find((item) => item.id === prefillFriendId)
  const owed = friend ? Math.max(0, balances[friend.id] ?? 0) : 0

  const message = useMemo(() => {
    if (!friend) return ''
    // Mention what the most recent loan was for, when it was described.
    const latestLoan = transactions
      .filter((tx) => tx.friendId === friend.id && tx.type === 'lent' && tx.note)
      .sort((a, b) => b.date.localeCompare(a.date))[0]
    const amount = money(owed)
    return latestLoan?.note
      ? t('nudge.withNote', { amount, note: latestLoan.note.toLocaleLowerCase(locale) })
      : t('nudge.plain', { amount })
    // money/t change identity with the language, which is what should regenerate the text.
  }, [friend, transactions, owed, money, t, locale])

  if (!friend) return null

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      setFailed(false)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setFailed(true)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">
        {t('nudge.intro', { name: friend.name })}
      </p>

      <div className="flex flex-col gap-2">
        <span id={messageId} className="text-[15px] font-medium">
          {t('nudge.messageLabel')}
        </span>
        <p
          aria-labelledby={messageId}
          className="rounded-2xl border border-border bg-card px-4 py-4 text-[17px] leading-relaxed text-pretty select-text"
        >
          {message}
        </p>
        {failed && <FieldError>{t('nudge.copyFailed')}</FieldError>}
      </div>

      <Button size="lg" className="w-full" onClick={copyMessage}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span aria-live="polite">{copied ? t('nudge.copied') : t('nudge.copy')}</span>
      </Button>
    </div>
  )
}
